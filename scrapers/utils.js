/**
 * Shared Scraping Utilities
 */

/**
 * Parses raw e-commerce price text into a clean integer.
 * Handles space separators, decimal endings (,00 or .99), and repeated currency labels.
 * @param {string} priceText Raw text from the page.
 * @returns {number} Clean parsed price in DH.
 */
function parsePrice(priceText) {
  if (!priceText) return 0;

  // Split by common Moroccan currency symbols to prevent parsing duplicated values
  const tokens = priceText.split(/(?:DH|Dh|dh|MAD|mad)/);
  const firstToken = tokens[0].trim();

  // Remove all spaces, tabs, and newlines
  let cleaned = firstToken.replace(/\s+/g, '');

  // Remove decimal endings (e.g. .00, ,00, .50) at the end of the string
  cleaned = cleaned.replace(/[,.]\d{2}$/, '');

  // Strip all remaining non-digit characters
  const numbersOnly = cleaned.replace(/[^\d]/g, '');

  return parseInt(numbersOnly, 10) || 0;
}

module.exports = {
  parsePrice
};
