import { router } from "../trpc";
import { preferencesRouter } from "./preferences";
import { availabilityRouter } from "./availability";
import { bookingsRouter } from "./bookings";
import { negotiationsRouter } from "./negotiations";

export const appRouter = router({
  preferences: preferencesRouter,
  availability: availabilityRouter,
  bookings: bookingsRouter,
  negotiations: negotiationsRouter,
});

export type AppRouter = typeof appRouter;
