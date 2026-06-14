const logger = require('../logger');
const { searchMockData, stores } = require('./mock');

// Import individual scrapers
const scrapeUltraPC = require('./ultrapc');
const scrapeNextLevel = require('./nextlevel');
const scrapeSetupGame = require('./setupgame');
const scrapeOsaka = require('./osaka');
const scrapeTechspace = require('./techspace');
const scrapeMaxGaming = require('./maxgaming');
const scrapePCGamerCasa = require('./pcgamercasa');
const scrapeMasterGaming = require('./mastergaming');

// Map of scraper functions by store name
const scraperMap = {
  'Ultra PC': scrapeUltraPC,
  'Next Level PC': scrapeNextLevel,
  'Setup Game': scrapeSetupGame,
  'Osaka Gaming': scrapeOsaka,
  'Techspace': scrapeTechspace,
  'MaxGaming': scrapeMaxGaming,
  'PC Gamer Casa': scrapePCGamerCasa,
  'Master Gaming': scrapeMasterGaming
};

// Global in-memory cache for search queries (1 hour TTL)
const searchCache = new Map();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Searches and aggregates prices from all stores, falling back to mock data if scrapers fail.
 * Uses local caching to ensure fast response times for repeated queries.
 * @param {string} query Search terms.
 * @returns {Promise<Array>} List of comparison results.
 */
async function searchAllStores(query) {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) return [];

  // 1. Cache check
  const cached = searchCache.get(cleanQuery);
  if (cached && Date.now() < cached.expiry) {
    logger.info(`Cache hit for search query: "${cleanQuery}"`);
    return cached.data;
  }

  logger.info(`Cache miss. Initiating scraping for query: "${cleanQuery}"`);

  // 2. Perform parallel scraping using Promise.allSettled
  const scraperPromises = Object.entries(scraperMap).map(async ([storeName, scrapeFn]) => {
    try {
      // Execute the scraper with a hard timeout wrapper of 4.5 seconds
      const data = await Promise.race([
        scrapeFn(query),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Scraping timeout exceeded')), 4500)
        )
      ]);
      
      // If the scraper ran successfully but returned 0 results, fall back to mock to show active demo
      if (!data || data.length === 0) {
        throw new Error('No items returned from store scrape');
      }

      return { storeName, success: true, data };
    } catch (error) {
      logger.warn(`Failed to scrape "${storeName}" for query "${cleanQuery}". Triggering mock fallback.`, {
        error: error.message
      });
      
      // Filter the mock database results specifically for this store
      const mockStoreData = searchMockData(query).filter(item => item.store === storeName);
      return { storeName, success: false, data: mockStoreData };
    }
  });

  const results = await Promise.allSettled(scraperPromises);

  // 3. Aggregate all results
  let aggregatedProducts = [];
  results.forEach(result => {
    if (result.status === 'fulfilled') {
      aggregatedProducts = aggregatedProducts.concat(result.value.data);
    }
  });

  // 4. Normalize categories and highlight best deals
  // We double-check categorization: tag as 'build' if title contains PC complete terms
  const completePcTerms = ['pc gamer', 'pc complet', 'tasselet', 'config', 'configuration', 'setup complet'];
  aggregatedProducts = aggregatedProducts.map(product => {
    const titleLower = product.title.toLowerCase();
    const isBuild = completePcTerms.some(term => titleLower.includes(term));
    return {
      ...product,
      category: isBuild ? 'build' : 'component'
    };
  });

  // Sort by price ascending
  aggregatedProducts.sort((a, b) => a.price - b.price);

  // 5. Save in cache
  searchCache.set(cleanQuery, {
    data: aggregatedProducts,
    expiry: Date.now() + CACHE_TTL_MS
  });

  return aggregatedProducts;
}

module.exports = {
  searchAllStores,
  stores
};
