# Humas Backend — WhatsApp FAQ Chatbot

Backend Express.js untuk chatbot WhatsApp FAQ berbasis menu option menggunakan WhatsApp Cloud API dari Meta.

## Tech Stack

- Node.js + Express.js
- Axios (HTTP client ke Meta Graph API)
- dotenv (environment variables)
- Nodemon (auto-reload saat development)

## Struktur Folder

```
src/
├── app.js                          # Entry point, setup Express
├── config/env.js                   # Load & validasi .env
├── data/faqTree.js                 # FAQ tree + jawaban (in-memory)
├── controllers/
│   ├── webhookController.js        # Handle webhook verify & receive
│   └── testController.js           # Endpoint testing manual
├── routes/
│   ├── webhookRoutes.js            # GET & POST /webhook
│   ├── testRoutes.js               # POST /test/*
│   └── analyticsRoutes.js          # GET /analytics/*
├── services/
│   ├── whatsappService.js          # Kirim pesan ke Meta Graph API
│   └── faqService.js               # Logic routing FAQ
└── store/
    └── analyticsStore.js           # In-memory statistik klik
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Konfigurasi Environment

```bash
cp .env.example .env
```

Isi file `.env`:

```env
PORT=3000
VERIFY_TOKEN=token_rahasia_kamu
WHATSAPP_TOKEN=EAAxxxxx...          # Dari Meta Developer Dashboard
PHONE_NUMBER_ID=123456789           # Dari WhatsApp > API Setup
GRAPH_VERSION=v25.0
```

**Cara mendapatkan token:**
1. Buka [Meta for Developers](https://developers.facebook.com/)
2. Buat atau pilih App → tambahkan product "WhatsApp"
3. Di halaman **WhatsApp > API Setup**, salin:
   - **Temporary access token** → `WHATSAPP_TOKEN`
   - **Phone number ID** → `PHONE_NUMBER_ID`

### 3. Jalankan Server

```bash
npm run dev
```

Server berjalan di `http://localhost:3000`.

## Expose ke Internet (ngrok)

WhatsApp Cloud API membutuhkan URL publik HTTPS untuk webhook.

```bash
ngrok http 3000
```

Salin URL HTTPS dari ngrok, contoh: `https://abcd-1234.ngrok-free.app`

## Setup Webhook di Meta Dashboard

