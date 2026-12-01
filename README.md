# TechnoMinds Material Supply

Sistem manajemen material supply — proyek MSIB Batch 7 (Stechoq), tim TechnoMinds.
PH Operator mengajukan SPK (Surat Perintah Kerja) ke WH Operator, stok material berkurang
otomatis saat SPK selesai.

## Struktur

- `TechnoMinds-backend/` — API Express + Prisma (PostgreSQL)
- `technominds-frontend-new/` — dashboard Vue 3 (Argon Dashboard 2)

## Backend

```bash
cd TechnoMinds-backend
npm install
cp .env.example .env   # isi DATABASE_URL dan JWT_SECRET
npx prisma migrate deploy
npm start              # jalan di http://localhost:3000
```

`.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/technominds_dev"
JWT_SECRET="isi-dengan-secret-acak-yang-panjang"
PORT=3000
```

Role pengguna: `PH_OPERATOR` (mengajukan SPK, kelola master data) dan
`WH_OPERATOR` (menerima SPK, kelola stok). Register default role `WH_OPERATOR`.

## Frontend

```bash
cd technominds-frontend-new
npm install
npm run serve           # jalan di http://localhost:8080
```

API backend dibaca dari `VUE_APP_API_URL` (lihat `.env.development`,
default `http://localhost:3000/api`).

Alur: buka `/login` → login sesuai role → PH diarahkan ke Master Data,
WH diarahkan ke tabel inventory.

## Deploy

- Backend: Vercel (lihat `vercel.json`; `api/index.js` mengekspor app Express).
  Set env var `DATABASE_URL` + `JWT_SECRET` di dashboard Vercel, lalu
  `npx prisma migrate deploy` ke database production (mis. Neon).
- Frontend: build dengan `npm run build`, lalu deploy hasil `dist/`
  sebagai static site, dengan `VUE_APP_API_URL` menunjuk URL backend.

## Catatan perbaikan (Des 2026)

- `GET /` backend sebelumnya crash (parameter `req`/`res` tertukar +
  `console.log(tes)` pada variabel yang tidak ada).
- `authorizeJWT` sebelumnya melempar 500 untuk token tidak valid
  (variabel `token` diakses di luar blok `try`).
- `register` sebelumnya tidak `await` pembuatan user dan responsenya
  mengembalikan hash password.
- `api/index.js` sebelumnya memakai sintaks ESM di proyek CommonJS dan
  `app.js` tidak mengekspor app — entry Vercel tidak bisa jalan.
- `DELETE /api/materials/:id` mengembalikan 204 dengan body (diubah ke 200).
- `findFreeWHOperators` hanya mengecualikan SPK `PENDING`
  (`['PENDING' || 'ON_PROCESS']` selalu bernilai `['PENDING']`).
- `itemStore` frontend masih memakai data dummy hardcode (1 barang),
  `addItem` selalu gagal dan `deleteItem` tidak pernah cocok
  (field `code` vs `kode`) — sekarang memanggil API.
- `userStore` frontend memanggil `/users`, padahal backend memakai `/api/user`.
- Router duplikat `/ph-operator` dan `/wh-operator` (halaman demo menutupi
  halaman role) — sekarang diarahkan ke Master Data / tabel inventory,
  dan route role dilindungi `requiresAuth`.
