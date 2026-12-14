-- Additive foundation migration for guardian access and class/honor data integrity.
-- This migration does not delete or rewrite existing records.

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatarUrl" TEXT;
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'WALI';

DO $$ BEGIN
  CREATE TYPE "KelasCategory" AS ENUM ('PRIVATE', 'SEMI_PRIVATE', 'GROUP');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "wali" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL UNIQUE,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "wali_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "wali_murid" (
  "id" TEXT PRIMARY KEY,
  "waliId" TEXT NOT NULL,
  "muridId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "approvedBy" TEXT,
  "approvedAt" TIMESTAMP(3),
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3),
  CONSTRAINT "wali_murid_waliId_fkey" FOREIGN KEY ("waliId") REFERENCES "wali"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wali_murid_muridId_fkey" FOREIGN KEY ("muridId") REFERENCES "murid"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wali_murid_waliId_muridId_key" UNIQUE ("waliId", "muridId")
);

CREATE INDEX IF NOT EXISTS "wali_murid_muridId_status_idx" ON "wali_murid"("muridId", "status");

CREATE TABLE IF NOT EXISTS "kelas" (
  "id" TEXT PRIMARY KEY,
  "code" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "programId" TEXT,
  "subject" TEXT NOT NULL,
  "grade" TEXT,
  "category" "KelasCategory" NOT NULL DEFAULT 'PRIVATE',
  "capacity" INTEGER NOT NULL DEFAULT 1,
  "mode" "JadwalMode" NOT NULL DEFAULT 'OFFLINE',
  "location" TEXT,
  "tutorId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX IF NOT EXISTS "kelas_programId_status_idx" ON "kelas"("programId", "status");

CREATE TABLE IF NOT EXISTS "kelas_memberships" (
  "id" TEXT PRIMARY KEY,
  "kelasId" TEXT NOT NULL,
  "muridId" TEXT NOT NULL,
  "variantId" TEXT,
  "agreedPrice" INTEGER,
  "activeFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "activeTo" TIMESTAMP(3),
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "kelas_memberships_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "kelas_memberships_muridId_fkey" FOREIGN KEY ("muridId") REFERENCES "murid"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "kelas_memberships_kelasId_muridId_activeFrom_key" UNIQUE ("kelasId", "muridId", "activeFrom")
);
CREATE INDEX IF NOT EXISTS "kelas_memberships_muridId_status_idx" ON "kelas_memberships"("muridId", "status");

CREATE TABLE IF NOT EXISTS "sesi_kelas" (
  "id" TEXT PRIMARY KEY,
  "kelasId" TEXT NOT NULL,
  "tutorId" TEXT NOT NULL,
  "scheduledAt" TIMESTAMP(3) NOT NULL,
  "startTime" TEXT NOT NULL,
  "endTime" TEXT NOT NULL,
  "mode" "JadwalMode" NOT NULL DEFAULT 'OFFLINE',
  "location" TEXT,
  "status" TEXT NOT NULL DEFAULT 'TERJADWAL',
  "memberCountSnapshot" INTEGER,
  "completedAt" TIMESTAMP(3),
  "cancelledAt" TIMESTAMP(3),
  "rescheduledFromId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "sesi_kelas_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "sesi_kelas_kelasId_scheduledAt_idx" ON "sesi_kelas"("kelasId", "scheduledAt");
CREATE INDEX IF NOT EXISTS "sesi_kelas_tutorId_scheduledAt_idx" ON "sesi_kelas"("tutorId", "scheduledAt");

CREATE TABLE IF NOT EXISTS "honor_cycles" (
  "id" TEXT PRIMARY KEY,
  "kelasId" TEXT NOT NULL,
  "cycleNumber" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PROGRESS',
  "approvedAt" TIMESTAMP(3),
  "approvedBy" TEXT,
  "paidAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "honor_cycles_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "honor_cycles_kelasId_cycleNumber_key" UNIQUE ("kelasId", "cycleNumber")
);
CREATE INDEX IF NOT EXISTS "honor_cycles_status_idx" ON "honor_cycles"("status");

CREATE TABLE IF NOT EXISTS "honor_cycle_sessions" (
  "id" TEXT PRIMARY KEY,
  "cycleId" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL UNIQUE,
  "memberCount" INTEGER NOT NULL,
  "tutorRate" INTEGER NOT NULL,
  "calculatedFee" INTEGER NOT NULL,
  "snapshotJson" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "honor_cycle_sessions_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "honor_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "honor_cycle_sessions_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "sesi_kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "honor_cycle_sessions_cycleId_idx" ON "honor_cycle_sessions"("cycleId");

CREATE TABLE IF NOT EXISTS "program_variants" (
  "id" TEXT PRIMARY KEY,
  "programId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "classCategory" "KelasCategory",
  "mode" "JadwalMode" NOT NULL,
  "unitPrice" INTEGER NOT NULL,
  "billingUnit" TEXT NOT NULL,
  "sessionsPerPeriod" INTEGER,
  "durationMinutes" INTEGER,
  "facilities" JSONB,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX IF NOT EXISTS "program_variants_programId_status_idx" ON "program_variants"("programId", "status");

CREATE TABLE IF NOT EXISTS "agreements" (
  "id" TEXT PRIMARY KEY,
  "scope" TEXT NOT NULL,
  "scopeId" TEXT,
  "version" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "validFrom" TIMESTAMP(3) NOT NULL,
  "validTo" TIMESTAMP(3),
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "agreements_scope_scopeId_version_key" UNIQUE ("scope", "scopeId", "version")
);

CREATE TABLE IF NOT EXISTS "agreement_acceptances" (
  "id" TEXT PRIMARY KEY,
  "agreementId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "muridId" TEXT,
  "guardianName" TEXT,
  "acceptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ipAddress" TEXT,
  CONSTRAINT "agreement_acceptances_agreementId_fkey" FOREIGN KEY ("agreementId") REFERENCES "agreements"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "agreement_acceptances_agreementId_userId_muridId_key" UNIQUE ("agreementId", "userId", "muridId")
);
CREATE INDEX IF NOT EXISTS "agreement_acceptances_userId_idx" ON "agreement_acceptances"("userId");
