import { SiteHeader } from "../../components/site-header";
import type { Language } from "../../data/languages";
import { salon } from "../../data/salon";
import { bookingCopy } from "./booking-copy";
import { BookingPicker } from "./booking-picker";

export function BookingPage({ language }: { language: Language }) {
  const text = bookingCopy[language];
  return (
    <>
      <SiteHeader salonName={salon.name} language={language} booking />
      <main id="main-content" tabIndex={-1} className="shell section max-w-5xl">
        <h1 className="booking-title">{text.title}</h1>
        <p className="my-6 max-w-lg text-muted">{text.preview}</p>
        <BookingPicker language={language} />
      </main>
    </>
  );
}
