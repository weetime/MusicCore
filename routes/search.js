const express = require('express');
const router = express.Router();
const spotifyService = require('../services/spotify');

/**
 * Search for tracks, artists, albums on Spotify.
 * GET /api/search
 * Query parameters:
 *   - q: search query (required)
 *   - type: comma-separated list of item types (track, artist, album) (default: track)
 *   - limit: maximum number of results (default: 10, max: 50)
 */
router.get('/search', async (req, res, next) => {
  try {
    const { q, type = 'track', limit = 10 } = req.query;

    // Validate query parameter.
    if (!q) {
      return res.status(400).json({
        error: {
          message: 'Query parameter "q" is required',
          status: 400
        }
      });
    }

    // Validate limit parameter.
    const parsedLimit = parseInt(limit);
    if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
      return res.status(400).json({
        error: {
          message: 'Limit must be between 1 and 50',
          status: 400
        }
      });
    }

    // Perform search via Spotify service.
    const results = await spotifyService.search(q, type, parsedLimit);
    
    res.json({
      success: true,
      query: q,
      type: type,
      results: results
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

