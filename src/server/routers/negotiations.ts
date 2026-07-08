import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { processIncomingMessage } from "@/lib/negotiation";

export const negotiationsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await ctx.db.negotiationSession.findMany({
      where: { userId: ctx.user.id },
      include: {
        messages: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
      },
      orderBy: { updatedAt: "desc" },
    });
  }),

  getMessages: protectedProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.db.message.findMany({
        where: {
          sessionId: input.sessionId,
          session: { userId: ctx.user.id },
        },
        orderBy: { timestamp: "asc" },
      });
    }),

  simulateInboundEmail: protectedProcedure
    .input(
      z.object({
        inviteeEmail: z.string().email(),
        emailSubject: z.string(),
        messageBody: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await processIncomingMessage({
        userId: ctx.user.id,
        inviteeEmail: input.inviteeEmail,
        emailSubject: input.emailSubject,
        messageBody: input.messageBody,
      });
    }),
});
