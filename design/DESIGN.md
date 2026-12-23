---
name: "RackCore E2000 — Data Center 3D HUD"
description: "Sistem desain gelap bertema pusat data untuk antarmuka HUD interaktif 3D server enterprise Nusantara Compute RackCore E2000."
---

# RackCore E2000 — Sistem Desain HUD Data Center

## Overview

Sistem desain ini dirancang untuk aplikasi web 3D interaktif **RackCore E2000** milik **Nusantara Compute** — sebuah pengalaman eksplorasi server rack 2U enterprise bagi manajer IT, tim pengadaan, dan tim penjualan. Antarmuka berfungsi sebagai *heads-up display* (HUD) yang melayang di atas viewport WebGL 3D *full-bleed*.

Kepribadian visual menggabungkan gaya **Technical / Enterprise** dengan lapisan **Glassmorphism** terkendali: latar belakang gelap khas ruang pusat data, kontras tipografi tinggi agar spesifikasi teknis terbaca jelas dari jarak presentasi maupun layar ponsel, serta aksen biru-cyan dan indikator LED status yang presisi.

## Colors

Palet warna menggunakan pendekatan gelap (*dark-first*) untuk menonjolkan pencahayaan viewport 3D dan indikator LED server tanpa silau. Biru langit terang (`primary`) dan kontainer biru elektrik (`primary-container`) memandu aksi utama, sementara warna status hanya dipakai untuk sinyal kondisi sistem (misalnya status *Online* dan tombol WhatsApp).

```yaml
colors:
  primary: "#89CEFF"
  on-primary: "#00344D"
  primary-container: "#0EA5E9"
  on-primary-container: "#002B40"
  secondary: "#A5CBE9"
  on-secondary: "#04344C"
  secondary-container: "#234B64"
  on-secondary-container: "#94BAD7"
  tertiary: "#FFB86E"
  on-tertiary: "#492900"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  background: "#0A0F13"
  on-background: "#DEE3E9"
  surface: "#0F1418"
  surface-dim: "#0A0F13"
  surface-bright: "#353A3E"
  surface-container-lowest: "#0A0F13"
  surface-container-low: "#171C20"
  surface-container: "#1B2024"
  surface-container-high: "#252B2F"
  surface-container-highest: "#30353A"
  on-surface: "#DEE3E9"
  on-surface-variant: "#BEC8D2"
  outline: "#88929B"
  outline-variant: "#3E4850"
  cyan-accent: "#22D3EE"
  status-online: "#10B981"
  on-status-online: "#022C22"
  whatsapp: "#15803D"
  on-whatsapp: "#FFFFFF"
  scrim: "#000000"
```

## Typography

Sistem tipografi memadukan tiga keluarga font Google Fonts: **Jost** untuk judul bernuansa arsitektural dan modern, **Instrument Sans** untuk teks antarmuka dan deskripsi bisnis yang sangat terbaca, serta **Source Code Pro** untuk angka spesifikasi teknis, clock speed, dan kode model. Semua ukuran di atas `32px` memiliki varian `-mobile` untuk layar ponsel.

```yaml
typography:
  display-lg:
    fontFamily: "Jost"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Jost"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Jost"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Jost"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Tata letak menggunakan kanvas **full-bleed** (`1440x900` pada desktop dan `390x844` pada mobile) di mana viewport 3D menempati 100% latar belakang, dan panel HUD mengambang di tepi layar dengan jarak aman konsisten berbasis kelipatan `4px` / `8px`. Area tengah dipertahankan lapang agar model server 2U selalu menjadi titik fokus utama.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarki kedalaman dibentuk melalui kombinasi **Tonal Layers** (`surface-container-low` hingga `surface-container-highest`), **Glassmorphism** tipis (`bg-surface-container/85 backdrop-blur-md`) pada panel HUD yang melayang di atas viewport 3D, serta garis tepi halus (`outline-variant`) agar panel tetap terpisah tegas dari elemen 3D gelap tanpa bayangan hitam pekat.

## Shapes

Sudut membulat yang presisi menjaga kesan perangkat keras enterprise modern: chip dan tombol memakai radius sedang (`8px`–`12px`), sementara panel info, modal penawaran, dan *bottom sheet* memakai radius besar (`16px`–`24px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Gerakan bersifat cepat, presisi, dan mekanis. Perubahan status tombol dan sorotan komponen merespons instan (`120ms`), sedangkan kemunculan panel informasi, modal penawaran, dan *bottom sheet* meluncur dengan kurva deselerasi halus (`240ms`).

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Bahasa & Nada:** Seluruh antarmuka menggunakan Bahasa Indonesia yang profesional, lugas, dan berorientasi nilai bisnis (tanpa jargon berlebihan).
- **Kapitalisasi:** *Sentence case* untuk subjudul dan pesan jualan; *Title Case* untuk nama komponen, judul panel, dan label tombol aksi.
- **Label Aksi:** Gunakan frasa kata kerja yang jelas tujuannya (`Jelajahi Server`, `Minta Penawaran`, `Tanyakan Komponen Ini`, `Kirim Permintaan`).
- **Format Angka & Spesifikasi:** Gunakan angka tabular (`tabular-nums`) dan font monospace untuk kapasitas, frekuensi, dan jumlah slot.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
