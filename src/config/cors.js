const cors = require('cors');

/**
 * Konfigurasi CORS (Cross-Origin Resource Sharing)
 * Sesuaikan origin dengan URL frontend kamu nanti.
 */
const corsOptions = {
    origin: process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(',')
        : ['http://localhost:3000', 'http://localhost:5173'], // Default untuk React/Vite
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    credentials: true, // Izinkan pengiriman cookie/headers autentikasi
    optionsSuccessStatus: 200
};

module.exports = cors(corsOptions);
