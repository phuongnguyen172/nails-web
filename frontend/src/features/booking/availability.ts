import { Temporal } from "@js-temporal/polyfill";

export type WeeklySchedule = Readonly<
  Partial<Record<number, readonly { start: string; end: string }[]>>
>;

export type TimeSlot = { start: number; end: number };

export function bookingDates(now: number, timeZone: string, days: number) {
  const today = Temporal.Instant.fromEpochMilliseconds(now)
    .toZonedDateTimeISO(timeZone)
    .toPlainDate();
  return Array.from({ length: days }, (_, index) => today.add({ days: index }));
}

export function availableSlots({
  date,
  timeZone,
  schedules,
  durationMinutes,
  intervalMinutes,
  now,
}: {
  date: Temporal.PlainDate;
  timeZone: string;
  schedules: readonly WeeklySchedule[];
  durationMinutes: number;
  intervalMinutes: number;
  now: number;
}): TimeSlot[] {
  if (
    !Number.isSafeInteger(durationMinutes) ||
    durationMinutes <= 0 ||
    !Number.isSafeInteger(intervalMinutes) ||
    intervalMinutes <= 0
  ) {
    throw new RangeError("Service duration and slot interval must be positive whole minutes");
  }

  const slots = new Map<number, TimeSlot>();
  const duration = durationMinutes * 60_000;
  const interval = intervalMinutes * 60_000;

  for (const schedule of schedules) {
    for (const window of schedule[date.dayOfWeek] ?? []) {
      const opens = date.toZonedDateTime({ timeZone, plainTime: window.start }).epochMilliseconds;
      const closes = date.toZonedDateTime({ timeZone, plainTime: window.end }).epochMilliseconds;

      for (let start = opens; start + duration <= closes; start += interval) {
        if (start > now) slots.set(start, { start, end: start + duration });
      }
    }
  }

  return [...slots.values()].sort((left, right) => left.start - right.start);
}
