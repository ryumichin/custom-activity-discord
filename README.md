![Discord Selfbot RPC — API + Web Dashboard](prv.png)



Selfbot Discord dengan **Rich Presence**, **Custom Status**, dan **Spotify Status** yang bisa diatur melalui **API REST** dan **Web Dashboard** — tanpa perlu edit file config manual.

---

## ✨ Fitur

- **Rich Presence** — Status kustom dengan gambar, teks, party, dan tombol
- **Custom Status** — Emoji + teks status
- **Spotify Status** — Simulasi status listening Spotify
- **REST API** — Semua setting bisa diubah via HTTP request
- **Web Dashboard** — UI untuk setting dari browser
- **Restart Bot** — Restart bot tanpa restart server

---

## 📦 Instalasi

```bash
# Clone / masuk ke folder project
cd SelfBOTCustomRPC2-main

# Install dependencies
npm install
```

---

## ⚙️ Konfigurasi Awal

Edit file **`config.js`** untuk setting awal:

```js
module.exports = {
  token: 'TOKEN_DISCORD_KAMU',           // Token akun Discord
  richPresence: { /* ... */ },            // Setting Rich Presence
  customStatus: { /* ... */ },            // Setting Custom Status
  spotify: { /* ... */ },                 // Setting Spotify
};
```

> **Cara dapat token Discord:** Buka Discord > Ctrl+Shift+I > Application > Storage > cari "token"

---

## 🚀 Menjalankan

```bash
npm start
```

Server akan berjalan di **http://localhost:3000** dan bot Discord otomatis menyala.

---

## 🌐 Web Dashboard

Buka **http://localhost:3000/** di browser untuk mengakses dashboard:

- 🔑 **Token** — Ganti token Discord
- 🎯 **Rich Presence** — Atur applicationId, images, status, party, buttons
- 💬 **Custom Status** — Atur emoji dan teks
- 🎵 **Spotify** — Atur semua field Spotify
- ⚡ **Actions** — Load config, restart bot, save all & restart

---

## 📡 API Documentation

Semua endpoint menggunakan format JSON. Base URL: `http://localhost:3000`

### 🔑 Token

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/token` | Lihat token (di-masking) |
| `PUT` | `/api/token` | Update token |

**PUT /api/token**
```json
{ "token": "MTEyNjE1MDk..." }
```

### 📋 Config

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/config` | Semua config (token di-masking) |
| `GET` | `/api/config/raw` | Semua config asli (termasuk token) |
| `PUT` | `/api/config` | Update semua config (merge) |

### 🎯 Rich Presence

#### Section
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/richPresence` | Ambil semua data richPresence |
| `PUT` | `/api/richPresence` | Update richPresence |

#### Fields
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET/PUT` | `/api/richPresence/applicationId` | Application ID |
| `GET/PUT` | `/api/richPresence/startTimeMinutesBefore` | Start time (menit) |

#### Images
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET/PUT` | `/api/richPresence/images` | Semua images |
| `GET/PUT` | `/api/richPresence/images/largeImage` | Large image URL |
| `GET/PUT` | `/api/richPresence/images/largeText` | Large image text |
| `GET/PUT` | `/api/richPresence/images/smallImage` | Small image URL |
| `GET/PUT` | `/api/richPresence/images/smallText` | Small image text |

#### Status
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET/PUT` | `/api/richPresence/status` | Semua status |
| `GET/PUT` | `/api/richPresence/status/type` | Tipe (PLAYING/WATCHING/dll) |
| `GET/PUT` | `/api/richPresence/status/url` | URL (untuk STREAMING) |
| `GET/PUT` | `/api/richPresence/status/state` | State text |
| `GET/PUT` | `/api/richPresence/status/name` | Title |
| `GET/PUT` | `/api/richPresence/status/details` | Details text |
| `GET/PUT` | `/api/richPresence/status/platform` | Platform (desktop/mobile) |

