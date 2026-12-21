import type { ReactNode } from "react";
import { SiteDocument } from "../../components/site-document";
import { siteMetadata } from "../../lib/site-metadata";

export const metadata = siteMetadata("vi");

export default function VietnameseLayout({ children }: { children: ReactNode }) {
  return <SiteDocument language="vi">{children}</SiteDocument>;
}
