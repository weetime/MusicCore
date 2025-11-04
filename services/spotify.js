const axios = require('axios');

/**
 * Spotify API service using Client Credentials flow.
 * This service manages authentication and API requests to Spotify Web API.
 */
class SpotifyService {
  constructor() {
    this.clientId = process.env.SPOTIFY_CLIENT_ID;
    this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    this.accessToken = null;
    this.tokenExpiry = null;
    this.baseURL = 'https://api.spotify.com/v1';
  }

  /**
   * Gets a valid access token, refreshing if necessary.
   * Uses Client Credentials flow for app-level authentication.
   */
  async getAccessToken() {
    // Return cached token if still valid.
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    // Validate credentials.
    if (!this.clientId || !this.clientSecret) {
      throw new Error('Spotify credentials not configured. Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file.');
    }

    try {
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
      this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;
      
      return this.accessToken;
    } catch (error) {
      console.error('Failed to get access token:', error.response?.data || error.message);
      throw new Error('Failed to authenticate with Spotify API');
    }
  }

  /**
   * Searches for tracks, artists, or albums on Spotify.
   * @param {string} query - Search query string.
   * @param {string} type - Comma-separated list of types (track, artist, album).
   * @param {number} limit - Maximum number of results per type.
   * @returns {Promise<Object>} Search results from Spotify API.
   */
  async search(query, type = 'track', limit = 10) {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.get(`${this.baseURL}/search`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: {
          q: query,
          type: type,
          limit: limit
        }
      });

      return response.data;
    } catch (error) {
      console.error('Search error:', error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        // Token expired, clear cache and retry once.
        this.accessToken = null;
        this.tokenExpiry = null;
        throw new Error('Authentication failed. Please check your Spotify credentials.');
      }
      
      throw new Error(error.response?.data?.error?.message || 'Failed to search on Spotify');
    }
  }
}

// Export singleton instance.
module.exports = new SpotifyService();

