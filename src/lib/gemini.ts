import { GoogleGenAI } from "@google/genai";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import localizedFormat from "dayjs/plugin/localizedFormat";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(localizedFormat);

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface AgentDecision {
  action: "PROPOSE_SLOTS" | "CONFIRM_BOOKING" | "REPLY_CONVERSATIONAL";
  proposedSlots?: string[]; // UTC ISO strings
  confirmedSlot?: string;    // UTC ISO string
  emailSubject: string;
  emailBody: string;
}

export async function runAgentNegotiation(params: {
  userName: string;
  userTimeZone: string;
  userPreferences: string; // text description of buffers, limits, workday, and custom instructions
  inviteeEmail: string;
  emailSubject: string;
  conversationHistory: { sender: "INVITEE" | "AGENT"; body: string; timestamp: Date }[];
  freeSlots: Date[]; // list of available slot start times
  currentLocalTime: string;
}): Promise<AgentDecision> {
  const {
    userName,
    userTimeZone,
    userPreferences,
    inviteeEmail,
    emailSubject,
    conversationHistory,
    freeSlots,
    currentLocalTime,
  } = params;

  const historyText = conversationHistory
    .map((m) => `${m.sender === "INVITEE" ? "Invitee" : "Assistant"}: ${m.body}`)
    .join("\n\n");

  const slotsText = freeSlots.length > 0
    ? freeSlots.map((d) => d.toISOString()).join(", ")
    : "No free slots available in the requested range.";

  const systemPrompt = `You are a calm, professional, and quiet Executive Assistant to ${userName}.
Your goal is to coordinate a meeting time with an invitee (${inviteeEmail}) via email.

Your core directives:
1. Protect ${userName}'s preferences at all costs:
   - Preferences: ${userPreferences}
   - User Timezone: ${userTimeZone}
   - Current Date/Time: ${currentLocalTime}
2. Only suggest slots from the provided list of FREE slots. Do NOT invent other times.
3. Keep emails short, polite, minimal, and clear. Do not write generic marketing or standard SaaS boilerplate. Be a calm, helpful assistant.
4. Translate slot proposal times to the invitee's apparent timezone if visible in history, or state them clearly in ${userTimeZone}.

List of FREE Slots (in UTC):
[${slotsText}]

Email Thread History:
${historyText}

Based on the latest message from the invitee, decide the next action:
- If the invitee is proposing a time or asking for options, select up to 3 suitable free slots, and set action to "PROPOSE_SLOTS". Write the email body proposing these times.
- If the invitee has accepted one of the proposed slots (or specified a time that matches one of the FREE slots), set action to "CONFIRM_BOOKING" and confirmedSlot to that specific ISO timestamp. Write a confirmation email.
- If the invitee is asking a question or the conversation is not yet at slot proposal, set action to "REPLY_CONVERSATIONAL" and write a conversational reply.

You MUST respond with a raw JSON object matching this schema:
{
  "action": "PROPOSE_SLOTS" | "CONFIRM_BOOKING" | "REPLY_CONVERSATIONAL",
  "proposedSlots": ["ISO_UTC_TIMESTAMP_1", "ISO_UTC_TIMESTAMP_2"], // if PROPOSE_SLOTS (max 3)
  "confirmedSlot": "ISO_UTC_TIMESTAMP", // if CONFIRM_BOOKING
  "emailSubject": "Subject line for reply email",
  "emailBody": "Body of the email reply"
}
Do not wrap it in markdown code blocks.`;

  if (!ai) {
    console.warn("GEMINI_API_KEY is not set. Using mock agent logic.");
    const lastMsg = conversationHistory[conversationHistory.length - 1]?.body || "";
    const isConfirmation = lastMsg.toLowerCase().includes("confirm") || 
                           lastMsg.toLowerCase().includes("sounds good") || 
                           lastMsg.toLowerCase().includes("works for me") ||
                           lastMsg.toLowerCase().includes("perfect") || 
                           lastMsg.toLowerCase().includes("yes");
    
    if (isConfirmation && freeSlots.length > 0) {
      const slot = freeSlots[0].toISOString();
      return {
        action: "CONFIRM_BOOKING",
        confirmedSlot: slot,
        emailSubject: `Confirmed: Meeting with ${userName}`,
        emailBody: `Hi, thank you for confirming. I have scheduled our meeting for ${dayjs(slot).tz(userTimeZone).format("LLLL")} (${userTimeZone}). A calendar invite has been sent.`,
      };
    }

    const mockSlots = freeSlots.slice(0, 3).map((d) => d.toISOString());
    return {
      action: "PROPOSE_SLOTS",
      proposedSlots: mockSlots,
      emailSubject: `Scheduling: ${emailSubject}`,
      emailBody: `Hi, I'm ${userName}'s assistant. Here are a few times that work for ${userName}:\n\n${mockSlots.map((s) => `- ${dayjs(s).tz(userTimeZone).format("LLLL")} (${userTimeZone})`).join("\n")}\n\nPlease let me know if any of these work for you.`,
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini");
    return JSON.parse(text) as AgentDecision;
  } catch (error) {
    console.error("Gemini API call failed, falling back to mock logic:", error);
    const mockSlots = freeSlots.slice(0, 3).map((d) => d.toISOString());
    return {
      action: "PROPOSE_SLOTS",
      proposedSlots: mockSlots,
      emailSubject: `Scheduling: ${emailSubject}`,
      emailBody: `Hi, here are some times that work for ${userName}:\n\n${mockSlots.map((s) => `- ${dayjs(s).tz(userTimeZone).format("LLLL")} (${userTimeZone})`).join("\n")}`,
    };
  }
}
