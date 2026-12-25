import { Temporal } from "@js-temporal/polyfill";
import { describe, expect, it } from "vitest";
import { availableSlots, bookingDates, type WeeklySchedule } from "./availability";

const timeZone = "Asia/Ho_Chi_Minh";
const date = Temporal.PlainDate.from("2026-12-21");
const now = Date.parse("2026-12-20T18:00:00Z");
const schedules: WeeklySchedule[] = [
  {
    1: [
      { start: "09:00", end: "10:00" },
      { start: "10:30", end: "12:00" },
    ],
  },
  { 1: [{ start: "10:30", end: "12:00" }] },
];

const input = { date, timeZone, schedules, durationMinutes: 45, intervalMinutes: 30, now };

describe("booking availability", () => {
  it("builds the date window starting at the current date in the salon timezone", () => {
    expect(bookingDates(now, timeZone, 3).map(String)).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
    ]);
  });

  it("deduplicates technicians and excludes starts that cross breaks or shift end", () => {
    const slots = availableSlots(input);
    expect(slots.map(({ start }) => new Date(start).toISOString())).toEqual([
      "2026-12-21T02:00:00.000Z",
      "2026-12-21T03:30:00.000Z",
      "2026-12-21T04:00:00.000Z",
    ]);
    expect(slots.every(({ start, end }) => end - start === 45 * 60_000)).toBe(true);
  });

  it("allows a service to end exactly when a shift ends and drops starts at or before now", () => {
    const slots = availableSlots({
      ...input,
      durationMinutes: 30,
      now: Date.parse("2026-12-21T03:30:00Z"),
    });
    expect(slots).toEqual([
      { start: Date.parse("2026-12-21T04:00:00Z"), end: Date.parse("2026-12-21T04:30:00Z") },
      { start: Date.parse("2026-12-21T04:30:00Z"), end: Date.parse("2026-12-21T05:00:00Z") },
    ]);
  });

  it("does not combine two technicians' windows to fit one appointment", () => {
    expect(
      availableSlots({
        ...input,
        schedules: [
          { 1: [{ start: "09:00", end: "09:30" }] },
          { 1: [{ start: "09:30", end: "10:00" }] },
        ],
      }),
    ).toEqual([]);
    expect(availableSlots({ ...input, date: date.add({ days: 1 }) })).toEqual([]);
  });

  it("uses actual elapsed minutes through a daylight-saving transition", () => {
    const slots = availableSlots({
      date: Temporal.PlainDate.from("2026-03-08"),
      timeZone: "America/New_York",
      schedules: [{ 7: [{ start: "01:30", end: "04:00" }] }],
      durationMinutes: 60,
      intervalMinutes: 30,
      now: Date.parse("2026-03-08T00:00:00Z"),
    });
    expect(slots).toEqual([
      { start: Date.parse("2026-03-08T06:30:00Z"), end: Date.parse("2026-03-08T07:30:00Z") },
      { start: Date.parse("2026-03-08T07:00:00Z"), end: Date.parse("2026-03-08T08:00:00Z") },
    ]);
  });
});
