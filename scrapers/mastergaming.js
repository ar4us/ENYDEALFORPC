const axios = require('axios');
const cheerio = require('cheerio');
const logger = require('../logger');
const { parsePrice, normalizeImageUrl } = require('./utils');

const BASE_URL = 'https://mastergaming.ma';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

/**
 * Scrapes Master Gaming for matching gaming components.
 * @param {string} query Search keyword.
 * @returns {Promise<Array>} Scraped products.
 */
async function scrapeMasterGaming(query) {
  const url = `${BASE_URL}/?s=${encodeURIComponent(query)}&post_type=product`;
  
  try {
    const response = await axios.get(url, {
      headers: { 'User-Agent': USER_AGENT },
      timeout: 4000
    });

    const $ = cheerio.load(response.data);
    const products = [];

    $('.product').each((_, element) => {
      const title = $(element).find('.woocommerce-loop-product__title, .product-title').text().trim();
      const link = $(element).find('a').first().attr('href');
      
      const imgEl = $(element).find('img').first();
      const rawImg = imgEl.attr('data-src') || imgEl.attr('data-lazy-src') || imgEl.attr('data-original') || imgEl.attr('src');
      const img = normalizeImageUrl(rawImg, BASE_URL);

      const priceText = $(element).find('.price').text().trim();
      const priceVal = parsePrice(priceText);
      
      const outOfStock = $(element).find('.out-of-stock, .rupture').length > 0;
      const inStock = !outOfStock;

      if (title && priceVal && link) {
        products.push({
          title,
          price: priceVal,
          store: 'Master Gaming',
          image: img,
          link: normalizeImageUrl(link, BASE_URL),
          inStock,
          category: title.toLowerCase().includes('pc gamer') || title.toLowerCase().includes('complet') || title.toLowerCase().includes('config') ? 'build' : 'component',
          isFallback: false
        });
      }
    });

    return products;
  } catch (error) {
    logger.warn(`Master Gaming scraping failed for query "${query}". Using mock fallback.`, { error: error.message });
    throw error;
  }
}

module.exports = scrapeMasterGaming;
