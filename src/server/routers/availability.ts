import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { getFreeSlots } from "@/lib/availability";

export const availabilityRouter = router({
  getSlots: protectedProcedure
    .input(
      z.object({
        dateFrom: z.string(), // ISO String
        dateTo: z.string(),   // ISO String
        eventLengthMinutes: z.number().default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      return await getFreeSlots({
        userId: ctx.user.id,
        eventLengthMinutes: input.eventLengthMinutes,
        dateFrom: new Date(input.dateFrom),
        dateTo: new Date(input.dateTo),
      });
    }),

  getConnections: protectedProcedure.query(async ({ ctx }) => {
    return await ctx.db.credential.findMany({
      where: { userId: ctx.user.id },
      select: {
        id: true,
        type: true,
        invalid: true,
        createdAt: true,
      },
    });
  }),

  connectMockCalendar: protectedProcedure
    .input(
      z.object({
        type: z.enum(["google_calendar", "outlook_calendar"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.credential.create({
        data: {
          userId: ctx.user.id,
          type: input.type,
          key: { isMock: true, accessToken: "mock-token", expiresAt: Date.now() + 3600000 },
        },
      });
    }),

  disconnectCalendar: protectedProcedure
    .input(z.object({ credentialId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.credential.delete({
        where: {
          id: input.credentialId,
          userId: ctx.user.id,
        },
      });
    }),
});
