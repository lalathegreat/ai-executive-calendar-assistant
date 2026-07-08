import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import isBetween from "dayjs/plugin/isBetween";
import { db } from "./db";
import { getCalendarClient, TimeRange } from "./calendar";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isBetween);

export function subtractIntervals(available: TimeRange[], busy: TimeRange[]): TimeRange[] {
  let result: TimeRange[] = [...available];
  for (const b of busy) {
    const nextResult: TimeRange[] = [];
    for (const a of result) {
      if (b.end.getTime() <= a.start.getTime() || b.start.getTime() >= a.end.getTime()) {
        // No overlap
        nextResult.push(a);
      } else {
        // Overlap exists, split or truncate
        if (b.start.getTime() > a.start.getTime()) {
          nextResult.push({ start: a.start, end: b.start });
        }
        if (b.end.getTime() < a.end.getTime()) {
          nextResult.push({ start: b.end, end: a.end });
        }
      }
    }
    result = nextResult;
  }
  return result;
}

export async function getFreeSlots(params: {
  userId: string;
  eventLengthMinutes: number;
  dateFrom: Date;
  dateTo: Date;
}): Promise<{ freeRanges: TimeRange[]; suggestedSlots: Date[] }> {
  const { userId, eventLengthMinutes, dateFrom, dateTo } = params;

  // 1. Fetch user, timezone, preferences, availability, credentials
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      preferences: true,
      availabilities: true,
      credentials: { where: { invalid: false } },
    },
  });

  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }

  const tz = user.timeZone || "UTC";
  const bufferMinutes = user.preferences?.minBufferMinutes ?? 15;

  // 2. Generate base availability intervals in UTC
  const baseAvailability: TimeRange[] = [];
  const startDay = dayjs(dateFrom).tz(tz).startOf("day");
  const endDay = dayjs(dateTo).tz(tz).endOf("day");

  let currentDay = startDay;
  while (currentDay.isBefore(endDay)) {
    const dayOfWeek = currentDay.day(); // 0 (Sunday) to 6 (Saturday)
    const dateStr = currentDay.format("YYYY-MM-DD");

    // Check for date-specific overrides first
    const overrides = user.availabilities.filter((a) => {
      if (!a.date) return false;
      return dayjs(a.date).tz(tz).format("YYYY-MM-DD") === dateStr;
    });

    const activeRules = overrides.length > 0
      ? overrides
      : user.availabilities.filter((a) => !a.date && a.days.includes(dayOfWeek));

    for (const rule of activeRules) {
      const [startHour, startMin] = rule.startTime.split(":").map(Number);
      const [endHour, endMin] = rule.endTime.split(":").map(Number);

      const ruleStart = currentDay.hour(startHour).minute(startMin).second(0).millisecond(0);
      const ruleEnd = currentDay.hour(endHour).minute(endMin).second(0).millisecond(0);

      if (ruleStart.isBefore(ruleEnd)) {
        baseAvailability.push({
          start: ruleStart.toDate(),
          end: ruleEnd.toDate(),
        });
      }
    }

    currentDay = currentDay.add(1, "day");
  }

  // 3. Fetch internal accepted bookings
  const bookings = await db.booking.findMany({
    where: {
      userId,
      status: "ACCEPTED",
      startTime: { lte: dateTo },
      endTime: { gte: dateFrom },
    },
  });

  const busyTimes: TimeRange[] = [];

  // Add bookings to busy times with buffers applied
  for (const booking of bookings) {
    const bookingStartWithBuffer = new Date(booking.startTime.getTime() - bufferMinutes * 60 * 1000);
    const bookingEndWithBuffer = new Date(booking.endTime.getTime() + bufferMinutes * 60 * 1000);
    busyTimes.push({
      start: bookingStartWithBuffer,
      end: bookingEndWithBuffer,
    });
  }

  // 4. Fetch external busy times
  for (const credential of user.credentials) {
    try {
      const client = getCalendarClient(credential);
      const externalBusy = await client.getBusyTimes(dateFrom, dateTo);
      for (const busy of externalBusy) {
        // Apply buffer around external meetings as well to protect user
        const busyStartWithBuffer = new Date(busy.start.getTime() - bufferMinutes * 60 * 1000);
        const busyEndWithBuffer = new Date(busy.end.getTime() + bufferMinutes * 60 * 1000);
        busyTimes.push({
          start: busyStartWithBuffer,
          end: busyEndWithBuffer,
        });
      }
    } catch (err) {
      console.error(`Failed to fetch busy times for credential ${credential.id}:`, err);
    }
  }

  // 5. Subtract busy intervals from base availability
  const freeRanges = subtractIntervals(baseAvailability, busyTimes);

  // 6. Generate discrete suggested slots (e.g., every 30 mins)
  const suggestedSlots: Date[] = [];
  const slotIncrementMinutes = 30;

  for (const range of freeRanges) {
    let slotStart = dayjs(range.start);
    const rangeEnd = dayjs(range.end);

    while (slotStart.add(eventLengthMinutes, "minute").isBefore(rangeEnd) || slotStart.add(eventLengthMinutes, "minute").isSame(rangeEnd)) {
      suggestedSlots.push(slotStart.toDate());
      slotStart = slotStart.add(slotIncrementMinutes, "minute");
    }
  }

  return {
    freeRanges,
    suggestedSlots,
  };
}
