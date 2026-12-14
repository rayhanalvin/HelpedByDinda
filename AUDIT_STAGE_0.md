# Tahap 0 - Audit Baseline

## Status awal

- Branch kerja: `revision/master-prompt-audit`
- Branch sumber: `main`
- Status git baseline sebelum implementasi: bersih
- Ini adalah fase audit/fondasi. Belum ada migrasi database, cleanup data, atau pengiriman nyata.

## Hasil checkpoint

- `npm run lint` lulus dengan placeholder `DATABASE_URL` non-produksi.
- `npm run build` lulus dengan placeholder `DATABASE_URL` non-produksi.
- `npm test` lulus: 2 unit test tarif per murid per sesi.
- Script `build` dan `test` ditambahkan ke package.json.
- Fallback 75.000 pada route create pengajar dan UI form pengajar telah dihapus dari jalur baru.
- Tarif 0/negatif dibuang oleh normalizer tarif dan UI tidak menampilkan 0 sebagai tarif valid.

## Temuan infrastruktur

- Repo Next.js 15 dengan Prisma 7/PostgreSQL.
- Tidak ada file `.env*` yang tersimpan di workspace pada saat audit.
- Prisma membutuhkan `DATABASE_URL` untuk konfigurasi, validasi, build, dan migration.
- package.json sebelumnya tidak memiliki script `build`, walaupun memiliki `vercel-build`.
- Belum ditemukan automated test (`*.test.*` atau `*.spec.*`) di workspace.
- Terdapat 84 route API dan 55 halaman route pada inventaris awal.

## Modul yang sudah memiliki permukaan implementasi

- Admin dan portal murid/pengajar: dashboard, jadwal, absensi, murid, pengajar, materi, quiz, ujian, rapot, pembayaran, invoice, fee, finance, pengaturan, pengingat, berita, dan konten.
- Database sudah mempunyai model untuk kelas, keanggotaan, sesi kelas, siklus honor, invoice, payment, fee, finance, quiz, materi, program, varian, persetujuan, wali, serta rapot.
- Terdapat model `SesiKelas` dan `HonorCycle` sebagai fondasi siklus honor 8 sesi.

## Risiko dan gap yang perlu diselesaikan

- Tidak ada template invoice/payslip resmi tersedia di workspace pada saat audit; struktur PDF perlu dipisahkan tanpa mengarang desain. Ini masih menjadi blocker persetujuan dokumen resmi.
- Database staging dan `DATABASE_URL` nyata belum tersedia di sesi kerja, sehingga migrasi, backup/restore, dan pengujian lintas data belum dapat dijalankan.
- Kontrak tarif lama masih bercampur dengan `nominalPerJam` dan `ratePerSession`. Migrasi/normalisasi UI harus memastikan tarif per murid per sesi.
- Belum ada bukti automated end-to-end, backup/restore, atau rekonsiliasi historis.
- Integrasi email/Resend/WhatsApp dan cron harus diverifikasi dengan penyedia nyata; konfigurasi tidak boleh dianggap aktif hanya dari keberadaan env atau tombol UI.
- Belum ada bukti template PDF nyata dan snapshot template dalam data.
- Access control dan ownership perlu diaudit ulang pada setiap API terutama materi, invoice, rapot, pembayaran, fee, dan pesan.

## Pengaturan yang belum boleh dibodohkan

- `DATABASE_URL` dan kredensial database produksi/staging.
- Rekening resmi dan identitas penerima.
- Template invoice/payslip resmi beserta logo dan tata letak asli.
- Kebijakan jatuh tempo H-n, toleransi presensi, refund/overpay, dan rentang akrual laporan.
- Kredensial Resend/domain pengirim/SMTP, Vercel cron, dan storage.

## Strategi keamanan dan rollback

- Semua perubahan dilakukan pada branch revisi.
- Tidak ada reset database atau cleanup massal pada tahap ini.
- Migrasi berikutnya dibuat bertahap dan harus memiliki rollback bila berpotensi mengubah data.
- Pengujian uang, invoice massal, dan email nyata ditunda sampai environment sandbox dan persetujuan admin tersedia.
