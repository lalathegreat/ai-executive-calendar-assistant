import { db } from "./db";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface InviteeResearch {
  bio: string;
  companyInfo: string;
  recentActivity: string;
}

export interface InviteeResearchService {
  researchEmail(email: string): Promise<InviteeResearch>;
}

export class MockInviteeResearchService implements InviteeResearchService {
  async researchEmail(email: string): Promise<InviteeResearch> {
    const domain = email.split("@")[1] || "gmail.com";
    return {
      bio: `Professional contact using email ${email}. Active in the digital services sector.`,
      companyInfo: `Associated with domain ${domain}. Standard corporate domain profile.`,
      recentActivity: "No recent public social updates indexed.",
    };
  }
}

export const inviteeResearchService: InviteeResearchService = new MockInviteeResearchService();

export async function generateMeetingBriefing(bookingId: string) {
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { user: true },
  });

  if (!booking) {
    throw new Error(`Booking not found: ${bookingId}`);
  }

  // Retrieve research results
  const research = await inviteeResearchService.researchEmail(booking.attendeeEmail);

  if (ai) {
    try {
      const prompt = `You are a quiet, minimal Executive Assistant. Generate a briefing for ${booking.user.name || booking.user.email} prior to their upcoming meeting: "${booking.title}" with attendee ${booking.attendeeName || booking.attendeeEmail}.

Here is the attendee research data:
- Bio: ${research.bio}
- Company: ${research.companyInfo}
- Activity: ${research.recentActivity}

Here is the meeting details:
- Description: ${booking.description || "No description provided."}
- Date: ${booking.startTime.toISOString()}

Please output a concise JSON object summarizing the briefing:
{
  "inviteeBio": "Brief 1-2 sentence professional overview of the attendee.",
  "contextSummary": "Brief summary of who they are and why we are meeting.",
  "goals": "Markdown bullet points listing 2-3 specific goals or points to cover."
}`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text;
      if (text) {
        const parsed = JSON.parse(text);
        return await db.meetingBriefing.upsert({
          where: { bookingId },
          create: {
            bookingId,
            inviteeBio: parsed.inviteeBio,
            contextSummary: parsed.contextSummary,
            goals: parsed.goals,
          },
          update: {
            inviteeBio: parsed.inviteeBio,
            contextSummary: parsed.contextSummary,
            goals: parsed.goals,
          },
        });
      }
    } catch (err) {
      console.error("Gemini failed to generate briefing, using mock:", err);
    }
  }

  // Local fallback
  return await db.meetingBriefing.upsert({
    where: { bookingId },
    create: {
      bookingId,
      inviteeBio: `Professional contact at ${booking.attendeeEmail.split("@")[1]}.`,
      contextSummary: `Discovery call for "${booking.title}". Coordinate requirements.`,
      goals: "- Align on project scopes\n- Discuss scheduling constraints and timelines\n- Review budget and next action items",
    },
    update: {
      inviteeBio: `Professional contact at ${booking.attendeeEmail.split("@")[1]}.`,
      contextSummary: `Discovery call for "${booking.title}". Coordinate requirements.`,
      goals: "- Align on project scopes\n- Discuss scheduling constraints and timelines\n- Review budget and next action items",
    },
  });
}
