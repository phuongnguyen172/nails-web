export type CatalogInput = {
  nameEn: string;
  nameVi: string;
  descriptionEn: string;
  descriptionVi: string;
  durationMinutes: number;
  amount: string | null;
  currency: string | null;
  active: boolean;
};

export type CatalogService = CatalogInput & { id: string; version: number };

export function isCatalogService(value: unknown): value is CatalogService {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    typeof value.id === "string" &&
    "version" in value &&
    typeof value.version === "number" &&
    "nameEn" in value &&
    typeof value.nameEn === "string" &&
    "nameVi" in value &&
    typeof value.nameVi === "string" &&
    "descriptionEn" in value &&
    typeof value.descriptionEn === "string" &&
    "descriptionVi" in value &&
    typeof value.descriptionVi === "string" &&
    "durationMinutes" in value &&
    typeof value.durationMinutes === "number" &&
    "amount" in value &&
    (value.amount === null || typeof value.amount === "string") &&
    "currency" in value &&
    (value.currency === null || typeof value.currency === "string") &&
    "active" in value &&
    typeof value.active === "boolean"
  );
}
