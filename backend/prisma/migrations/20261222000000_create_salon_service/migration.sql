CREATE SCHEMA IF NOT EXISTS "public";

CREATE TABLE "SalonService" (
    "id" UUID NOT NULL,
    "nameEn" VARCHAR(100) NOT NULL,
    "nameVi" VARCHAR(100) NOT NULL,
    "descriptionEn" VARCHAR(500) NOT NULL,
    "descriptionVi" VARCHAR(500) NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "amount" DECIMAL(14,4),
    "currency" VARCHAR(3),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "SalonService_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SalonService_duration_check" CHECK ("durationMinutes" BETWEEN 1 AND 1440),
    CONSTRAINT "SalonService_price_check" CHECK (
        ("amount" IS NULL AND "currency" IS NULL)
        OR ("amount" IS NOT NULL AND "amount" >= 0 AND "currency" IS NOT NULL AND "currency" ~ '^[A-Z]{3}$')
    ),
    CONSTRAINT "SalonService_version_check" CHECK ("version" >= 1)
);
