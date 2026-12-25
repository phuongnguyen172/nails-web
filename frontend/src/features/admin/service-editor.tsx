"use client";

import type { FormEvent } from "react";
import type { Language } from "../../data/languages";
import type { CatalogInput, CatalogService } from "./catalog";
import { adminCopy } from "./copy";

const fieldClass = "min-h-12 w-full rounded-lg border border-rule bg-white px-3 text-ink";

export function ServiceEditor({
  language,
  service,
  saving,
  blocked,
  onSave,
  onCancel,
}: {
  language: Language;
  service: CatalogService | null;
  saving: boolean;
  blocked: boolean;
  onSave: (input: CatalogInput) => void;
  onCancel: () => void;
}) {
  const text = adminCopy[language];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || blocked) return;
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    onSave({
      nameEn: value("nameEn"),
      nameVi: value("nameVi"),
      descriptionEn: value("descriptionEn"),
      descriptionVi: value("descriptionVi"),
      durationMinutes: Number(value("duration")),
      amount: value("amount") || null,
      currency: value("currency").toUpperCase() || null,
      active: form.has("active"),
    });
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-rule bg-paper p-5">
      <fieldset className="min-w-0" disabled={saving}>
        <legend className="mb-4 font-display text-2xl text-heading">
          {service ? text.editService : text.add}
        </legend>
        <div className="grid gap-4">
          {(["nameEn", "nameVi", "descriptionEn", "descriptionVi"] as const).map((field) => (
            <label key={field} className="grid gap-1 font-medium">
              {text[field]}
              {field.startsWith("description") ? (
                <textarea
                  name={field}
                  className={`${fieldClass} py-2`}
                  rows={2}
                  maxLength={500}
                  defaultValue={service?.[field]}
                />
              ) : (
                <input
                  name={field}
                  className={fieldClass}
                  required
                  maxLength={100}
                  defaultValue={service?.[field]}
                />
              )}
            </label>
          ))}
          <label className="grid gap-1 font-medium">
            {text.duration}
            <input
              name="duration"
              type="number"
              className={fieldClass}
              required
              min={1}
              max={1440}
              step={1}
              defaultValue={service?.durationMinutes}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 font-medium">
              {text.amount}
              <input
                name="amount"
                inputMode="decimal"
                className={fieldClass}
                pattern={"[0-9]{1,10}(\\.[0-9]{1,4})?"}
                aria-describedby="price-help"
                defaultValue={service?.amount ?? ""}
              />
            </label>
            <label className="grid gap-1 font-medium">
              {text.currency}
              <input
                name="currency"
                className={fieldClass}
                pattern="[A-Za-z]{3}"
                maxLength={3}
                aria-describedby="price-help"
                defaultValue={service?.currency ?? ""}
              />
            </label>
          </div>
          <p className="text-sm text-muted" id="price-help">
            {text.priceHelp}
          </p>
          <label className="flex min-h-11 items-center gap-3 font-medium">
            <input
              className="size-4 accent-accent"
              type="checkbox"
              name="active"
              defaultChecked={service?.active ?? true}
            />
            {text.active}
          </label>
          <div className="flex flex-wrap gap-4">
            <button type="submit" className="button disabled:opacity-60" disabled={blocked}>
              {saving ? text.saving : text.save}
            </button>
            <button type="button" className="text-link" onClick={onCancel}>
              {text.cancel}
            </button>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
