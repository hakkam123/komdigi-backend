// ══════════════════════════════════════════════════════════════════════
// FAQ Tree — Nested menu structure untuk WhatsApp interactive list
// ══════════════════════════════════════════════════════════════════════
//
// Konvensi ID:
//   "node:<key>"   → menuju sub-menu (kirim interactive list)
//   "answer:<key>" → menuju jawaban final (kirim text message)
//
// Struktur ini disimpan in-memory untuk testing.
// Nanti bisa dipindah ke database (PostgreSQL / MySQL / MongoDB) dengan
// mudah karena hanya perlu mengganti sumber data di faqService.js.
// ══════════════════════════════════════════════════════════════════════

const faqTree = {
  root: {
    title: 'Menu Utama',
    body: 'Halo! 👋 \n Selamat datang di layanan FAQ kami.\nSilakan pilih kategori di bawah ini:',
    button: 'Lihat FAQ',
    sections: [
      {
        title: 'Kategori FAQ',
        rows: [
          {
            id: 'node:pendaftaran',
            title: 'Pendaftaran',
            description: 'Informasi cara daftar',
          },
          {
            id: 'node:biaya',
            title: 'Biaya',
            description: 'Informasi biaya layanan',
          },
          {
            id: 'node:status',
            title: 'Cek Status',
            description: 'Cek status pengajuan',
          },
          {
            id: 'node:admin',
            title: 'Hubungi Admin',
            description: 'Bicara dengan admin',
          },
        ],
      },
    ],
  },

  pendaftaran: {
    title: 'Pendaftaran',
    body: 'Pilih pertanyaan seputar pendaftaran:',
    button: 'Pilih FAQ',
    sections: [
      {
        title: 'Pendaftaran',
        rows: [
          {
            id: 'answer:syarat_pendaftaran',
            title: 'Syarat pendaftaran',
            description: 'Dokumen dan syarat yang dibutuhkan',
          },
          {
            id: 'answer:cara_daftar',
            title: 'Cara daftar',
            description: 'Langkah-langkah pendaftaran',
          },
          {
            id: 'answer:lama_proses',
            title: 'Lama proses',
            description: 'Estimasi proses pendaftaran',
          },
          {
            id: 'node:pendaftaran_online',
            title: 'Pendaftaran Online',
            description: 'Cara daftar lewat website',
          },
          {
            id: 'node:root',
            title: '⬅️ Kembali',
            description: 'Kembali ke menu utama',
          },
        ],
      },
    ],
  },

  pendaftaran_online: {
    title: 'Pendaftaran Online',
    body: 'Pilih pertanyaan seputar pendaftaran online:',
    button: 'Pilih FAQ',
    sections: [
      {
        title: 'Pendaftaran Online',
        rows: [
          {
            id: 'answer:link_pendaftaran',
            title: 'Link pendaftaran',
            description: 'Alamat website pendaftaran',
          },
          {
            id: 'answer:upload_berkas',
            title: 'Cara upload berkas',
            description: 'Panduan upload dokumen',
          },
          {
            id: 'node:pendaftaran',
            title: '⬅️ Kembali',
            description: 'Kembali ke menu pendaftaran',
          },
        ],
      },
    ],
  },

  biaya: {
    title: 'Biaya',
    body: 'Pilih pertanyaan seputar biaya:',
    button: 'Pilih FAQ',
    sections: [
      {
        title: 'Biaya',
        rows: [
          {
            id: 'answer:biaya_layanan',
            title: 'Biaya layanan',
            description: 'Informasi biaya utama',
          },
          {
            id: 'answer:metode_pembayaran',
            title: 'Metode pembayaran',
            description: 'Transfer, QRIS, dan lainnya',
          },
          {
            id: 'node:root',
            title: '⬅️ Kembali',
            description: 'Kembali ke menu utama',
          },
        ],
      },
    ],
  },

  status: {
    title: 'Cek Status',
    body: 'Pilih pertanyaan seputar status pengajuan:',
    button: 'Pilih FAQ',
    sections: [
      {
        title: 'Cek Status',
        rows: [
          {
            id: 'answer:cara_cek_status',
            title: 'Cara cek status',
            description: 'Langkah mengecek status pengajuan',
          },
          {
            id: 'answer:lama_verifikasi',
            title: 'Lama verifikasi',
            description: 'Estimasi waktu verifikasi',
          },
          {
            id: 'node:root',
            title: '⬅️ Kembali',
            description: 'Kembali ke menu utama',
          },
        ],
      },
    ],
  },

  admin: {
    title: 'Hubungi Admin',
    body: 'Silakan pilih opsi di bawah ini:',
    button: 'Pilih Opsi',
    sections: [
      {
        title: 'Hubungi Admin',
        rows: [
          {
            id: 'answer:kontak_admin',
            title: 'Kontak admin',
            description: 'Nomor atau email admin',
          },
          {
            id: 'answer:jam_operasional',
            title: 'Jam operasional',
            description: 'Waktu layanan admin',
          },
          {
            id: 'node:root',
            title: '⬅️ Kembali',
            description: 'Kembali ke menu utama',
          },
        ],
      },
    ],
  },
};

