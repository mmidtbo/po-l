# Posyandu Sehat — Frontend

Frontend sistem informasi Posyandu (React + Vite + TypeScript + shadcn/ui) yang
terhubung ke backend NestJS pada `backend/posyandu`.

## Menjalankan

```bash
# 1. Jalankan backend (port 9999)
cd backend/posyandu
bun run start:dev

# 2. Jalankan frontend
bun install
bun run dev
```

Development server mem-proxy request `/v1/*` ke `http://localhost:9999`, sehingga
cookie sesi backend tetap same-origin. Atur target API lewat `VITE_URL` pada
`.env` bila diperlukan (default: `/v1/api`).

## Halaman

- **Dashboard** — ringkasan balita terdata, pemeriksaan bulan ini, kunjungan
  rumah, status gizi yang perlu ditindaklanjuti, tren pemeriksaan, dan riwayat
  terbaru.
- **Data Warga** — pencarian warga berdasarkan NIK dan formulir pendaftaran
  warga baru.
- **Pemeriksaan Balita** — daftar screening, pencarian/filter, input hasil
  pemeriksaan baru, dan hapus riwayat.
- **Laporan** — rekap periodik status gizi, tren pemeriksaan, metode kunjungan,
  dan tabel distribusi status gizi.
- **Akun Saya** — ubah nama, ganti password, dan hapus akun.

## Catatan integrasi

- Login memakai email pada kolom `username` backend dan menyimpan sesi melalui
  cookie `access_token`.
- Backend saat ini belum menyediakan endpoint daftar seluruh warga. Nama balita
  pada riwayat pemeriksaan diambil dari direktori lokal (`localStorage`) berisi
  warga yang pernah dicari atau didaftarkan melalui aplikasi ini.
- Endpoint screening balita mengembalikan array langsung, sedangkan endpoint
  lain mengembalikan `{ data, status_code }`. Normalisasi ditangani di
  `src/lib/types.ts` (`asArray`) dan `src/lib/api/axios.ts`.
