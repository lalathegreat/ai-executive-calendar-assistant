import { db } from "./db";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export async function generateFollowUpDraft(bookingId: string) {
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: { include: { preferences: true } },
      briefing: true,
    },
  });

  if (!booking) {
    throw new Error(`Booking not found: ${bookingId}`);
  }

  const inviteeName = booking.attendeeName || booking.attendeeEmail;
  const userName = booking.user.name || booking.user.email;

  if (ai) {
    try {
      const prompt = `You are a quiet, minimal Executive Assistant. Generate a post-meeting follow-up email draft on behalf of ${userName} to send to ${inviteeName} following their meeting: "${booking.title}".

Context from pre-meeting briefing:
- Summary: ${booking.briefing?.contextSummary || "None"}
- Goals: ${booking.briefing?.goals || "None"}

Please output a concise JSON object containing the draft:
{
  "emailSubject": "Draft email subject line",
  "emailBody": "Draft email body (polite, minimal, and action-oriented. Suggest outlining next steps and thanking them for their time.)"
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
        return await db.followUpDraft.upsert({
          where: { bookingId },
          create: {
            bookingId,
            emailSubject: parsed.emailSubject,
            emailBody: parsed.emailBody,
            sent: false,
          },
          update: {
            emailSubject: parsed.emailSubject,
            emailBody: parsed.emailBody,
          },
        });
      }
    } catch (err) {
      console.error("Gemini failed to generate follow-up draft, using mock:", err);
    }
  }

  // Fallback
  return await db.followUpDraft.upsert({
    where: { bookingId },
    create: {
      bookingId,
      emailSubject: `Follow-up: ${booking.title}`,
      emailBody: `Hi ${inviteeName},\n\nThank you for taking the time to speak today. It was great discussing this with you.\n\nAs discussed, we'll align on the next steps shortly. Please let me know if you have any questions in the meantime.\n\nBest,\n${userName}`,
      sent: false,
    },
    update: {
      emailSubject: `Follow-up: ${booking.title}`,
      emailBody: `Hi ${inviteeName},\n\nThank you for taking the time to speak today. It was great discussing this with you.\n\nAs discussed, we'll align on the next steps shortly. Please let me know if you have any questions in the meantime.\n\nBest,\n${userName}`,
    },
  });
}
