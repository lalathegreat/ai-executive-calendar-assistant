import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { generateMeetingBriefing } from "@/lib/briefing";
import { generateFollowUpDraft } from "@/lib/followup";
import { emailService } from "@/lib/emailProvider";

export const bookingsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await ctx.db.booking.findMany({
      where: { userId: ctx.user.id },
      include: {
        briefing: true,
        followUpDraft: true,
      },
      orderBy: { startTime: "asc" },
    });
  }),

  getBriefing: protectedProcedure
    .input(z.object({ bookingId: z.string() }))
    .query(async ({ ctx, input }) => {
      let briefing = await ctx.db.meetingBriefing.findUnique({
        where: { bookingId: input.bookingId },
      });

      if (!briefing) {
        briefing = await generateMeetingBriefing(input.bookingId);
      }

      return briefing;
    }),

  getFollowUpDraft: protectedProcedure
    .input(z.object({ bookingId: z.string() }))
    .query(async ({ ctx, input }) => {
      let draft = await ctx.db.followUpDraft.findUnique({
        where: { bookingId: input.bookingId },
      });

      if (!draft) {
        draft = await generateFollowUpDraft(input.bookingId);
      }

      return draft;
    }),

  regenerateFollowUpDraft: protectedProcedure
    .input(z.object({ bookingId: z.string() }))
    .mutation(async ({ input }) => {
      return await generateFollowUpDraft(input.bookingId);
    }),

  sendFollowUpDraft: protectedProcedure
    .input(z.object({ bookingId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const draft = await ctx.db.followUpDraft.findUnique({
        where: { bookingId: input.bookingId },
        include: { booking: true },
      });

      if (!draft) {
        throw new Error("Follow-up draft not found.");
      }

      await emailService.sendEmail({
        to: draft.booking.attendeeEmail,
        subject: draft.emailSubject,
        body: draft.emailBody,
      });

      return await ctx.db.followUpDraft.update({
        where: { bookingId: input.bookingId },
        data: { sent: true },
      });
    }),
});
