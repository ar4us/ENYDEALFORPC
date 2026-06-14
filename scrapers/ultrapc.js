const axios = require('axios');
const cheerio = require('cheerio');
const logger = require('../logger');
const { parsePrice } = require('./utils');

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

/**
 * Scrapes Ultra PC for matching gaming components.
 * @param {string} query Search keyword.
 * @returns {Promise<Array>} Scraped products.
 */
async function scrapeUltraPC(query) {
  const url = `https://www.ultrapc.ma/recherche?s=${encodeURIComponent(query)}`;
  
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      },
      timeout: 4000
    });

    const $ = cheerio.load(response.data);
    const products = [];

    $('.product-miniature').each((_, element) => {
      const title = $(element).find('.product-title a').text().trim();
      const link = $(element).find('.product-title a').attr('href');
      const img = $(element).find('.product-thumbnail img').attr('src');
      
      const priceText = $(element).find('.price').text().trim();
      const priceVal = parsePrice(priceText);
      
      const availabilityText = $(element).find('.product-availability').text().trim().toLowerCase();
      const inStock = !availabilityText.includes('rupture') && !availabilityText.includes('indisponible');

      if (title && priceVal && link) {
        products.push({
          title,
          price: priceVal,
          store: 'Ultra PC',
          image: img || '',
          link,
          inStock,
          category: title.toLowerCase().includes('pc gamer') || title.toLowerCase().includes('complet') || title.toLowerCase().includes('config') ? 'build' : 'component',
          isFallback: false
        });
      }
    });

    return products;
  } catch (error) {
    logger.warn(`UltraPC scraping failed for query "${query}". Using mock fallback.`, { error: error.message });
    throw error;
  }
}

module.exports = scrapeUltraPC;
