import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient, type SalonService } from "../generated/prisma/client.ts";
import type { CatalogRepository } from "../services/catalog.ts";

let client: PrismaClient | undefined;

function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");
  client ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 }),
  });
  return client;
}

function serialize(service: SalonService) {
  return { ...service, amount: service.amount?.toString() ?? null };
}

export const catalogRepository: CatalogRepository = {
  async list() {
    const services = await database().salonService.findMany({
      orderBy: [{ nameEn: "asc" }, { id: "asc" }],
    });
    return services.map(serialize);
  },
  async create(input) {
    return serialize(await database().salonService.create({ data: input }));
  },
  async update(id, version, input) {
    try {
      return serialize(
        await database().salonService.update({
          where: { id, version },
          data: { ...input, version: { increment: 1 } },
        }),
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")
        return null;
      throw error;
    }
  },
};
