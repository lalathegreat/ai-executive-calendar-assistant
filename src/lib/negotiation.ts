import dayjs from "dayjs";
import { db } from "./db";
import { getFreeSlots } from "./availability";
import { runAgentNegotiation } from "./gemini";
import { emailService } from "./emailProvider";
import { getCalendarClient } from "./calendar";

export async function processIncomingMessage(params: {
  userId: string;
  inviteeEmail: string;
  emailSubject: string;
  messageBody: string;
}) {
  const { userId, inviteeEmail, emailSubject, messageBody } = params;

  // 1. Fetch user to ensure they exist
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { preferences: true, credentials: { where: { invalid: false } } },
  });

  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }

  // 2. Find or create Negotiation Session
  let session = await db.negotiationSession.findFirst({
    where: {
      userId,
      inviteeEmail,
      status: "NEGOTIATING",
    },
  });

  if (!session) {
    session = await db.negotiationSession.create({
      data: {
        userId,
        inviteeEmail,
        subject: emailSubject,
        status: "NEGOTIATING",
      },
    });
  }

  // 3. Insert the incoming message
  await db.message.create({
    data: {
      sessionId: session.id,
      sender: "INVITEE",
      body: messageBody,
    },
  });

  // 4. Load full message history
  const history = await db.message.findMany({
    where: { sessionId: session.id },
    orderBy: { timestamp: "asc" },
  });

  // 5. Gather availability slots for the next 7 days
  const tomorrow = dayjs().add(1, "day").startOf("day").toDate();
  const sevenDaysLater = dayjs().add(8, "day").endOf("day").toDate();

  const { suggestedSlots } = await getFreeSlots({
    userId,
    eventLengthMinutes: 30, // default meeting length
    dateFrom: tomorrow,
    dateTo: sevenDaysLater,
  });

  // 6. Build preference instructions
  const minBuffer = user.preferences?.minBufferMinutes ?? 15;
  const maxMeetings = user.preferences?.maxMeetingsPerDay ?? 5;
  const workdayStart = user.preferences?.workdayStart ?? "09:00";
  const workdayEnd = user.preferences?.workdayEnd ?? "17:00";
  const customRules = user.preferences?.customInstructions ?? "None";

  const preferenceText = `Work hours: ${workdayStart} to ${workdayEnd} in ${user.timeZone}.
Buffer times: ${minBuffer} minutes between meetings.
Daily limit: Maximum of ${maxMeetings} meetings per day.
Special guidelines: ${customRules}`;

  // 7. Invoke Gemini Negotiation Agent
  const decision = await runAgentNegotiation({
    userName: user.name || user.email,
    userTimeZone: user.timeZone,
    userPreferences: preferenceText,
    inviteeEmail,
    emailSubject,
    conversationHistory: history.map((h) => ({
      sender: h.sender,
      body: h.body,
      timestamp: h.timestamp,
    })),
    freeSlots: suggestedSlots,
    currentLocalTime: dayjs().tz(user.timeZone).format(),
  });

  // 8. Execute Agent Action
  if (decision.action === "CONFIRM_BOOKING" && decision.confirmedSlot) {
    const slotTime = new Date(decision.confirmedSlot);
    const endTime = new Date(slotTime.getTime() + 30 * 60 * 1000); // 30-min meeting

    // Create the booking in DB
    const booking = await db.booking.create({
      data: {
        userId,
        title: emailSubject.startsWith("Re:") ? emailSubject : `Meeting: ${emailSubject}`,
        description: `Scheduled by assistant. Thread subject: ${emailSubject}`,
        startTime: slotTime,
        endTime,
        status: "ACCEPTED",
        attendeeEmail: inviteeEmail,
      },
    });

    // Update session status
    session = await db.negotiationSession.update({
      where: { id: session.id },
      data: { status: "CONFIRMED" },
    });

    // Attempt to sync to primary connected calendar
    let externalEventId: string | null = null;
    if (user.credentials.length > 0) {
      try {
        const calendarClient = getCalendarClient(user.credentials[0]);
        externalEventId = await calendarClient.createEvent({
          title: booking.title,
          description: booking.description || "",
          startTime: booking.startTime,
          endTime: booking.endTime,
          attendeeEmail: booking.attendeeEmail,
        });

        await db.booking.update({
          where: { id: booking.id },
          data: { externalEventId },
        });
      } catch (err) {
        console.error("Failed to sync booking to calendar connection:", err);
      }
    }

    // Send confirmation email (Mock)
    await emailService.sendEmail({
      to: inviteeEmail,
      subject: decision.emailSubject,
      body: decision.emailBody,
      sessionId: session.id, // saves as AGENT message in database
    });

    // Auto-generate a pre-meeting briefing in background (stubbed for Track B)
    try {
      await db.meetingBriefing.create({
        data: {
          bookingId: booking.id,
          inviteeBio: `Invitee lookup for ${inviteeEmail}: Corporate domain lookup returned standard bio.`,
          contextSummary: `Negotiation was completed successfully after invitee proposed or confirmed scheduling via thread: "${emailSubject}".`,
          goals: "Discuss collaboration details and outline next steps.",
        },
      });
    } catch (err) {
      console.error("Failed to pre-create briefing:", err);
    }
  } else {
    // Propose slots or write conversational reply
    await emailService.sendEmail({
      to: inviteeEmail,
      subject: decision.emailSubject,
      body: decision.emailBody,
      sessionId: session.id, // saves as AGENT message in database
    });
  }

  return {
    session,
    decision,
  };
}
