import type { Temporal } from "@js-temporal/polyfill";
import type { Language } from "../../data/languages";
import type { TimeSlot } from "./availability";
import { bookingCopy } from "./booking-copy";

export function BookingTimes({
  language,
  timeZone,
  dates,
  date,
  slots,
  selectedStart,
  onDateChange,
  onTimeChange,
}: {
  language: Language;
  timeZone: string;
  dates: readonly Temporal.PlainDate[];
  date: string;
  slots: readonly TimeSlot[];
  selectedStart: number | null;
  onDateChange: (date: string) => void;
  onTimeChange: (start: number, now: number) => void;
}) {
  const text = bookingCopy[language];
  const dayFormat = new Intl.DateTimeFormat(language, { dateStyle: "full", timeZone: "UTC" });
  const timeFormat = new Intl.DateTimeFormat(language, { timeStyle: "short", timeZone });
  const offsetFormat = new Intl.DateTimeFormat(language, {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    timeZoneName: "shortOffset",
  });
  const labels = slots.map(({ start }) => timeFormat.format(start));

  return (
    <div className="grid min-w-0 gap-5">
      <div className="grid gap-2">
        <label className="font-display text-2xl text-heading sm:text-3xl" htmlFor="booking-date">
          {text.date}
        </label>
        <select
          id="booking-date"
          className="min-h-12 w-full rounded-xl border border-rule bg-white px-3 text-ink sm:max-w-sm"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
        >
          {dates.map((day) => {
            const key = day.toString();
            return (
              <option key={key} value={key}>
                {dayFormat.format(new Date(`${key}T12:00:00Z`))}
              </option>
            );
          })}
        </select>
      </div>
      <fieldset className="min-w-0" aria-describedby="booking-timezone">
        <legend className="font-display text-2xl text-heading sm:text-3xl">{text.time}</legend>
        <p className="mb-3 text-sm text-muted" id="booking-timezone">
          {text.timeZone} <span className="font-semibold">{timeZone}</span>
        </p>
        {slots.length ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {slots.map(({ start }, index) => {
              const label = labels[index];
              const display =
                labels.indexOf(label) === labels.lastIndexOf(label)
                  ? label
                  : offsetFormat.format(start);
              return (
                <label
                  key={start}
                  className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-rule bg-white px-2 text-sm font-semibold has-checked:border-accent has-checked:bg-paper"
                >
                  <input
                    type="radio"
                    name="appointment-time"
                    className="size-4 shrink-0 accent-accent"
                    checked={selectedStart === start}
                    onChange={() => onTimeChange(start, Date.now())}
                  />
                  {display}
                </label>
              );
            })}
          </div>
        ) : (
          <p className="text-muted" role="status">
            {text.noTimes}
          </p>
        )}
      </fieldset>
    </div>
  );
}
