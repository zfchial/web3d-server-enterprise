# Web 3D Interaktif Server Enterprise — RackCore E2000

Web iklan interaktif 3D bertema **Server Enterprise 2U** di dalam rack data center. Pengunjung dapat membuka server secara virtual, mengaktifkan *exploded view*, mengklik 9 komponen utama untuk melihat spesifikasi dan nilai bisnis, lalu mengirim permintaan penawaran melalui form atau WhatsApp.

## Demo Langsung (GitHub Pages)
https://zfchial.github.io/web3d-server-enterprise/

*(Uji mode fallback tanpa WebGL: https://zfchial.github.io/web3d-server-enterprise/?fallback=1)*

## Teknologi
- **React + Vite + TypeScript**
- **Three.js** via `@react-three/fiber` & `@react-three/drei`
- **GSAP** untuk animasi kamera, geser server, buka casing, dan *exploded view*
- **Zustand** untuk manajemen state
- **Tailwind CSS** (token dari [design/DESIGN.md](design/DESIGN.md))

## Kustomisasi Tanpa Sentuh Kode 3D
- `src/data/serverComponents.json` — Ubah spesifikasi, pesan jualan, sudut kamera, atau offset *exploded view* untuk ke-9 komponen.
- `src/data/siteConfig.json` — Ubah nama perusahaan, model server, nomor WhatsApp, email/endpoint CRM, atau beralih dari model prosedural ke file `.glb` terkompresi Draco (`model.mode = "glb"`).

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Pengujian & Build
```bash
npm test
npm run build
```
