# SIPARAP — Sistem Informasi Pasien Rawat Inap

Aplikasi web statis (React + Vite + Tailwind CSS) dengan sinkronisasi real-time **Firebase Firestore** sehingga setiap pengunjung di perangkat atau lokasi mana pun melihat data kamar yang sama secara langsung.

## Akses Real-Time & Admin
- **Pengunjung Publik (Read-Only)**: langsung melihat pembaruan real-time tanpa login.
- **Mode Admin**: klik tombol **Mode Admin** di sudut kanan atas lalu masukkan password `050126`.
- Password diverifikasi langsung di server melalui hash SHA-256 pada aturan keamanan `firestore.rules`.
- Jika database masih kosong, admin dapat mengklik **Muat Contoh Data Awal (8 Kamar)** atau langsung menambah kamar baru.

## Cara Publikasi (Tanpa Google Cloud Run)

Karena aplikasi ini berjalan di sisi browser dan langsung terhubung ke Firebase Firestore, Anda dapat mempublikasikannya gratis ke layanan hosting statis mana pun:

### 1. Melalui GitHub → Vercel / Netlify / Cloudflare Pages
1. Ekspor proyek ini ke repositori GitHub Anda.
2. Impor repositori ke:
   - **Vercel** (`vercel.json` sudah siap)
   - **Netlify** (`netlify.toml` & `public/_redirects` sudah siap)
   - **Cloudflare Pages** (`public/_redirects` sudah siap)

### 2. Deploy Manual dari Komputer
```bash
npm install
npm run build
```
Unggah isi folder `dist/` ke Netlify Drop, atau jalankan `npx vercel login` lalu `npx vercel --prod`.
