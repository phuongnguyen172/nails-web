import type { ReactNode } from "react";
import { SiteDocument } from "../../components/site-document";
import { siteMetadata } from "../../lib/site-metadata";

export const metadata = siteMetadata("en");

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument language="en">{children}</SiteDocument>;
}
