import type { Metadata } from "next";
import { AuthPage } from "../../../features/auth/auth-page";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <AuthPage language="en" />;
}
