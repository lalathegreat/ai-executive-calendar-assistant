import { describe, it, expect } from "vitest";
import { subtractIntervals } from "./availability";
import { TimeRange } from "./calendar";

describe("Availability Engine - Slot Subtraction", () => {
  it("should return the original available range if there are no busy slots", () => {
    const available: TimeRange[] = [
      { start: new Date("2026-07-06T09:00:00Z"), end: new Date("2026-07-06T17:00:00Z") },
    ];
    const busy: TimeRange[] = [];
    const result = subtractIntervals(available, busy);
    expect(result).toEqual(available);
  });

  it("should completely subtract the range if the busy slot covers it entirely", () => {
    const available: TimeRange[] = [
      { start: new Date("2026-07-06T09:00:00Z"), end: new Date("2026-07-06T17:00:00Z") },
    ];
    const busy: TimeRange[] = [
      { start: new Date("2026-07-06T08:00:00Z"), end: new Date("2026-07-06T18:00:00Z") },
    ];
    const result = subtractIntervals(available, busy);
    expect(result).toEqual([]);
  });

  it("should split the available range into two if a busy slot lies in the middle", () => {
    const available: TimeRange[] = [
      { start: new Date("2026-07-06T09:00:00Z"), end: new Date("2026-07-06T17:00:00Z") },
    ];
    const busy: TimeRange[] = [
      { start: new Date("2026-07-06T12:00:00Z"), end: new Date("2026-07-06T13:00:00Z") },
    ];
    const result = subtractIntervals(available, busy);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      start: new Date("2026-07-06T09:00:00Z"),
      end: new Date("2026-07-06T12:00:00Z"),
    });
    expect(result[1]).toEqual({
      start: new Date("2026-07-06T13:00:00Z"),
      end: new Date("2026-07-06T17:00:00Z"),
    });
  });

  it("should truncate the beginning of the available range", () => {
    const available: TimeRange[] = [
      { start: new Date("2026-07-06T09:00:00Z"), end: new Date("2026-07-06T17:00:00Z") },
    ];
    const busy: TimeRange[] = [
      { start: new Date("2026-07-06T08:30:00Z"), end: new Date("2026-07-06T10:30:00Z") },
    ];
    const result = subtractIntervals(available, busy);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      start: new Date("2026-07-06T10:30:00Z"),
      end: new Date("2026-07-06T17:00:00Z"),
    });
  });

  it("should truncate the end of the available range", () => {
    const available: TimeRange[] = [
      { start: new Date("2026-07-06T09:00:00Z"), end: new Date("2026-07-06T17:00:00Z") },
    ];
    const busy: TimeRange[] = [
      { start: new Date("2026-07-06T16:00:00Z"), end: new Date("2026-07-06T18:00:00Z") },
    ];
    const result = subtractIntervals(available, busy);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      start: new Date("2026-07-06T09:00:00Z"),
      end: new Date("2026-07-06T16:00:00Z"),
    });
  });
});
