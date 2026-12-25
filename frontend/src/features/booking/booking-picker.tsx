"use client";

import { useEffect, useState } from "react";
import type { Language } from "../../data/languages";
import type { ServiceId } from "../../data/salon";
import { bookingCopy } from "./booking-copy";
import { availableSlots, bookingDates } from "./availability";
import { BookingTimes } from "./booking-times";
import { bookingServices, sampleBookingSettings, sampleTechnicians } from "./sample-catalog";

const optionClass =
  "flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-rule bg-white p-4 has-checked:border-accent has-checked:bg-paper";

export function BookingPicker({ language }: { language: Language }) {
  const text = bookingCopy[language];
  const [serviceId, setServiceId] = useState<ServiceId | null>(null);
  const [technicianId, setTechnicianId] = useState("");
  const [dateChoice, setDateChoice] = useState("");
  const [startChoice, setStartChoice] = useState<number | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const { timeZone, windowDays, intervalMinutes } = sampleBookingSettings;
  const service = bookingServices.find(({ id }) => id === serviceId);
  const technicians = service
    ? sampleTechnicians.filter(({ services }) => services.includes(service.id))
    : [];
  const technician = technicians.find(({ id }) => id === technicianId);
  const active = service !== undefined;

  useEffect(() => {
    if (!active) return;

    const refresh = () => setNow(Date.now());
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [active]);

  const dates = now === null ? [] : bookingDates(now, timeZone, windowDays);
  const schedules = (technician ? [technician] : technicians).map(({ schedule }) => schedule);
  function slotsOn(date: (typeof dates)[number]) {
    return service && now !== null
      ? availableSlots({
          date,
          timeZone,
          schedules,
          durationMinutes: service.durationMinutes,
          intervalMinutes,
          now,
        })
      : [];
  }
  const chosenDate = dates.find((date) => date.toString() === dateChoice);
  const date = chosenDate ?? dates.find((day) => slotsOn(day).length > 0) ?? dates[0];
  const slots = date ? slotsOn(date) : [];
  const selectedSlot = slots.find(({ start }) => start === startChoice);
  const displayDate = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone });
  const displayTime = new Intl.DateTimeFormat(language, { timeStyle: "short", timeZone });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
      <div className="grid min-w-0 gap-8">
        <fieldset className="min-w-0">
          <legend className="mb-3 font-display text-2xl text-heading sm:text-3xl">
            {text.service}
          </legend>
          <div className="grid gap-3">
            {bookingServices.map((option) => (
              <label className={optionClass} key={option.id}>
                <input
                  className="mt-1 size-4 shrink-0 accent-accent"
                  type="radio"
                  name="service"
                  checked={serviceId === option.id}
                  onChange={() => {
                    setNow(Date.now());
                    setServiceId(option.id);
                    if (!technician?.services.includes(option.id)) setTechnicianId("");
                    setStartChoice(null);
                  }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{option.name[language]}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {option.description[language]}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-accent">
                  {option.durationMinutes} {text.minutes}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {service && (
          <fieldset className="min-w-0">
            <legend className="mb-3 font-display text-2xl text-heading sm:text-3xl">
              {text.technician}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { id: "", label: text.any },
                ...technicians.map(({ id, name }) => ({ id, label: name[language] })),
              ].map((option) => (
                <label className={optionClass} key={option.id}>
                  <input
                    className="mt-1 size-4 shrink-0 accent-accent"
                    type="radio"
                    name="technician"
                    checked={technicianId === option.id}
                    onChange={() => {
                      setNow(Date.now());
                      setTechnicianId(option.id);
                      setStartChoice(null);
                    }}
                  />
                  <span className="font-semibold">{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {date && (
          <BookingTimes
            language={language}
            timeZone={timeZone}
            dates={dates}
            date={date.toString()}
            slots={slots}
            selectedStart={selectedSlot?.start ?? null}
            onDateChange={(choice) => {
              setNow(Date.now());
              setDateChoice(choice);
              setStartChoice(null);
            }}
            onTimeChange={(start, selectionTime) => {
              setNow(selectionTime);
              setDateChoice(date.toString());
              setStartChoice(start);
            }}
          />
        )}
      </div>
      <section
        className="rounded-2xl border border-rule bg-paper p-5 sm:p-7"
        aria-labelledby="booking-summary-heading"
      >
        <h2 className="booking-summary-heading mb-4" id="booking-summary-heading">
          {text.summary}
        </h2>
        <div aria-live="polite" aria-atomic="true">
          {service ? (
            <dl className="grid gap-3 text-base">
              <div className="border-t border-rule pt-3">
                <dt className="text-sm text-muted">{text.serviceLabel}</dt>
                <dd className="font-semibold">{service.name[language]}</dd>
              </div>
              <div className="border-t border-rule pt-3">
                <dt className="text-sm text-muted">{text.technicianLabel}</dt>
                <dd className="font-semibold">{technician?.name[language] ?? text.any}</dd>
              </div>
              <div className="border-t border-rule pt-3">
                <dt className="text-sm text-muted">{text.duration}</dt>
                <dd className="font-semibold">
                  {service.durationMinutes} {text.minutes}
                </dd>
              </div>
              {selectedSlot && (
                <div className="border-t border-rule pt-3">
                  <dt className="text-sm text-muted">{text.appointmentTime}</dt>
                  <dd className="font-semibold">
                    <time dateTime={new Date(selectedSlot.start).toISOString()}>
                      {displayDate.format(selectedSlot.start)}
                    </time>
                    <span className="block">
                      {displayTime.formatRange(selectedSlot.start, selectedSlot.end)}
                    </span>
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-muted">{text.empty}</p>
          )}
        </div>
      </section>
    </div>
  );
}
