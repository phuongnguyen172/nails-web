import { salon, type ServiceId } from "../../data/salon";
import type { LocalizedText } from "../../data/languages";
import type { WeeklySchedule } from "./availability";

export const sampleBookingSettings = {
  timeZone: "Asia/Ho_Chi_Minh",
  windowDays: 14,
  intervalMinutes: 30,
};

const sampleDurations: Record<ServiceId, number> = {
  "classic-manicure": 30,
  "gel-manicure": 45,
  "classic-pedicure": 45,
  "nail-art": 60,
};

export const bookingServices = salon.services.map((service) => ({
  ...service,
  durationMinutes: sampleDurations[service.id],
}));

type SampleTechnician = {
  id: string;
  name: LocalizedText;
  services: readonly ServiceId[];
  schedule: WeeklySchedule;
};

const earlyShift = [
  { start: "09:00", end: "12:00" },
  { start: "13:00", end: "16:00" },
];
const lateShift = [
  { start: "10:30", end: "13:00" },
  { start: "14:00", end: "18:00" },
];

export const sampleTechnicians: readonly SampleTechnician[] = [
  {
    id: "sample-a",
    name: { en: "Sample technician A", vi: "Kỹ thuật viên mẫu A" },
    services: ["classic-manicure", "gel-manicure", "classic-pedicure"],
    schedule: { 1: earlyShift, 2: earlyShift, 3: earlyShift, 4: earlyShift, 6: earlyShift },
  },
  {
    id: "sample-b",
    name: { en: "Sample technician B", vi: "Kỹ thuật viên mẫu B" },
    services: ["classic-manicure", "gel-manicure", "nail-art"],
    schedule: { 2: lateShift, 3: lateShift, 4: lateShift, 5: lateShift, 6: lateShift },
  },
];
