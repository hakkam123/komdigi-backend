/**
 * Custom Error Class untuk handle error yang terprediksi
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Menandakan ini adalah error bisnis, bukan crash sistem

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
