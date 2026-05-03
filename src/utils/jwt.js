const jwt = require('jsonwebtoken');
const { config } = require('../config/env');

/**
 * Generate Access Token
 * @param {Object} payload - Data yang ingin disimpan di token
 * @param {String} expiresIn - Waktu kadaluarsa (default 1 hari)
 */
const generateToken = (payload, expiresIn = '1d') => {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn });
};

/**
 * Verify Access Token
 * @param {String} token - JWT Token
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

module.exports = {
  generateToken,
  verifyToken,
};