#### Party
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET/PUT` | `/api/richPresence/party` | Semua party |
| `GET/PUT` | `/api/richPresence/party/max` | Party max |
| `GET/PUT` | `/api/richPresence/party/current` | Party current |

#### Buttons (CRUD)
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/richPresence/buttons` | Lihat semua buttons |
| `PUT` | `/api/richPresence/buttons` | Ganti semua buttons |
| `POST` | `/api/richPresence/buttons` | Tambah button baru |
| `DELETE` | `/api/richPresence/buttons/:index` | Hapus button |
| `PUT` | `/api/richPresence/buttons/:index/label` | Update label button |
| `PUT` | `/api/richPresence/buttons/:index/url` | Update url button |

**PUT /api/richPresence** (contoh update sebagian)
```json
{
  "status": {
    "state": "state baru",
    "name": "Title baru"
  }
}
```

**PUT /api/richPresence/status/state**
```json
{ "value": "state baru" }
```

**POST /api/richPresence/buttons**
```json
{ "label": "My Button", "url": "https://example.com" }
```

### 💬 Custom Status

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET/PUT` | `/api/customStatus` | Semua customStatus |
| `GET/PUT` | `/api/customStatus/emoji` | Emoji |
| `GET/PUT` | `/api/customStatus/state` | State text |

### 🎵 Spotify

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET/PUT` | `/api/spotify` | Semua spotify |
| `GET/PUT` | `/api/spotify/largeImage` | Large image (album icon) |
| `GET/PUT` | `/api/spotify/smallImage` | Small image (artist icon) |
| `GET/PUT` | `/api/spotify/albumName` | Nama album |
| `GET/PUT` | `/api/spotify/artistName` | Nama artist |
| `GET/PUT` | `/api/spotify/songName` | Nama lagu |
| `GET/PUT` | `/api/spotify/songId` | Spotify song ID |
| `GET/PUT` | `/api/spotify/albumId` | Spotify album ID |
| `GET/PUT` | `/api/spotify/artistIds` | Spotify artist IDs |
| `GET/PUT` | `/api/spotify/durationSeconds` | Durasi (detik) |

### ♻ Restart

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `POST` | `/api/restart` | Restart bot Discord (tanpa restart server) |

---

## 📁 Struktur File

```
SelfBOTCustomRPC2-main/
├── server.js          # Express API server + static file serve
├── index.js           # Bot Discord logic (setupBot, restartBot)
├── config.js          # File konfigurasi (di-write otomatis oleh API)
├── package.json       # Dependencies dan scripts
├── public/
│   └── index.html     # Web dashboard UI
└── README.md          # Dokumentasi ini
```

---

## 🛠️ Contoh Penggunaan dengan cURL

```bash
# Ganti status state
curl -X PUT http://localhost:3000/api/richPresence/status/state \
  -H "Content-Type: application/json" \
  -d '{"value":"Main Bareng"}'

# Ganti title
curl -X PUT http://localhost:3000/api/richPresence/status/name \
  -H "Content-Type: application/json" \
  -d '{"value":"🎮 Gaming"}'

# Ganti status type
curl -X PUT http://localhost:3000/api/richPresence/status/type \
  -H "Content-Type: application/json" \
  -d '{"value":"WATCHING"}'

# Tambah button
curl -X POST http://localhost:3000/api/richPresence/buttons \
  -H "Content-Type: application/json" \
  -d '{"label":"YouTube","url":"https://youtube.com"}'

# Ganti lagu Spotify
curl -X PUT http://localhost:3000/api/spotify/songName \
  -H "Content-Type: application/json" \
  -d '{"value":"Lagu Baru"}'

# Ganti custom status
curl -X PUT http://localhost:3000/api/customStatus/emoji \
  -H "Content-Type: application/json" \
  -d '{"value":"🔥"}'

# Restart bot
curl -X POST http://localhost:3000/api/restart
```

---

## ⚠️ Catatan

- **Selfbot** melanggar [Terms of Service Discord](https://discord.com/terms). Gunakan dengan risiko sendiri.
- Jangan bagikan token Discord kamu ke siapapun.
- Bot akan otomatis login dengan token yang ada di `config.js`.
- Setelah update config via API, lakukan **restart** (`POST /api/restart`) agar perubahan diterapkan.

