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
 * Checks search query intent and filters out irrelevant aggregated results.
 * For example, if searching for a CPU, excludes RAM and USB hubs.
 * Also checks numeric word boundary boundaries (e.g. query "5600" should not match "15600").
 * @param {Array} products List of products.
 * @param {string} query Search query.
 * @returns {Array} Filtered relevant products.
 */
function filterSearchRelevance(products, query) {
  const cleanQuery = query.toLowerCase().trim();
  
  // 1. Standalone numeric boundary check
  // Extract all numbers of 3 to 5 digits (e.g. 5600, 4060, 3060)
  const queryNumbers = cleanQuery.match(/\b\d{3,5}\b/g) || [];
  
  // 2. Classify query intent
  let isCpuQuery = false;
  let isGpuQuery = false;
  let isRamQuery = false;

  const cpuTerms = ['ryzen', 'intel', 'core', 'processeur', 'cpu', 'r3', 'r5', 'r7', 'r9', 'i3', 'i5', 'i7', 'i9'];
  const gpuTerms = ['rtx', 'gtx', 'rx', 'radeon', 'gpu', 'graphics', 'graphique', 'nvidia', 'xt'];
  const ramTerms = ['ram', 'ddr', 'ddr4', 'ddr5', 'memoire', 'mémoire', 'sodimm', 'cl16', 'cl18', 'cl36', 'mhz'];

  const queryTokens = cleanQuery.split(/[\s-]+/);
  
  // Check tokens for intent matching
  if (queryTokens.some(token => cpuTerms.includes(token) || ['5600', '5700x', '12400f', '13700k', '7600'].includes(token))) {
    isCpuQuery = true;
  }
  if (queryTokens.some(token => gpuTerms.includes(token) || ['4060', '3060', '4070', '4080', '7800'].includes(token))) {
    isGpuQuery = true;
  }
  if (queryTokens.some(token => ramTerms.includes(token) || ['vengeance', 'trident'].includes(token))) {
    isRamQuery = true;
  }

  // Handle case where query matches multiple (e.g. CPU + RAM) - CPU intent takes priority or we bypass strict exclusion
  if (isCpuQuery && isRamQuery) {
    // If user searched for e.g. "Ryzen 5 ddr5", it's a CPU-oriented query or config, don't strictly exclude RAM
    isRamQuery = false;
  }

  return products.filter(product => {
    const titleLower = product.title.toLowerCase();

    // 1. Strict number boundary filter
    // If the search query has specific model numbers (like "5600"), ensure they are present as standalone tokens,
    // not embedded inside other numbers (e.g. "15600" or "40600").
    if (queryNumbers.length > 0) {
      const matchesAllNumbers = queryNumbers.every(num => {
        const regex = new RegExp('\\b' + num + '(?![\\d])', 'i');
        return regex.test(titleLower);
      });
      if (!matchesAllNumbers) return false;
    }

    // 2. Component Category Intent Filters (Apply only to single parts, skip for pre-built PCs)
    if (product.category === 'component') {
      
      // If user is searching for a CPU
      if (isCpuQuery) {
        const cpuExclusions = ['ram', 'ddr4', 'ddr5', 'mhz', 'cl16', 'cl18', 'cl36', 'tapis', 'clavier', 'souris', 'mouse', 'keyboard', 'hub', 'boitier', 'case', 'alimentation', 'psu', 'waterblock', 'watercooling', 'cooler'];
        // Check if title has any of these component words unless the query explicitly has it
        const hasExcludedTerm = cpuExclusions.some(term => 
          titleLower.includes(term) && !cleanQuery.includes(term)
        );
        if (hasExcludedTerm) return false;
      }

      // If user is searching for a GPU
      if (isGpuQuery) {
        const gpuExclusions = ['ram', 'ddr4', 'ddr5', 'cpu', 'processeur', 'tapis', 'clavier', 'souris', 'mouse', 'keyboard', 'waterblock', 'support gpu', 'cable gpu'];
        const hasExcludedTerm = gpuExclusions.some(term => 
          titleLower.includes(term) && !cleanQuery.includes(term)
        );
        if (hasExcludedTerm) return false;
      }

      // If user is searching for RAM
      if (isRamQuery) {
        const ramExclusions = ['carte graphique', 'gpu', 'processeur', 'cpu', 'clavier', 'souris', 'mouse', 'keyboard', 'boitier', 'case'];
        const hasExcludedTerm = ramExclusions.some(term => 
          titleLower.includes(term) && !cleanQuery.includes(term)
        );
        if (hasExcludedTerm) return false;
      }
    }

    return true;
  });
}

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
      
      if (!data || data.length === 0) {
        throw new Error('No items returned from store scrape');
      }

      return { storeName, success: true, data };
    } catch (error) {
      logger.warn(`Failed to scrape "${storeName}" for query "${cleanQuery}". Triggering mock fallback.`, {
        error: error.message
      });
      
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

  // 4. Normalize categories
  const completePcTerms = ['pc gamer', 'pc complet', 'tasselet', 'config', 'configuration', 'setup complet'];
  aggregatedProducts = aggregatedProducts.map(product => {
    const titleLower = product.title.toLowerCase();
    const isBuild = completePcTerms.some(term => titleLower.includes(term));
    return {
      ...product,
      category: isBuild ? 'build' : 'component'
    };
  });

  // 5. Apply Search Relevance Filtering
  aggregatedProducts = filterSearchRelevance(aggregatedProducts, query);

  // Sort by price ascending
  aggregatedProducts.sort((a, b) => a.price - b.price);

  // 6. Save in cache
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