1. Buka [Meta Developer Dashboard](https://developers.facebook.com/) → App kamu
2. Menu **WhatsApp > Configuration**
3. Klik **Edit** pada Webhook
4. Isi:
   - **Callback URL**: `https://abcd-1234.ngrok-free.app/webhook`
   - **Verify Token**: sama persis dengan `VERIFY_TOKEN` di `.env`
5. Klik **Verify and Save**
6. Subscribe field: **messages**

## Endpoints

| Method | Endpoint              | Deskripsi                         |
| ------ | --------------------- | --------------------------------- |
| GET    | `/`                   | Health check                      |
| GET    | `/webhook`            | Verifikasi webhook dari Meta      |
| POST   | `/webhook`            | Terima event dari WhatsApp        |
| POST   | `/test/send-menu`     | Kirim menu utama ke nomor         |
| POST   | `/test/send-text`     | Kirim pesan text ke nomor         |
| GET    | `/analytics/clicks`   | Statistik klik FAQ                |

## Testing Manual

### Kirim Menu Utama (curl)

```bash
curl -X POST http://localhost:3000/test/send-menu \
  -H "Content-Type: application/json" \
  -d '{"to": "628xxxxxxxxxx"}'
```

### Kirim Pesan Text (curl)

```bash
curl -X POST http://localhost:3000/test/send-text \
  -H "Content-Type: application/json" \
  -d '{"to": "628xxxxxxxxxx", "message": "Halo dari backend!"}'
```

### Kirim Menu Utama (Postman)

- Method: `POST`
- URL: `http://localhost:3000/test/send-menu`
- Body (JSON):
  ```json
  {
    "to": "628xxxxxxxxxx"
  }
  ```

### Lihat Statistik Klik

```bash
curl http://localhost:3000/analytics/clicks
```

## Flow Chatbot

```
User kirim "halo/hi/menu/faq"
  → Bot kirim Menu Utama (interactive list)

User klik "Pendaftaran"
  → Bot kirim Sub-menu Pendaftaran

User klik "Syarat pendaftaran"
  → Bot kirim jawaban text
  → Bot kirim pilihan lanjutan (Menu Utama / Hubungi Admin)

User kirim text tidak dikenali
  → Bot kirim "Maaf, saya belum memahami..."
  → Bot kirim Menu Utama
```

## Catatan Penting

- **Jangan** taruh token langsung di source code
- **Jangan** gunakan frontend untuk kirim WhatsApp message
- Semua request ke Meta Graph API dilakukan dari backend
- Webhook POST selalu balas `200` secepatnya agar Meta tidak retry
- Token dari Meta bersifat sementara (60 hari), generate ulang jika expired

## WhatsApp Coexistence Embedded Signup

Flow ini mengizinkan aplikasi berjalan dalam mode "Coexistence". Ini berarti nomor WhatsApp tidak akan terkunci hanya pada Cloud API, tetapi admin / live agent tetap bisa menggunakan aplikasi **WhatsApp Business App** di HP atau WhatsApp Web untuk membalas pesan.

### Konfigurasi

1. **APP_ID** & **APP_SECRET**
   - Buka Meta Developer Dashboard -> Pilih App -> **App Settings** -> **Basic**.
   - Salin **App ID** ke `APP_ID`.
   - Salin **App Secret** ke `APP_SECRET` (pastikan *TIDAK PERNAH* di-commit ke Git).
2. **EMBEDDED_SIGNUP_CONFIG_ID**
   - Di dashboard Meta, pergi ke produk **Facebook Login for Business** -> **Configurations**.
   - Buat configuration baru jika belum ada, lalu salin Configuration ID tersebut.

### Menjalankan Flow
1. Pastikan `.env` terisi lengkap dan server telah dijalankan.
2. Buka halaman signup: `http://localhost:3000/coexistence-signup.html` atau URL ngrok kamu.
3. Klik tombol **Connect WhatsApp Business App**.
4. Selesaikan proses login Facebook.
5. Cek terminal backend, kamu akan melihat akses token preview serta informasi onboarding ketika Meta mengirim event `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING`.

**Catatan Redirect URI (Manual OAuth):**
Tambahkan URL ini ke **Valid OAuth Redirect URIs** di Meta:
`https://backlog-collector-bubbling.ngrok-free.dev/coexistence-callback.html`

### Pemeriksaan Setelah Berhasil
Setelah berhasil, periksa data Phone Number dengan endpoint `GET /api/whatsapp/phone-number/:phoneNumberId`.
Pastikan respons memiliki:
```json
{
  "is_on_biz_app": true,
  "platform_type": "CLOUD_API"
}
```

### Catatan Penting
- **Jangan** mendaftarkan nomor lewat "Add Phone Number" biasa di dashboard, karena akan membuat nomor menjadi Cloud API-only.
- **Jangan** meregister ulang nomor secara manual di HP jika sudah terlanjur Cloud API-only tanpa menghapus akun Cloud API terlebih dahulu.

## Flow Live Agent (Coexistence)

Ketika user memilih menu "Hubungi Admin":
1. Backend mengeset status conversation user menjadi `WAITING_AGENT`.
2. Bot otomatis menghentikan auto-reply / template.
3. Admin akan melihat pesan masuk di **WhatsApp Business App** / **WhatsApp Web** dan bisa membalas langsung.
4. Karena mode coexistence aktif, pesan balasan dari Admin akan masuk juga ke webhook backend (dengan flag khusus), namun backend mengabaikannya agar tidak terjadi infinite loop.
5. Setelah selesai, Admin bisa mengetik command khusus (misal: `/done`) di WhatsApp, lalu backend akan menangkap command tersebut dan mengembalikan status user menjadi `BOT`, sehingga bot aktif kembali.
