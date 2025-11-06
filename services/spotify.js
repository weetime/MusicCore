const axios = require('axios');
const rateLimiter = require('../utils/rateLimiter');
const logger = require('../utils/logger');

/**
 * Spotify API service using Client Credentials flow.
 * This service manages authentication and API requests to Spotify Web API.
 * Implements rate limiting, retry logic, and comprehensive error handling.
 */
class SpotifyService {
  constructor() {
    this.clientId = process.env.SPOTIFY_CLIENT_ID;
    this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    this.accessToken = null;
    this.tokenExpiry = null;
    this.baseURL = 'https://api.spotify.com/v1';
    this.maxRetries = 3;
    this.retryDelay = 1000; // Initial retry delay in ms.
  }

  /**
   * Gets a valid access token, refreshing if necessary.
   * Uses Client Credentials flow for app-level authentication.
   */
  async getAccessToken() {
    // Return cached token if still valid (with 5-minute buffer).
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      logger.debug('Using cached Spotify access token');
      return this.accessToken;
    }

    // Validate credentials.
    if (!this.clientId || !this.clientSecret) {
      logger.error('Spotify credentials not configured');
      throw new Error('Spotify credentials not configured. Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file.');
    }

    try {
      logger.info('Requesting new Spotify access token');
      const startTime = Date.now();

      // Request new access token.
      const response = await axios.post(
        'https://accounts.spotify.com/api/token',
        'grant_type=client_credentials',
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': 'Basic ' + Buffer.from(
              this.clientId + ':' + this.clientSecret
            ).toString('base64')
          }
        }
      );

      this.accessToken = response.data.access_token;
      // Set expiry to 5 minutes before actual expiry for safety.
      const expiresIn = response.data.expires_in;
      this.tokenExpiry = Date.now() + (expiresIn - 300) * 1000;
      
      const duration = Date.now() - startTime;
      logger.info('Spotify access token obtained successfully', { 
        expiresIn: `${expiresIn}s`, 
        duration: `${duration}ms` 
      });
      
      return this.accessToken;
    } catch (error) {
      logger.error('Failed to get Spotify access token', {
        error: error.response?.data || error.message,
        status: error.response?.status
      });
      throw new Error('Failed to authenticate with Spotify API');
    }
  }

  /**
   * Implements exponential backoff retry logic.
   * @param {Function} fn - Async function to retry.
   * @param {number} retryCount - Current retry attempt.
   * @returns {Promise} Result of the function execution.
   */
  async retryWithBackoff(fn, retryCount = 0) {
    try {
      return await fn();
    } catch (error) {
      const status = error.response?.status;

      // Don't retry on client errors (except 429).
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw error;
      }

      // Check if we should retry.
      if (retryCount >= this.maxRetries) {
        logger.error('Max retries reached for Spotify API request', { retryCount });
        throw error;
      }

      // Handle 429 (rate limit) with Retry-After header.
      let waitTime = this.retryDelay * Math.pow(2, retryCount);
      if (status === 429) {
        const retryAfter = error.response?.headers['retry-after'];
        if (retryAfter) {
          waitTime = parseInt(retryAfter) * 1000;
        }
        logger.warn('Spotify API rate limit hit, retrying...', { 
          retryAfter: `${waitTime}ms`, 
          attempt: retryCount + 1 
        });
      } else {
        logger.warn('Spotify API request failed, retrying...', { 
          error: error.message,
          waitTime: `${waitTime}ms`,
          attempt: retryCount + 1 
        });
      }

      // Wait before retrying.
      await new Promise(resolve => setTimeout(resolve, waitTime));

      // Retry with incremented count.
      return this.retryWithBackoff(fn, retryCount + 1);
    }
  }

  /**
   * Searches for tracks, artists, or albums on Spotify.
   * Implements rate limiting, retry logic, and comprehensive error handling.
   * @param {string} query - Search query string.
   * @param {string} type - Comma-separated list of types (track, artist, album).
   * @param {number} limit - Maximum number of results per type.
   * @returns {Promise<Object>} Search results from Spotify API.
   */
  async search(query, type = 'track', limit = 10) {
    logger.logSpotify('Search request', { query, type, limit });

    // Execute search with rate limiting.
    return rateLimiter.execute(async () => {
      return this.retryWithBackoff(async () => {
        try {
          const token = await this.getAccessToken();
          const startTime = Date.now();
          
          const response = await axios.get(`${this.baseURL}/search`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            params: {
              q: query,
              type: type,
              limit: limit,
              market: 'US' // Add market for better results.
            }
          });

          const duration = Date.now() - startTime;
          logger.logResponse('GET', '/search', response.status, duration);
          logger.logSpotify('Search successful', { 
            query, 
            resultsCount: response.data.tracks?.items?.length || 0 
          });

          return response.data;
        } catch (error) {
          const status = error.response?.status;
          const errorData = error.response?.data;

          logger.error('Spotify search error', {
            status,
            error: errorData || error.message,
            query
          });
          
          // Handle specific error codes.
          if (status === 401) {
            // Token expired or invalid, clear cache and throw to retry.
            logger.warn('Spotify token expired, clearing cache');
            this.accessToken = null;
            this.tokenExpiry = null;
            throw new Error('Authentication failed. Please check your Spotify credentials.');
          }

          if (status === 400) {
            throw new Error('Invalid search parameters. Please check your query.');
          }

          if (status === 403) {
            throw new Error('Access forbidden. Please check your Spotify API permissions.');
          }

          if (status === 404) {
            throw new Error('Spotify API endpoint not found.');
          }

          if (status === 429) {
            // Rate limit error, will be handled by retry logic.
            throw error;
          }

          if (status >= 500) {
            throw new Error('Spotify service is temporarily unavailable. Please try again later.');
          }
          
          throw new Error(errorData?.error?.message || 'Failed to search on Spotify');
        }
      });
    });
  }

  /**
   * Gets rate limiter statistics.
   * @returns {Object} Current rate limiter stats.
   */
  getRateLimitStats() {
    return rateLimiter.getStats();
  }
}

// Export singleton instance.
module.exports = new SpotifyService();

