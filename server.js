require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const searchRoutes = require('./routes/search');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Security: Disable X-Powered-By header to prevent information exposure.
app.disable('x-powered-by');

// Middleware configuration.
app.use(cors());
app.use(express.json());

// Request logging middleware.
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.logRequest(req.method, req.path);
    logger.logResponse(req.method, req.path, res.statusCode, duration);
  });
  next();
});

// Serve static files from public directory.
app.use(express.static(path.join(__dirname, 'public')));

// API health check endpoint.
app.get('/api/health', (req, res) => {
  const spotifyService = require('./services/spotify');
  const rateLimitStats = spotifyService.getRateLimitStats();
  
  res.json({
    message: 'MusicCore API is running',
    version: '2.0.0',
    status: 'healthy',
    endpoints: {
      search: '/api/search?q=keyword&type=track,artist,album&limit=10'
    },
    rateLimitStats: rateLimitStats
  });
});

// Routes configuration.
app.use('/api', searchRoutes);

// Error handling middleware.
app.use((err, req, res, next) => {
  logger.error('Request error', {
    message: err.message,
    status: err.status,
    path: req.path
  });
  
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
      status: err.status || 500
    }
  });
});

// Start server.
app.listen(PORT, () => {
  logger.info('='.repeat(60));
  logger.info('🎵 MusicCore Server Started');
  logger.info('='.repeat(60));
  logger.info(`Version: 2.0.0`);
  logger.info(`Port: ${PORT}`);
  logger.info(`Web Interface: http://localhost:${PORT}/`);
  logger.info(`API Health: http://localhost:${PORT}/api/health`);
  logger.info(`Search API: http://localhost:${PORT}/api/search`);
  logger.info('='.repeat(60));
  logger.info('Features:');
  logger.info('  ✓ Spotify-style UI with brand compliance');
  logger.info('  ✓ Rate limiting (180 req/min)');
  logger.info('  ✓ Automatic retry with exponential backoff');
  logger.info('  ✓ Structured logging');
  logger.info('  ✓ Comprehensive error handling');
  logger.info('='.repeat(60));
});

