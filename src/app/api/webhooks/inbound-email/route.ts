import { NextResponse } from "next/server";
import { processIncomingMessage } from "@/lib/negotiation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, inviteeEmail, emailSubject, messageBody } = body;

    if (!userId || !inviteeEmail || !emailSubject || !messageBody) {
      return NextResponse.json(
        { error: "Missing required fields: userId, inviteeEmail, emailSubject, messageBody" },
        { status: 400 }
      );
    }

    const result = await processIncomingMessage({
      userId,
      inviteeEmail,
      emailSubject,
      messageBody,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error("Inbound email webhook error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
