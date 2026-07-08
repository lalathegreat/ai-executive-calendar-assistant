import { z } from "zod";
import { router, protectedProcedure } from "../trpc";

export const preferencesRouter = router({
  get: protectedProcedure.query(async ({ ctx }) => {
    const preferences = await ctx.db.userPreference.findUnique({
      where: { userId: ctx.user.id },
    });
    
    const availability = await ctx.db.availability.findMany({
      where: { userId: ctx.user.id, date: null },
    });

    return {
      preferences,
      availability,
    };
  }),

  update: protectedProcedure
    .input(
      z.object({
        minBufferMinutes: z.number().min(0).max(120),
        maxMeetingsPerDay: z.number().min(1).max(20),
        workdayStart: z.string().regex(/^\d{2}:\d{2}$/),
        workdayEnd: z.string().regex(/^\d{2}:\d{2}$/),
        customInstructions: z.string().nullable(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.userPreference.upsert({
        where: { userId: ctx.user.id },
        create: {
          userId: ctx.user.id,
          ...input,
        },
        update: {
          ...input,
        },
      });
    }),

  updateAvailability: protectedProcedure
    .input(
      z.array(
        z.object({
          days: z.array(z.number().min(0).max(6)),
          startTime: z.string().regex(/^\d{2}:\d{2}$/),
          endTime: z.string().regex(/^\d{2}:\d{2}$/),
        })
      )
    )
    .mutation(async ({ ctx, input }) => {
      // Clear existing regular availability
      await ctx.db.availability.deleteMany({
        where: { userId: ctx.user.id, date: null },
      });

      // Insert new ones
      const created = [];
      for (const item of input) {
        const entry = await ctx.db.availability.create({
          data: {
            userId: ctx.user.id,
            days: item.days,
            startTime: item.startTime,
            endTime: item.endTime,
          },
        });
        created.push(entry);
      }

      return created;
    }),
});
