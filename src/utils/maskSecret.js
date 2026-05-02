/**
 * Masks a secret string (like a token or ID).
 * Only shows the first 8 and last 6 characters.
 * @param {string} value The string to mask
 * @returns {string|null} The masked string
 */
function maskSecret(value) {
  if (!value) return null;
  const str = String(value);
  if (str.length <= 14) return '***'; // Too short to safely mask with this pattern
  return `${str.substring(0, 8)}...${str.substring(str.length - 6)}`;
}

module.exports = maskSecret;
