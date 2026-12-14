-- Review before running. This rollback only removes newly created foundation tables.
-- It does not remove legacy users, murid, or transactions.

DROP TABLE IF EXISTS "agreement_acceptances";
DROP TABLE IF EXISTS "agreements";
DROP TABLE IF EXISTS "program_variants";
DROP TABLE IF EXISTS "honor_cycle_sessions";
DROP TABLE IF EXISTS "honor_cycles";
DROP TABLE IF EXISTS "sesi_kelas";
DROP TABLE IF EXISTS "kelas_memberships";
DROP TABLE IF EXISTS "kelas";
DROP TABLE IF EXISTS "wali_murid";
DROP TABLE IF EXISTS "wali";
DROP TYPE IF EXISTS "KelasCategory";
