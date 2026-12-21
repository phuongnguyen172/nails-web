import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "../app/globals.css";

import type { ReactNode } from "react";
import type { Language } from "../data/languages";

export function SiteDocument({ children, language }: { children: ReactNode; language: Language }) {
  return (
    <html lang={language}>
      <body>{children}</body>
    </html>
  );
}
