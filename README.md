# SIPARAP — Sistem Informasi Pasien Rawat Inap

Aplikasi web statis (React + Vite + Tailwind CSS) yang berjalan penuh di sisi browser menggunakan `localStorage` tanpa ketergantungan backend atau Google Cloud Run.

## Cara Publikasi (Tanpa Google Cloud Run)

Karena aplikasi ini bersifat statis, Anda dapat mempublikasikannya gratis ke layanan hosting statis mana pun:

### 1. Melalui GitHub → Vercel / Netlify / Cloudflare Pages (Paling Mudah)
1. Klik tombol **GitHub** untuk mengekspor proyek ini ke repositori GitHub Anda.
2. Pilih salah satu platform berikut dan impor repositori tersebut:
   - **Vercel** (`vercel.json` sudah siap): Build Command `npm run build`, Output Directory `dist`.
   - **Netlify** (`netlify.toml` & `public/_redirects` sudah siap): otomatis mendeteksi build command dan folder `dist`.
   - **Cloudflare Pages** (`public/_redirects` sudah siap): Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`.

### 2. Deploy Manual dari Komputer
```bash
npm install
npm run build
```
Hasil siap publikasi berada di folder `dist/`. Anda bisa:
- Mengunggah isi folder `dist/` langsung ke **Netlify Drop** (`app.netlify.com/drop`), atau
- Menjalankan `npx vercel login` lalu `npx vercel --prod`.

## Akses Admin
- Klik tombol **Mode Admin** di sudut kanan atas.
- Password default: `050126`.
