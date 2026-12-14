# Laporan Audit dan Fondasi Revisi

## Status Tahap

- Tahap 0 - Audit dan persiapan: selesai untuk inventaris awal.
- Tahap 1 - Fondasi data dan identitas: sebagian selesai; migrasi sudah disusun tetapi belum dijalankan pada database nyata.
- Tahap 2-7: belum selesai dan memerlukan implementasi serta pengujian bertahap.

## Modul dan fitur yang berubah pada tahap ini

- Copy UI pembayaran aktif diarahkan dari Midtrans ke transfer bank dan bukti yang menunggu verifikasi admin.
- Parameter Rp/jam dan marker alfa pukul 23.55 tidak lagi ditampilkan sebagai aturan aktif. Presensi tetap menunggu validasi sesi.
- Role WALI ditambahkan pada sesi dan enum Prisma.
- Fondasi database ditambahkan untuk Wali, relasi Wali-Murid, kelas, keanggotaan kelas, sesi kelas, siklus honor, varian program, dan penerimaan ketentuan.
- Migration SQL dan rollback disiapkan sebagai perubahan additive dan tidak menghapus data lama.

## File dan migration yang berubah

- src/app/admin/pengaturan/page.tsx
- src/app/admin/dashboard/page.tsx
- src/app/admin/pengingat/page.tsx
- src/app/(public)/page.tsx
- src/app/(public)/program/page.tsx
- src/app/(auth)/layout.tsx
- src/app/layout.tsx
- src/app/murid/pembayaran/page.tsx
- src/app/api/admin/reminder/route.ts
- src/lib/portal-content.ts
- src/lib/dummy-data.ts
- src/lib/auth-session.ts
- src/lib/auth.ts
- src/components/shared/ProfileAvatarUploader.tsx
- prisma/schema.prisma
- prisma/migrations/20261214090000_add_integrated_access_foundation/migration.sql
- prisma/migrations/20261214090000_add_integrated_access_foundation/rollback.sql

## Sumber data dan kontrak sinkronisasi

- Akun dan identitas tetap berasal dari tabel users dan profil role.
- Kelas harus menggunakan class_id dan membership_id; jadwal tutor/mapel saja tidak boleh menjadi identitas grup.
- Honor di fondasi baru memakai snapshot anggota, tarif tutor, tutor aktual, dan per sesi; belum menggantikan tabel legacy sampai proses migrasi dan rekonsiliasi selesai.
- Pembayaran transfer bank baru boleh menambah kas setelah bukti disetujui.
- Tidak ada email massal, transfer uang nyata, atau migrasi database produksi yang dijalankan selama audit ini.

## Hasil validasi

- Prisma schema: valid.
- Prisma client: berhasil digenerate.
- npm lint: lulus.
- npm run vercel-build: lulus, compile, lint, type check, dan 107 halaman berhasil dibangun.
- DATABASE_URL nyata, staging database, dan koneksi restore: belum tersedia.
- Migration belum dijalankan pada database nyata.

## Bug, risiko, dan keterbatasan

- Struktur lengkap modul belum seluruhnya diimplementasikan.
- UI masih mengandung beberapa fallback dan data dummy pada area yang belum terhubung penuh ke database.
- Profil menggunakan cache browser sebagai fallback walaupun API profil menyimpan data server.
- Template invoice dan payslip resmi belum tersedia pada repositori lampiran. Format PDF tidak boleh direplikasi atau diclaim sebagai resmi.
- Integrasi Resend/Midtrans/cron tidak boleh dinyatakan aktif tanpa bukti environment dan provider.
- Belum ada WALI portal, aksi review, dashboard keuangan lengkap, PDF invoice/payslip/rapot, atau pengujian end-to-end nyata.

## Keputusan yang masih perlu admin

- Persetujuan template invoice resmi.
- Persetujuan template payslip resmi.
- Kebijakan toleransi presensi, koreksi, refund, cuti, dan penutupan siklus 8 sesi.
- Konfirmasi tarif tutor lama sebagai kompatibilitas atau penghapusan tafsir tarif per jam.
- Konfirmasi staging database, rekening resmi, kebijakan pajak/basis akuntansi, dan jam pengingat.

## Keamanan dan rollback

- Migration foundation bersifat additive.
- Rollback tersedia pada rollback.sql dan tidak menghapus data legacy.
- Sebelum eksekusi staging: backup database dan berkas, uji restore, jalankan migration, lalu jalankan rekonsiliasi read-only.
- Belum ada perubahan database produksi atau pengiriman massal.

## Status rilis

NOT READY untuk rilis atau pergantian dari spreadsheet. Diperlukan migrasi staging, rekonsiliasi, pengujian per peran, invoice/payslip resmi, backup restore, dan satu pengujian end-to-end lengkap.
