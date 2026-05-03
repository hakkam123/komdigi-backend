const winston = require('winston');
const path = require('path');

/**
 * Konfigurasi Winston Logger
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'humas-backend' },
  transports: [
    // 1. Tulis semua error ke file `logs/error.log`
    new winston.transports.File({ 
      filename: path.join('logs', 'error.log'), 
      level: 'error' 
    }),
    // 2. Tulis semua log ke file `logs/combined.log`
    new winston.transports.File({ 
      filename: path.join('logs', 'combined.log') 
    }),
  ],
});

// Jika bukan di production, tampilkan log ke console dengan format yang cantik (warna)
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.printf(({ timestamp, level, message, ...meta }) => {
        return `[${timestamp}] ${level}: ${message} ${
          Object.keys(meta).length > 1 ? JSON.stringify(meta) : ''
        }`;
      })
    ),
  }));
}

module.exports = logger;
