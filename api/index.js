require('dotenv').config();
const express = require('express');
const path = require('path');
const logger = require('../logger');
const { searchAllStores } = require('../scrapers');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, '../public')));

// JSON middleware
app.use(express.json());

// API health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Search API Endpoint
app.get('/api/search', async (req, res) => {
  const query = req.query.q;

  if (!query) {
    logger.warn('Search requested with missing query parameter');
    return res.status(400).json({ error: 'Query parameter "q" is required' });
  }

  try {
    logger.info(`Handling search request for: "${query}"`);
    const results = await searchAllStores(query);
    
    // Set caching headers for standard clients
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).json(results);
  } catch (error) {
    logger.error('Unhandled search API error', error, { query });
    return res.status(500).json({ error: 'An unexpected error occurred while searching' });
  }
});

// Fallback for SPA routing: serve index.html for any unmatched route
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Expose listening only when running directly (not in Vercel Serverless environment)
if (process.env.NODE_ENV !== 'production' && require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Server successfully started locally on http://localhost:${PORT}`);
  });
}

module.exports = app;
