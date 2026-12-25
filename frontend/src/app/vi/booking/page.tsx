import type { Metadata } from "next";
import { bookingCopy } from "../../../features/booking/booking-copy";
import { BookingPage } from "../../../features/booking/booking-page";

export const metadata: Metadata = {
  title: bookingCopy.vi.title,
  robots: { index: false, follow: false },
  alternates: null,
};

export default function Page() {
  return <BookingPage language="vi" />;
}
