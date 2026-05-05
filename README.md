# KOMDIGI Backend — WhatsApp FAQ Chatbot

Backend sistem **WhatsApp FAQ Chatbot** berbasis **Node.js** dan **Express.js** yang menggunakan **WhatsApp Cloud API (Meta)**. Proyek ini dibangun dengan menerapkan **Clean Architecture** untuk memastikan skalabilitas, keterbacaan kode, dan kemudahan dalam pengujian.

---

## 🚀 Fitur Utama

- **WhatsApp Cloud API Integration**: Menangani pesan masuk dan keluar menggunakan Meta Graph API.
- **FAQ Management**: Pengelolaan kategori dan pertanyaan (FAQ) melalui database.
- **Clean Architecture**: Pemisahan layer yang jelas (API, Application, Infrastructure).
- **Role-Based Authentication**: Sistem login terpisah untuk **Admin** dan **Public User**.
- **Database ORM with Prisma**: Integrasi PostgreSQL yang tangguh dengan Prisma Client.
- **Swagger API Documentation**: Dokumentasi interaktif untuk seluruh endpoint API.
- **WhatsApp Embedded Signup**: Flow pendaftaran WhatsApp Business yang terintegrasi.
- **Winston Logger**: Sistem logging terpusat untuk monitoring aktivitas server.
- **Global Error Handling**: Middleware khusus untuk menangani error secara konsisten.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Token) & HttpOnly Cookies
- **Validation**: Zod
- **Documentation**: Swagger UI
- **Logging**: Winston
- **HTTP Client**: Axios

---

## 📁 Struktur Folder

Proyek ini mengikuti pola **Clean Architecture**:

```text
src/
├── api/                        # API Layer
│   ├── controllers/            # Logic untuk menangani HTTP request
│   ├── middlewares/            # Middleware (Auth, Error, Logger)
│   └── routes/                 # Definisi route API
├── application/                # Application Layer (Business Logic)
│   ├── services/               # Services/Use cases utama
│   └── validator/              # Skema validasi data (Zod)
├── infrastructure/             # Infrastructure Layer
│   ├── database/               # Konfigurasi Prisma client
│   ├── external/               # Integrasi API luar (WhatsApp Cloud API)
│   ├── repositories/           # Akses data (Repository pattern)
│   └── seeders/                # Pengisian data awal database
├── config/                     # Konfigurasi aplikasi & env
├── data/                       # Data statis atau file pendukung
├── utils/                      # Fungsi pembantu (helper)
└── app.js                      # Entry point aplikasi
```

---

## ⚙️ Persiapan & Instalasi

### 1. Clone & Install
```bash
npm install
```

### 2. Konfigurasi Environment
Salin file `.env.example` menjadi `.env` dan lengkapi variabel yang dibutuhkan:
```bash
cp .env.example .env
```

| Variabel | Deskripsi |
| --- | --- |
| `PORT` | Port server (default: 3000) |
| `DATABASE_URL` | Koneksi database PostgreSQL |
| `JWT_SECRET` | Secret key untuk token keamanan |
| `WHATSAPP_TOKEN` | Access Token dari Meta Developer Dashboard |
| `PHONE_NUMBER_ID` | Phone Number ID dari Meta Dashboard |
| `VERIFY_TOKEN` | Token untuk verifikasi webhook |

### 3. Database Setup (Prisma)
Jalankan migrasi untuk membuat tabel di database:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

Isi database dengan data awal (Seeding):
```bash
npm run seed
```

---

## 🏃 Menjalankan Aplikasi

**Mode Development:**
```bash
npm run dev
```

**Mode Production:**
```bash
npm start
```

Server akan berjalan di `http://localhost:3000`.

---

## 📖 Dokumentasi API

Proyek ini dilengkapi dengan Swagger UI. Setelah server berjalan, Anda dapat mengakses dokumentasi lengkap di:

👉 **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

---

## 🔗 Setup Webhook (Meta Dashboard)

1. Pastikan server Anda bisa diakses publik (gunakan **ngrok** jika lokal).
2. Di Meta Dashboard, set Callback URL ke: `https://domain-anda.com/webhook`.
3. Gunakan `VERIFY_TOKEN` yang sama dengan di file `.env`.
4. Subscribe ke field `messages` pada menu Webhook.

---

## 📜 Lisensi
Proyek ini dilisensikan di bawah **ISC License**.
