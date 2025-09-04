# Keuangan Frontend Plus
React + Vite + Tailwind dengan:
- 🌙 **Dark mode** (toggle, tersimpan di localStorage)
- 👤 **Auth lokal** (login nama saja, untuk demo; non-sekur, nanti bisa pakai real backend)
- 📲 **PWA** (bisa di-install Add to Home Screen; cache basic)

## Cara jalanin
```bash
npm i
cp .env.example .env
npm run dev
# buka http://localhost:5173
```
Pastikan backend di `http://localhost:3001` (ubah di `.env` bila perlu).

## Build
```bash
npm run build
npm run preview
```
Untuk PWA installable, jalankan di `vite preview` atau deploy ke hosting static (Netlify/Vercel) + pastikan `sw.js` dan `manifest.webmanifest` terakses di root.
