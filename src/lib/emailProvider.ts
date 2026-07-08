import { db } from "./db";

export interface EmailProvider {
  sendEmail(params: {
    to: string;
    subject: string;
    body: string;
    sessionId?: string;
  }): Promise<void>;
}

export class MockEmailProvider implements EmailProvider {
  async sendEmail(params: {
    to: string;
    subject: string;
    body: string;
    sessionId?: string;
  }): Promise<void> {
    console.log(`[MockEmailProvider] Sending email to: ${params.to}`);
    console.log(`Subject: ${params.subject}`);
    console.log(`Body:\n${params.body}`);
    console.log("-----------------------------------------");

    // If a sessionId is provided, we record the message in the database as an AGENT message.
    // This allows the Mock Inbox UI to pick it up and display it.
    if (params.sessionId) {
      await db.message.create({
        data: {
          sessionId: params.sessionId,
          sender: "AGENT",
          body: params.body,
        },
      });
    }
  }
}

// Global instance of the active email provider.
// Easily swap in ResendEmailProvider or PostmarkEmailProvider in the future.
export const emailService: EmailProvider = new MockEmailProvider();
