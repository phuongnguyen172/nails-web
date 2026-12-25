"use client";

import { useEffect, useRef, useState } from "react";
import type { User } from "oidc-client-ts";
import { adminPaths, languagePaths, type Language } from "../../data/languages";
import { createAuthClient, type SessionRole } from "./cognito";

const copy = {
  en: {
    title: "Your account",
    home: "Back to home",
    loading: "Checking your session…",
    unavailable: "Online accounts are being prepared. Please check back soon.",
    signedOut: "Sign in or create an account to get started.",
    verified: "You are signed in.",
    unverified: "We could not verify your session with the salon. Please try again.",
    expired: "Your session has expired. Please sign in again.",
    error: "We could not complete your sign-in. Please try again.",
    signIn: "Sign in or register",
    signOut: "Sign out",
    retry: "Try again",
    dashboard: "Staff dashboard",
  },
  vi: {
    title: "Tài khoản của bạn",
    home: "Về trang chủ",
    loading: "Đang kiểm tra phiên đăng nhập…",
    unavailable: "Tính năng tài khoản đang được chuẩn bị. Vui lòng quay lại sau.",
    signedOut: "Đăng nhập hoặc tạo tài khoản để bắt đầu. Trang đăng nhập hiển thị bằng tiếng Anh.",
    verified: "Bạn đã đăng nhập.",
    unverified: "Không thể xác minh phiên đăng nhập với tiệm. Vui lòng thử lại.",
    expired: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    error: "Không thể hoàn tất đăng nhập. Vui lòng thử lại.",
    signIn: "Đăng nhập hoặc đăng ký",
    signOut: "Đăng xuất",
    retry: "Thử lại",
    dashboard: "Quản lý tiệm",
  },
} as const;

type AuthStatus =
  "loading" | "unavailable" | "signedOut" | "verified" | "unverified" | "expired" | "error";

export function AuthPage({ language }: { language: Language }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<SessionRole | null>(null);
  const clientRef = useRef<ReturnType<typeof createAuthClient>>(null);
  const initialSession = useRef<Promise<User | null> | null>(null);
  const text = copy[language];

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function checkSession() {
      try {
        const client = (clientRef.current ??= createAuthClient(language));
        if (!client) {
          if (active) setStatus("unavailable");
          return;
        }

        const user = await (initialSession.current ??= client.loadUser());
        if (!active) return;
        if (!user) {
          setStatus("signedOut");
          return;
        }
        if (user.expired) {
          setStatus("expired");
          return;
        }

        unsubscribe = client.manager.events.addAccessTokenExpired(() => {
          if (active) setStatus("expired");
        });
        let verifiedRole: SessionRole | null = null;
        try {
          verifiedRole = await client.sessionRole(user);
        } catch {
          // A network failure leaves the account unverified.
        }
        if (active) {
          setRole(verifiedRole);
          setStatus(user.expired ? "expired" : verifiedRole ? "verified" : "unverified");
        }
      } catch {
        if (active) setStatus("error");
      }
    }

    void checkSession();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [language]);

  async function redirect(action: "signIn" | "signOut") {
    setBusy(true);
    try {
      const client = clientRef.current;
      if (!client) {
        window.location.reload();
        return;
      }
      await client[action]();
    } catch {
      setStatus("error");
      setBusy(false);
    }
  }

  return (
    <main className="shell section" id="main-content">
      <a className="text-link mb-8" href={languagePaths[language]}>
        <span aria-hidden="true">←</span> {text.home}
      </a>
      <h1 className="mb-6">{text.title}</h1>
      <div className="max-w-lg rounded-2xl border border-rule bg-paper p-6 sm:p-8">
        <p role="status" className="mb-5 text-muted">
          {text[status]}
        </p>
        <div className="flex flex-wrap gap-3">
          {status === "verified" && (role === "admin" || role === "employee") && (
            <a className="button" href={adminPaths[language]}>
              {text.dashboard}
            </a>
          )}
          {(status === "signedOut" || status === "error" || status === "expired") && (
            <button
              className="button"
              type="button"
              disabled={busy}
              onClick={() => void redirect("signIn")}
            >
              {text.signIn}
            </button>
          )}
          {(status === "verified" || status === "unverified" || status === "expired") && (
            <button
              className="button"
              type="button"
              disabled={busy}
              onClick={() => void redirect("signOut")}
            >
              {text.signOut}
            </button>
          )}
          {status === "unverified" && (
            <button className="text-link" type="button" onClick={() => window.location.reload()}>
              {text.retry}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
