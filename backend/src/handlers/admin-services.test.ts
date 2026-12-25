import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAdminServicesHandler } from "./admin-services.ts";
import type { Authentication } from "../services/authentication.ts";
import type { CatalogRepository } from "../services/catalog.ts";

const id = "bfef83f8-1931-4c7e-bb89-1a70c8f6a7aa";
const input = {
  nameEn: "Test service",
  nameVi: "Dịch vụ thử",
  descriptionEn: "",
  descriptionVi: "",
  durationMinutes: 45,
  amount: "120000",
  currency: "VND",
  active: true,
};
const service = { ...input, id, version: 1 };
const repository = {
  list: vi.fn<CatalogRepository["list"]>().mockResolvedValue([service]),
  create: vi.fn<CatalogRepository["create"]>().mockResolvedValue(service),
  update: vi.fn<CatalogRepository["update"]>().mockResolvedValue({ ...service, version: 2 }),
};

function request(method: string, identity: Authentication, data?: unknown, serviceId?: string) {
  const handler = createAdminServicesHandler(async () => identity, repository);
  return handler({
    headers: {},
    requestContext: { http: { method } },
    pathParameters: serviceId ? { id: serviceId } : undefined,
    body: data === undefined ? undefined : JSON.stringify(data),
  });
}

const admin = { subject: "admin-subject", role: "admin" } as const;
const employee = { subject: "employee-subject", role: "employee" } as const;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("staff service catalog", () => {
  it("denies anonymous and customer access before querying the catalog", async () => {
    expect((await request("GET", { status: 401 })).statusCode).toBe(401);
    expect((await request("GET", { subject: "customer", role: "customer" })).statusCode).toBe(403);
    expect(repository.list).not.toHaveBeenCalled();
  });

  it("permits employees to read and blocks writes", async () => {
    const read = await request("GET", employee);
    expect(read.statusCode).toBe(200);
    expect(read.body).toBe(JSON.stringify({ role: "employee", services: [service] }));
    expect((await request("POST", employee, input)).statusCode).toBe(403);
    expect((await request("PUT", employee, { ...input, version: 1 }, id)).statusCode).toBe(403);
    expect(repository.create).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("creates and updates a service as an administrator", async () => {
    expect((await request("POST", admin, input)).statusCode).toBe(201);
    expect(repository.create).toHaveBeenCalledWith(input);
    const updated = { ...input, active: false, amount: null, currency: null };
    expect((await request("PUT", admin, { ...updated, version: 1 }, id)).statusCode).toBe(200);
    expect(repository.update).toHaveBeenCalledWith(id, 1, updated);
  });

  it.each([
    { ...input, currency: null },
    { ...input, amount: "-1" },
    { ...input, durationMinutes: 0 },
    { ...input, role: "admin" },
    { ...input, nameEn: " " },
  ])("rejects invalid details (%j)", async (invalid) => {
    expect((await request("POST", admin, invalid)).statusCode).toBe(400);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("reports a stale update and hides database errors", async () => {
    repository.update.mockResolvedValueOnce(null);
    expect((await request("PUT", admin, { ...input, version: 1 }, id)).statusCode).toBe(409);
    repository.list.mockRejectedValueOnce(new Error("connection string with private details"));
    const result = await request("GET", admin);
    expect(result.statusCode).toBe(503);
    expect(result.body).toBe(JSON.stringify({ error: "Service catalog unavailable" }));
  });
});
