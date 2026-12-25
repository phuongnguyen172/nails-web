"use client";

import { useEffect, useRef, useState } from "react";
import type { User } from "oidc-client-ts";
import { authPaths, type Language } from "../../data/languages";
import { createAuthClient } from "../auth/cognito";
import { isCatalogService, type CatalogInput, type CatalogService } from "./catalog";
import { adminCopy } from "./copy";
import { ServiceEditor } from "./service-editor";

type Status = "loading" | "unavailable" | "signedOut" | "forbidden" | "error";
type DashboardState =
  { status: Status } | { status: "ready"; role: "admin" | "employee"; services: CatalogService[] };

function accessError(status: number): Status {
  if (status === 401) return "signedOut";
  if (status === 403) return "forbidden";
  return "error";
}

export function AdminPage({ language }: { language: Language }) {
  const text = adminCopy[language];
  const [dashboard, setDashboard] = useState<DashboardState>({ status: "loading" });
  const [editing, setEditing] = useState<CatalogService | "new" | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<"saved" | "invalid" | "conflict" | "saveError" | null>(null);
  const clientRef = useRef<ReturnType<typeof createAuthClient>>(null);
  const userRef = useRef<Promise<User | null> | null>(null);
  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let unsubscribe: (() => void) | undefined;

    async function load(): Promise<DashboardState> {
      const client = (clientRef.current ??= createAuthClient(language));
      if (!client) return { status: "unavailable" };
      const user = await (userRef.current ??= client.loadUser());
      if (!user || user.expired) return { status: "signedOut" };
      if (signal.aborted) return { status: "loading" };
      unsubscribe = client.manager.events.addAccessTokenExpired(() => {
        setEditing(null);
        setDashboard({ status: "signedOut" });
      });

      const response = await client.request(user, "/admin/services", { signal });
      if (!response.ok) return { status: accessError(response.status) };
      const data: unknown = await response.json();
      if (user.expired) return { status: "signedOut" };
      if (
        typeof data === "object" &&
        data !== null &&
        "role" in data &&
        (data.role === "admin" || data.role === "employee") &&
        "services" in data &&
        Array.isArray(data.services) &&
        data.services.every(isCatalogService)
      ) {
        return { status: "ready", role: data.role, services: data.services };
      }
      return { status: "error" };
    }

    void load().then(
      (state) => {
        if (!signal.aborted) setDashboard(state);
      },
      () => {
        if (!signal.aborted) setDashboard({ status: "error" });
      },
    );
    return () => {
      controller.abort();
      unsubscribe?.();
    };
  }, [language]);

  function edit(service: CatalogService | "new" | null) {
    setNotice(null);
    setEditing(service);
  }

  async function save(input: CatalogInput) {
    if (dashboard.status !== "ready" || dashboard.role !== "admin" || !editing || savingRef.current)
      return;
    if ((input.amount === null) !== (input.currency === null)) {
      setNotice("invalid");
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setNotice(null);
    try {
      const client = clientRef.current;
      const user = await userRef.current;
      if (!client || !user || user.expired) {
        setEditing(null);
        setDashboard({ status: "signedOut" });
        return;
      }
      const existing = editing === "new" ? null : editing;
      const response = await client.request(
        user,
        existing ? `/admin/services/${encodeURIComponent(existing.id)}` : "/admin/services",
        {
          method: existing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(existing ? { ...input, version: existing.version } : input),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setEditing(null);
        setDashboard({ status: accessError(response.status) });
        return;
      }
      if (!response.ok) {
        setNotice(
          response.status === 400 ? "invalid" : response.status === 409 ? "conflict" : "saveError",
        );
        return;
      }
      const data: unknown = await response.json();
      if (
        typeof data !== "object" ||
        data === null ||
        !("service" in data) ||
        !isCatalogService(data.service)
      ) {
        setNotice("saveError");
        return;
      }
      const { service } = data;
      setDashboard((current) =>
        current.status === "ready"
          ? {
              ...current,
              services: [...current.services.filter(({ id }) => id !== service.id), service],
            }
          : current,
      );
      setEditing(null);
      setNotice("saved");
    } catch {
      setNotice("saveError");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const blocked = notice === "conflict" || notice === "saveError";
  const reload = () => window.location.reload();
  return (
    <main className="shell section max-w-6xl" id="main-content">
      <a className="text-link mb-5" href={authPaths[language]}>
        {text.account}
      </a>
      <h1 className="admin-title mb-8">{text.title}</h1>
      {dashboard.status !== "ready" ? (
        <div className="rounded-xl border border-rule bg-paper p-5">
          <p role="status">{text[dashboard.status]}</p>
          {dashboard.status === "error" && (
            <button className="text-link" type="button" onClick={reload}>
              {text.retry}
            </button>
          )}
        </div>
      ) : (
        <section aria-labelledby="catalog-heading">
          <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="admin-section-heading" id="catalog-heading">
                {text.services}
              </h2>
              {dashboard.role === "employee" && <p className="mt-2 text-muted">{text.readOnly}</p>}
            </div>
            {dashboard.role === "admin" && !editing && (
              <button className="button" type="button" onClick={() => edit("new")}>
                {text.add}
              </button>
            )}
          </header>
          {notice && (
            <div className="mb-4 rounded-xl border border-rule bg-paper px-4 py-3">
              <p role="status">{text[notice]}</p>
              {blocked && (
                <button className="text-link" type="button" onClick={reload}>
                  {text.retry}
                </button>
              )}
            </div>
          )}
          <div className={editing ? "grid items-start gap-5 lg:grid-cols-2" : undefined}>
            <div className="rounded-2xl border border-rule">
              {dashboard.services.length === 0 ? (
                <p className="p-5 text-muted">{text.empty}</p>
              ) : (
                <ul className="divide-y divide-rule" role="list">
                  {[...dashboard.services]
                    .sort((left, right) => {
                      const key = language === "en" ? "nameEn" : "nameVi";
                      return left[key].localeCompare(right[key], language);
                    })
                    .map((service) => {
                      const name = language === "en" ? service.nameEn : service.nameVi;
                      const description =
                        language === "en" ? service.descriptionEn : service.descriptionVi;
                      return (
                        <li
                          key={service.id}
                          className="flex flex-wrap items-start justify-between gap-3 p-5"
                        >
                          <div className="min-w-0">
                            <h3 className="wrap-anywhere">{name}</h3>
                            {description && (
                              <p className="mt-1 wrap-anywhere text-muted">{description}</p>
                            )}
                            <p className="mt-2 text-sm font-semibold text-muted">
                              {service.durationMinutes} {text.minutes} ·{" "}
                              {service.amount === null
                                ? text.pendingPrice
                                : `${service.currency} ${service.amount}`}{" "}
                              · {service.active ? text.active : text.inactive}
                            </p>
                          </div>
                          {dashboard.role === "admin" && (
                            <button
                              className="text-link"
                              type="button"
                              disabled={editing !== null}
                              onClick={() => edit(service)}
                              aria-label={`${text.edit} ${name}`}
                            >
                              {text.edit}
                            </button>
                          )}
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>
            {editing && (
              <ServiceEditor
                key={editing === "new" ? "new" : editing.id}
                language={language}
                service={editing === "new" ? null : editing}
                saving={saving}
                blocked={blocked}
                onSave={(input) => void save(input)}
                onCancel={() => edit(null)}
              />
            )}
          </div>
        </section>
      )}
    </main>
  );
}