// ── Jawaban final ───────────────────────────────────────────────────
const answers = {
  syarat_pendaftaran:
    '📋 *Syarat Pendaftaran*\n\n' +
    '1. Fotokopi KTP\n' +
    '2. Fotokopi Kartu Keluarga\n' +
    '3. Pas foto 3x4 (2 lembar)\n' +
    '4. Formulir pendaftaran yang sudah diisi\n' +
    '5. Surat keterangan domisili (jika diperlukan)\n\n' +
    'Pastikan semua dokumen masih berlaku.',

  cara_daftar:
    '📝 *Cara Daftar*\n\n' +
    '1. Siapkan dokumen persyaratan\n' +
    '2. Kunjungi kantor kami atau daftar online di website\n' +
    '3. Isi formulir pendaftaran\n' +
    '4. Serahkan dokumen ke petugas / upload di website\n' +
    '5. Tunggu konfirmasi via WhatsApp / email\n\n' +
    'Proses pendaftaran gratis, tanpa biaya admin.',

  lama_proses:
    '⏱️ *Lama Proses Pendaftaran*\n\n' +
    'Proses pendaftaran biasanya memakan waktu:\n' +
    '• Verifikasi dokumen: 1-2 hari kerja\n' +
    '• Konfirmasi pendaftaran: 3-5 hari kerja\n' +
    '• Total estimasi: 5-7 hari kerja\n\n' +
    'Anda akan mendapatkan notifikasi di setiap tahap.',

  biaya_layanan:
    '💰 *Biaya Layanan*\n\n' +
    '• Paket Basic: Rp 100.000 / bulan\n' +
    '• Paket Standard: Rp 250.000 / bulan\n' +
    '• Paket Premium: Rp 500.000 / bulan\n\n' +
    'Semua paket sudah termasuk biaya admin.\n' +
    'Hubungi admin untuk penawaran khusus.',

  metode_pembayaran:
    '💳 *Metode Pembayaran*\n\n' +
    'Kami menerima pembayaran melalui:\n' +
    '• Transfer Bank (BCA, BNI, Mandiri, BRI)\n' +
    '• QRIS (semua e-wallet)\n' +
    '• Virtual Account\n' +
    '• GoPay / OVO / Dana / ShopeePay\n\n' +
    'Konfirmasi pembayaran otomatis dalam 1x24 jam.',

  cara_cek_status:
    '🔍 *Cara Cek Status Pengajuan*\n\n' +
    '1. Ketik "menu" lalu pilih "Cek Status"\n' +
    '2. Atau hubungi admin dengan menyebutkan nomor registrasi Anda\n' +
    '3. Cek email untuk update status terbaru\n\n' +
    'Nomor registrasi dikirim saat pendaftaran berhasil.',

  lama_verifikasi:
    '⏳ *Lama Verifikasi*\n\n' +
    'Waktu verifikasi bergantung pada kelengkapan dokumen:\n' +
    '• Dokumen lengkap: 1-2 hari kerja\n' +
    '• Dokumen perlu revisi: 3-5 hari kerja\n\n' +
    'Pastikan dokumen yang dikirim jelas dan tidak blur.',

  kontak_admin:
    '📞 *Kontak Admin*\n\n' +
    '• WhatsApp: +62 812-xxxx-xxxx\n' +
    '• Email: admin@example.com\n' +
    '• Instagram: @example_official\n\n' +
    'Admin akan merespons di jam operasional.',

  jam_operasional:
    '🕐 *Jam Operasional*\n\n' +
    '• Senin - Jumat: 08.00 - 17.00 WIB\n' +
    '• Sabtu: 08.00 - 12.00 WIB\n' +
    '• Minggu & Hari Libur: Tutup\n\n' +
    'Pesan di luar jam operasional akan dibalas pada hari kerja berikutnya.',

  link_pendaftaran:
    '🔗 *Link Pendaftaran*\n\n' +
    'Anda dapat mendaftar secara online melalui tautan berikut:\n' +
    'https://komdigi.example.com/daftar\n\n' +
    'Pastikan koneksi internet Anda stabil saat mengisi formulir.',

  upload_berkas:
    '📤 *Cara Upload Berkas*\n\n' +
    '1. Scan dokumen asli (format JPG/PDF)\n' +
    '2. Pastikan ukuran file maksimal 2MB\n' +
    '3. Login ke dashboard pendaftaran\n' +
    '4. Pilih menu "Upload Dokumen"\n' +
    '5. Klik simpan setelah semua terisi\n\n' +
    'Jika gagal upload, silakan coba gunakan browser Chrome.',
};

// ── Pilihan lanjutan setelah jawaban ────────────────────────────────
// Dikirim setelah user menerima jawaban final
const followUpMenu = {
  title: 'Selanjutnya',
  body: 'Apa yang ingin Anda lakukan selanjutnya?',
  button: 'Pilih Opsi',
  sections: [
    {
      title: 'Opsi Lanjutan',
      rows: [
        {
          id: 'node:root',
          title: '📋 Menu Utama',
          description: 'Kembali ke menu utama',
        },
        {
          id: 'node:admin',
          title: '📞 Hubungi Admin',
          description: 'Bicara dengan admin',
        },
      ],
    },
  ],
};

module.exports = { faqTree, answers, followUpMenu };
