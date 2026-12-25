import { z } from "zod";

const supportedCurrencies = new Set(Intl.supportedValuesOf("currency"));
const catalogFields = z.strictObject({
  nameEn: z.string().trim().min(1).max(100),
  nameVi: z.string().trim().min(1).max(100),
  descriptionEn: z.string().trim().max(500),
  descriptionVi: z.string().trim().max(500),
  durationMinutes: z.int().min(1).max(1440),
  amount: z
    .string()
    .regex(/^\d{1,10}(\.\d{1,4})?$/)
    .nullable(),
  currency: z
    .string()
    .refine((value) => supportedCurrencies.has(value))
    .nullable(),
  active: z.boolean(),
});

function validPrice({ amount, currency }: z.infer<typeof catalogFields>) {
  return (amount === null) === (currency === null);
}

export const catalogInput = catalogFields.refine(validPrice);
export const catalogUpdate = catalogFields
  .extend({ version: z.int().min(1).max(2_147_483_646) })
  .refine(validPrice);

export type CatalogInput = z.infer<typeof catalogInput>;
export type CatalogService = CatalogInput & { id: string; version: number };
export type CatalogRepository = {
  list: () => Promise<CatalogService[]>;
  create: (input: CatalogInput) => Promise<CatalogService>;
  update: (id: string, version: number, input: CatalogInput) => Promise<CatalogService | null>;
};
