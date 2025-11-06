/**
 * Rate limiter for Spotify API requests.
 * Spotify limits: 180 requests per minute per application.
 * Implementation uses sliding window algorithm for accurate rate limiting.
 */
class RateLimiter {
  constructor(maxRequests = 180, windowMs = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
    this.queue = [];
    this.processing = false;
  }

  /**
   * Removes expired requests from the tracking array.
   */
  cleanExpiredRequests() {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    this.requests = this.requests.filter(timestamp => timestamp > cutoff);
  }

  /**
   * Checks if a new request can be made without exceeding the rate limit.
   */
  canMakeRequest() {
    this.cleanExpiredRequests();
    return this.requests.length < this.maxRequests;
  }

  /**
   * Records a successful request.
   */
  recordRequest() {
    this.requests.push(Date.now());
  }

  /**
   * Gets the time to wait before the next request can be made.
   */
  getTimeToWait() {
    if (this.requests.length === 0) return 0;
    
    this.cleanExpiredRequests();
    
    if (this.requests.length < this.maxRequests) {
      return 0;
    }

    // Calculate time until the oldest request expires.
    const oldestRequest = Math.min(...this.requests);
    const timeToWait = (oldestRequest + this.windowMs) - Date.now();
    return Math.max(0, timeToWait);
  }

  /**
   * Executes a function with rate limiting.
   * Automatically queues requests if rate limit is reached.
   * @param {Function} fn - Async function to execute.
   * @returns {Promise} Result of the function execution.
   */
  async execute(fn) {
    return new Promise((resolve, reject) => {
      this.queue.push({ fn, resolve, reject });
      this.processQueue();
    });
  }

  /**
   * Processes queued requests respecting rate limits.
   */
  async processQueue() {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      if (!this.canMakeRequest()) {
        const waitTime = this.getTimeToWait();
        console.log(`Rate limit reached. Waiting ${waitTime}ms before next request.`);
        await this.sleep(waitTime);
      }

      const { fn, resolve, reject } = this.queue.shift();
      
      try {
        this.recordRequest();
        const result = await fn();
        resolve(result);
      } catch (error) {
        reject(error);
      }

      // Small delay between requests to avoid burst.
      await this.sleep(10);
    }

    this.processing = false;
  }

  /**
   * Helper function for delays.
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Gets current rate limiter statistics.
   */
  getStats() {
    this.cleanExpiredRequests();
    return {
      requestsInWindow: this.requests.length,
      maxRequests: this.maxRequests,
      queuedRequests: this.queue.length,
      availableSlots: this.maxRequests - this.requests.length,
      timeToWait: this.getTimeToWait()
    };
  }
}

// Export singleton instance for Spotify API (180 requests per minute).
module.exports = new RateLimiter(180, 60000);

