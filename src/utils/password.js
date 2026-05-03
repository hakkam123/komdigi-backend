const bcrypt = require('bcryptjs');

/**
 * Hash Password
 * @param {String} password - Password plain text
 * @returns {Promise<String>} Hashed password
 */
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

/**
 * Compare Password
 * @param {String} password - Password plain text dari input
 * @param {String} hashedPassword - Password yang sudah dihash dari DB
 * @returns {Promise<Boolean>} True jika match
 */
const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

module.exports = {
  hashPassword,
  comparePassword,
};
