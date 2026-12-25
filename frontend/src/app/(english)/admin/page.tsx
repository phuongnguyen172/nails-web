import type { Metadata } from "next";
import { AdminPage } from "../../../features/admin/admin-page";
import { adminCopy } from "../../../features/admin/copy";

export const metadata: Metadata = {
  title: adminCopy.en.title,
  robots: { index: false, follow: false },
  alternates: null,
};

export default function Page() {
  return <AdminPage language="en" />;
}
