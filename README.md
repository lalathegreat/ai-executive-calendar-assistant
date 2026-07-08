# 🤖 MeetAI – AI-Native Scheduling Assistant

> **An AI-first scheduling platform that negotiates meetings on your behalf instead of simply providing a booking link.**

MeetAI is an intelligent scheduling platform built for **solo professionals, consultants, founders, freelancers, recruiters, and sales teams**. Unlike traditional scheduling tools, MeetAI uses an AI negotiation agent that communicates with invitees through email or chat, finds mutually convenient meeting times, respects your calendar preferences, generates meeting briefs, and drafts follow-up emails automatically.

---

# 📖 Table of Contents

- Overview
- Features
- Screenshots
- Tech Stack
- Architecture
- Folder Structure
- Getting Started
- Installation
- Environment Variables
- Running the Project
- Project Modules
- AI Workflow
- Database Design
- API Routes
- Integrations
- Future Roadmap
- Contributing
- License
- Authors

---

# 🚀 Overview

Scheduling meetings today usually involves:

- Sending booking links
- Endless email threads
- Timezone confusion
- Manual calendar checking
- Writing meeting summaries
- Writing follow-up emails

MeetAI removes these repetitive tasks.

Instead of asking someone to visit your booking page, the AI Agent negotiates the meeting through natural conversation.

Example:

> Invitee:
>
> "I'm busy Tuesday. Can we do Thursday afternoon?"

AI:

> "Thursday at 3 PM works well according to Arjun's preferences. I've reserved the slot."

Once confirmed, MeetAI automatically

- Creates the calendar event
- Generates a meeting brief
- Collects CRM context
- Drafts post-meeting follow-up emails
- Updates contacts

---

# ✨ Key Features

## 🧠 AI Scheduling Agent

- Reads incoming meeting requests
- Negotiates meeting times
- Understands natural language
- Handles counter proposals
- Books meetings automatically

---

## 📅 Calendar Management

- Google Calendar
- Outlook Calendar
- CalDAV Support
- Automatic conflict detection
- Availability engine
- Timezone-safe scheduling

---

## 📨 Agent Inbox

A unified inbox where AI manages conversations.

Features

- Email conversations
- Scheduling negotiations
- AI replies
- Manual override
- Thread history
- Suggested responses

---

## 📄 Meetings & Drafts

Automatically generates

- Meeting Brief
- Company Summary
- Attendee Profile
- Agenda
- Talking Points
- Follow-up Email
- Action Items

---

## 📆 Availability Management

Configure

- Working hours
- Focus hours
- Lunch breaks
- Time off
- Meeting limits
- Booking notice
- Buffer time

---

## 🎯 Event Types

Create unlimited meeting types.

Examples

- Discovery Call
- Product Demo
- Client Check-in
- Design Review
- Standup
- Sales Call
- Interview
- Consultation

Each event type supports

- Duration
- Location
- Buffer
- Availability
- Meeting Questions
- Booking Rules

---

## 👥 Contact Management

Store

- Companies
- Clients
- Leads
- Prospects
- Meeting history
- Email history
- Notes
- Relationship timeline

---

## ⚙️ Preferences

Configure AI behavior.

Examples

- Preferred meeting hours
- Preferred weekdays
- Maximum meetings/day
- Preferred meeting duration
- Auto accept rules
- Auto decline rules
- Focus time
- Scheduling rules

---

## 🔌 Integrations

Supports

- Google Calendar
- Outlook
- Gmail
- Zoom
- Google Meet
- Slack
- Microsoft Teams
- Notion
- Zapier
- HubSpot
- Salesforce

---

## 📊 Dashboard Analytics

Shows

- Upcoming Meetings
- Hours Scheduled
- Negotiations
- Meeting Success Rate
- Drafts Generated
- AI Activity
- Calendar Health
- Scheduling Trends

---

# 🖼️ Screenshots

| Page | Description |
|------|-------------|
| Overview | AI scheduling dashboard |
| Meetings & Drafts | Meeting management |
| Agent Inbox | AI conversation center |
| Availability | Weekly availability planner |
| Event Types | Meeting templates |
| Contacts | Contact management |
| Preferences | Scheduling preferences |
| Integrations | Connected services |

---

# 🏗️ Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- React Hook Form
- TanStack Query

---

## Backend

- Next.js API Routes
- tRPC
- Prisma ORM
- PostgreSQL

---

## Authentication

- Better Auth / NextAuth
- Google OAuth
- Microsoft OAuth

