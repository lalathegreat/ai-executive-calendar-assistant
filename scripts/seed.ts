import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Find or create default user (Arjun Mehta)
  let user = await prisma.user.findUnique({
    where: { email: "user@example.com" },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: "user@example.com",
        name: "Arjun Mehta",
        timeZone: "America/New_York",
      },
    });
  }

  // Create preferences if not exist
  await prisma.userPreference.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      minBufferMinutes: 15,
      maxMeetingsPerDay: 5,
      workdayStart: "09:00",
      workdayEnd: "17:00",
      customInstructions: "Prefer meetings on Tuesday and Thursday afternoons. Keep Monday mornings completely free.",
    },
    update: {},
  });

  // Clear existing bookings/briefings/drafts to start fresh
  await prisma.booking.deleteMany({ where: { userId: user.id } });
  await prisma.negotiationSession.deleteMany({ where: { userId: user.id } });

  // Generate mock bookings
  const attendees = [
    { name: "Sarah Chen", email: "sarah.chen@acme.com", company: "Acme Corp", role: "Head of Product" },
    { name: "Michael Roberts", email: "michael@nova.labs", company: "Nova Labs", role: "CEO" },
    { name: "Alex Morgan", email: "alex@morgan.tech", company: "Morgan Tech", role: "Founder" },
    { name: "Jessica Taylor", email: "jessica@build.co", company: "Build Co", role: "Design Director" },
    { name: "David Miller", email: "david@flow.io", company: "Flow.io", role: "Product Manager" },
    { name: "Emma Watson", email: "emma@creative.agency", company: "Creative Agency", role: "Marketing Lead" },
    { name: "Robert Downey", email: "robert@stark.ind", company: "Stark Industries", role: "VP of Engineering" },
    { name: "Chris Evans", email: "chris@shield.org", company: "Shield Org", role: "Director" },
    { name: "Scarlett Johansson", email: "scarlett@widow.net", company: "Widow Net", role: "Strategic Advisor" },
    { name: "Tom Holland", email: "tom@web.com", company: "Web.com", role: "Lead Developer" },
  ];

  const titles = [
    "Product Discovery Call",
    "Design Review",
    "Strategy Session",
    "Client Check-in",
    "Partnership Sync",
    "Project Alignment Call",
    "Weekly Catch-up",
    "Marketing Alignment",
    "Billing Inquiry Sync",
    "Intro Call: Potential Deal",
    "Feedback Session",
    "Contract Walkthrough",
    "Technical Hand-off",
    "Onboarding Kickoff",
    "Sales Pitch",
    "Briefing Call",
  ];

  // 1. Generate 50 bookings ON TODAY'S DATE
  console.log("Seeding 50 bookings on today's date...");
  for (let i = 0; i < 50; i++) {
    const attendee = attendees[i % attendees.length];
    const title = titles[i % titles.length];
    
    const startTime = new Date();
    // Spread them across working hours, overlapping is fine
    const hour = 9 + Math.floor(i / 6); // 9 AM to 5 PM
    const minutes = (i % 6) * 10; // 0, 10, 20, 30, 40, 50
    startTime.setHours(hour, minutes, 0, 0);

    const endTime = new Date(startTime.getTime() + 30 * 60 * 1000); // 30 mins length
    
    // Status mix: mostly ACCEPTED, some PENDING
    const status = i % 8 === 0 ? "PENDING" : "ACCEPTED";

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        title: `${title} (${i + 1})`,
        description: `Scheduled via assistant. Mock call index ${i + 1} for ${attendee.company}.`,
        startTime,
        endTime,
        status: status as any,
        attendeeEmail: attendee.email,
        attendeeName: attendee.name,
        externalEventId: `mock-google-event-today-${i}`,
      },
    });

    // Create Pre-meeting briefing
    await prisma.meetingBriefing.create({
      data: {
        bookingId: booking.id,
        inviteeBio: `${attendee.name} is the ${attendee.role} at ${attendee.company}. Proactive profile match.`,
        contextSummary: `Today's sync call to discuss details for ${title.toLowerCase()}.`,
        goals: `- Discuss scope for ${attendee.company}\n- Establish next action steps`,
      },
    });

    // Create Follow-up draft
    await prisma.followUpDraft.create({
      data: {
        bookingId: booking.id,
        emailSubject: `Follow-up: ${booking.title}`,
        emailBody: `Hi ${attendee.name},\n\nThank you for taking the time to connect today. Let's align on next steps.\n\nBest,\nArjun`,
        sent: false,
      },
    });
  }

  // 2. Generate 15 bookings spread across other days of the month (for month view calendar)
  console.log("Seeding 15 bookings across other calendar dates...");
  for (let i = 0; i < 15; i++) {
    const attendee = attendees[i % attendees.length];
    const title = titles[i % titles.length];
    
    // Spread them between -10 days ago to +15 days in the future (excluding today)
    let dayOffset = (i % 25) - 10;
    if (dayOffset === 0) dayOffset = 1; // avoid today
    
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + dayOffset);
    startTime.setHours(10 + (i % 6), 0, 0, 0); // 10 AM to 3 PM

    const endTime = new Date(startTime.getTime() + 45 * 60 * 1000); // 45 mins length
    const status = "ACCEPTED";

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        title: `${title} (Calendar ${i + 1})`,
        description: `Calendar test call.`,
        startTime,
        endTime,
        status: status as any,
        attendeeEmail: attendee.email,
        attendeeName: attendee.name,
        externalEventId: `mock-google-event-month-${i}`,
      },
    });

    // Create Pre-meeting briefing
    await prisma.meetingBriefing.create({
      data: {
        bookingId: booking.id,
        inviteeBio: `${attendee.name} is the ${attendee.role} at ${attendee.company}.`,
        contextSummary: `Monthly sync for ${title.toLowerCase()}.`,
        goals: `- Update project timeline\n- Confirm milestones`,
      },
    });

    // Create Follow-up draft
    await prisma.followUpDraft.create({
      data: {
        bookingId: booking.id,
        emailSubject: `Follow-up: ${booking.title}`,
        emailBody: `Hi ${attendee.name},\n\nGreat speaking with you.\n\nBest,\nArjun`,
        sent: dayOffset < 0, // past ones sent
      },
    });
  }

  // 3. Generate 8 Negotiation Sessions with Messages
  console.log("Seeding negotiation sessions...");
  
  const today = new Date();

  // Sarah Chen
  const sessionSarah = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "sarah.chen@acme.com",
      subject: "Re: Let's find time for Product Discovery",
      status: "NEGOTIATING",
      updatedAt: new Date(today.getTime() - 10 * 60 * 1000), // 10m ago
    }
  });
  await prisma.message.createMany({
    data: [
      {
        sessionId: sessionSarah.id,
        sender: "INVITEE",
        body: "Hi Arjun, Thanks for reaching out! I'd love to hop on a call to discuss the product discovery process. I'm generally available Tue or Thu mornings. Let me know what works for you. Best, Sarah",
        timestamp: new Date(today.getTime() - 2 * 60 * 60 * 1000), // 2h ago
      },
      {
        sessionId: sessionSarah.id,
        sender: "AGENT",
        body: "Hi Sarah, Thanks for your reply! How about Tuesday, May 7 at 10:00 AM IST (30 min)? I've checked your time zone (PDT) and adjusted accordingly. Looking forward to it! – Arjun's AI Agent",
        timestamp: new Date(today.getTime() - 1.5 * 60 * 60 * 1000), // 1.5h ago
      },
      {
        sessionId: sessionSarah.id,
        sender: "INVITEE",
        body: "Thanks Arjun! Tuesday at 10 AM works for me. Please send over the invite. Looking forward to our chat!",
        timestamp: new Date(today.getTime() - 10 * 60 * 1000), // 10m ago
      }
    ]
  });

  // Michael Roberts
  const sessionMichael = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "michael@nova.labs",
      subject: "Re: Strategy Session",
      status: "NEGOTIATING",
      updatedAt: new Date(today.getTime() - 40 * 60 * 1000), // 40m ago
    }
  });
  await prisma.message.createMany({
    data: [
      {
        sessionId: sessionMichael.id,
        sender: "AGENT",
        body: "Hi Michael, I can offer Wednesday, May 8 at 11:00 AM or Thursday, May 9 at 2:00 PM. Let me know which one works best. – Arjun's AI Agent",
        timestamp: new Date(today.getTime() - 3 * 60 * 60 * 1000),
      },
      {
        sessionId: sessionMichael.id,
        sender: "INVITEE",
        body: "Sounds good. What about earlier that day?",
        timestamp: new Date(today.getTime() - 40 * 60 * 1000),
      }
    ]
  });

  // Acme Team
  const sessionAcme = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "team@acme.corp",
      subject: "Design Review Scheduled",
      status: "CONFIRMED",
      updatedAt: new Date(today.getTime() - 24 * 60 * 60 * 1000), // 1d ago
    }
  });
  await prisma.message.createMany({
    data: [
      {
        sessionId: sessionAcme.id,
        sender: "INVITEE",
        body: "Yes, let's lock in Monday at 2 PM. Thanks!",
        timestamp: new Date(today.getTime() - 25 * 60 * 60 * 1000),
      },
      {
        sessionId: sessionAcme.id,
        sender: "AGENT",
        body: "Awesome! The Design Review has been confirmed and scheduled for Monday at 2:00 PM. You should have received a calendar invite.",
        timestamp: new Date(today.getTime() - 24 * 60 * 60 * 1000),
      }
    ]
  });

  // Alex Morgan
  const sessionAlex = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "alex@morgan.tech",
      subject: "Partnership Discussion",
      status: "NEGOTIATING",
      updatedAt: new Date(today.getTime() - 28 * 60 * 60 * 1000), // 1d ago
    }
  });
  await prisma.message.createMany({
    data: [
      {
        sessionId: sessionAlex.id,
        sender: "AGENT",
        body: "Hi Alex, do you have 15 minutes this Friday afternoon for a quick call?",
        timestamp: new Date(today.getTime() - 30 * 60 * 60 * 1000),
      },
      {
        sessionId: sessionAlex.id,
        sender: "INVITEE",
        body: "I'll check my calendar and get back to you.",
        timestamp: new Date(today.getTime() - 28 * 60 * 60 * 1000),
      }
    ]
  });

  // Nova Labs
  const sessionNova = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "contact@novalabs.com",
      subject: "Intro Call Confirmed",
      status: "CONFIRMED",
      updatedAt: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000), // 3d ago
    }
  });
  await prisma.message.create({
    data: {
      sessionId: sessionNova.id,
      sender: "INVITEE",
      body: "Confirmed for May 9 at 2:00 PM IST.",
      timestamp: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
    }
  });

  // James Davis
  const sessionJames = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "james@davis.co",
      subject: "Re: Quarterly Review",
      status: "NEGOTIATING",
      updatedAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000), // 4d ago
    }
  });
  await prisma.message.createMany({
    data: [
      {
        sessionId: sessionJames.id,
        sender: "AGENT",
        body: "Hi James, how does next week look for our quarterly review call?",
        timestamp: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        sessionId: sessionJames.id,
        sender: "INVITEE",
        body: "Can we do sometime next week?",
        timestamp: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
      }
    ]
  });

  // Lisa Wong
  const sessionLisa = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "lisa@wong.net",
      subject: "Exploring Collaboration",
      status: "NEGOTIATING",
      updatedAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000), // 5d ago
    }
  });
  await prisma.message.createMany({
    data: [
      {
        sessionId: sessionLisa.id,
        sender: "AGENT",
        body: "Hi Lisa, proposed time slots have been sent for your review.",
        timestamp: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
      },
      {
        sessionId: sessionLisa.id,
        sender: "INVITEE",
        body: "Thanks! Just checking a few things.",
        timestamp: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      }
    ]
  });

  // Beta Team
  const sessionBeta = await prisma.negotiationSession.create({
    data: {
      userId: user.id,
      inviteeEmail: "beta@team.io",
      subject: "Sprint Planning",
      status: "CONFIRMED",
      updatedAt: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000), // 6d ago
    }
  });
  await prisma.message.create({
    data: {
      sessionId: sessionBeta.id,
      sender: "INVITEE",
      body: "See you then!",
      timestamp: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
    }
  });

  console.log("Database seeded successfully with 65 meetings and 8 negotiation threads.");
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error("Error during seed:", err);
  process.exit(1);
});