---

## Database

- PostgreSQL

---

## AI

- OpenAI GPT
- LangChain (optional)
- AI Agents
- Email Parsing
- Natural Language Processing

---

## Calendar APIs

- Google Calendar API
- Microsoft Graph API
- CalDAV

---

## Deployment

- Vercel
- Railway / Neon
- Docker

---

# 📂 Project Structure

```

meetai/
│
├── app/
├── components/
├── features/
│
├── dashboard/
├── meetings/
├── inbox/
├── availability/
├── event-types/
├── contacts/
├── integrations/
├── preferences/
│
├── server/
│
├── prisma/
│
├── lib/
│
├── hooks/
│
├── services/
│
├── utils/
│
├── public/
│
└── README.md

```

---

# ⚡ Getting Started

Clone the repository

```bash
git clone https://github.com/yourusername/meetai.git
```

Move into project

```bash
cd meetai
```

Install dependencies

```bash
npm install
```

Run Prisma

```bash
npx prisma generate
```

Run migrations

```bash
npx prisma migrate dev
```

Start development

```bash
npm run dev
```

---

# 🔐 Environment Variables

Create

```

.env

```

Example

```env
DATABASE_URL=

NEXTAUTH_SECRET=

NEXTAUTH_URL=

GOOGLE_CLIENT_ID=

GOOGLE_CLIENT_SECRET=

MICROSOFT_CLIENT_ID=

MICROSOFT_CLIENT_SECRET=

OPENAI_API_KEY=

SMTP_HOST=

SMTP_PORT=

SMTP_USER=

SMTP_PASSWORD=

```

---

# 🧩 Major Modules

## Dashboard

- KPIs
- Calendar health
- Meeting analytics
- AI activity

---

## Meetings & Drafts

- Upcoming meetings
- Meeting briefs
- Draft follow-ups
- Notes

---

## Agent Inbox

- AI conversations
- Email threads
- Scheduling negotiations

---

## Availability

- Weekly schedule
- Overrides
- Holidays
- Focus blocks

---

## Event Types

- One-on-one
- Group
- Round Robin
- Team Events

---

## Contacts

- CRM Lite
- Companies
- Relationships
- Activity Timeline

---

## Preferences

- Scheduling Rules
- AI Rules
- Communication Settings

---

## Integrations

- Calendar
- Email
- Video
- Productivity
- Automation

---

# 🤖 AI Workflow

```text
Meeting Request
        │
        ▼
AI Reads Message
        │
        ▼
Checks Availability
        │
        ▼
Negotiates Time
        │
        ▼
Books Meeting
        │
        ▼
Creates Calendar Event
        │
        ▼
Generates Meeting Brief
        │
        ▼
Meeting Happens
        │
        ▼
AI Creates Follow-up Draft
        │
        ▼
User Reviews & Sends
```

---

# 🗄️ Core Database Models

- User
- CalendarConnection
- EventType
- Availability
- Booking
- Meeting
- Contact
- Company
- Conversation
- Draft
- Integration
- Preference
- Notification

---

# 🔗 API Modules

```
/api/auth
/api/calendar
/api/availability
/api/event-types
/api/bookings
/api/meetings
/api/inbox
/api/drafts
/api/contacts
/api/preferences
/api/integrations
/api/ai
```

---

# 📈 Future Roadmap

- Voice scheduling agent
- WhatsApp scheduling
- Slack AI assistant
- Meeting transcription
- CRM integrations
- Mobile apps
- AI meeting insights
- Team scheduling
- Multi-agent workflows
- Enterprise SSO
- Workflow automation
- Analytics dashboard

---

# 🧪 Testing

Run tests

```bash
npm test
```

Run linting

```bash
npm run lint
```

Build production

```bash
npm run build
```

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request.

Please ensure your code follows the project's coding standards and passes all checks before submitting.

---

# 📜 License

This project is licensed under the **MIT License**.

---

# 👨‍💻 Authors

**Lalatendu Bal**

AI Engineer • Full-Stack Developer • Product Builder

GitHub: https://github.com/<your-username>

LinkedIn: https://linkedin.com/in/<your-profile>

---

# 🙏 Acknowledgements

Special thanks to the open-source community and the maintainers of:

- Next.js
- React
- Prisma
- PostgreSQL
- Tailwind CSS
- shadcn/ui
- tRPC
- OpenAI
- Google Calendar API
- Microsoft Graph API
- Vercel

---

## ⭐ If you found this project useful, consider giving it a star on GitHub!