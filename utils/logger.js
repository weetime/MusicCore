/**
 * Structured logging utility for MusicCore application.
 * Provides consistent log formatting and different log levels.
 */

const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

class Logger {
  constructor() {
    this.level = process.env.LOG_LEVEL || 'INFO';
    this.enableTimestamp = true;
  }

  /**
   * Formats log message with timestamp and level.
   */
  format(level, message, meta = {}) {
    const timestamp = this.enableTimestamp 
      ? new Date().toISOString() 
      : '';
    
    const metaStr = Object.keys(meta).length > 0 
      ? JSON.stringify(meta) 
      : '';

    return `[${timestamp}] [${level}] ${message} ${metaStr}`.trim();
  }

  /**
   * Checks if a log level should be logged.
   */
  shouldLog(level) {
    const levels = ['ERROR', 'WARN', 'INFO', 'DEBUG'];
    const currentLevelIndex = levels.indexOf(this.level);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex <= currentLevelIndex;
  }

  /**
   * Logs error messages.
   */
  error(message, meta = {}) {
    if (this.shouldLog(LOG_LEVELS.ERROR)) {
      console.error(this.format(LOG_LEVELS.ERROR, message, meta));
    }
  }

  /**
   * Logs warning messages.
   */
  warn(message, meta = {}) {
    if (this.shouldLog(LOG_LEVELS.WARN)) {
      console.warn(this.format(LOG_LEVELS.WARN, message, meta));
    }
  }

  /**
   * Logs info messages.
   */
  info(message, meta = {}) {
    if (this.shouldLog(LOG_LEVELS.INFO)) {
      console.info(this.format(LOG_LEVELS.INFO, message, meta));
    }
  }

  /**
   * Logs debug messages.
   */
  debug(message, meta = {}) {
    if (this.shouldLog(LOG_LEVELS.DEBUG)) {
      console.debug(this.format(LOG_LEVELS.DEBUG, message, meta));
    }
  }

  /**
   * Logs API request.
   */
  logRequest(method, url, params = {}) {
    this.info(`API Request: ${method} ${url}`, { params });
  }

  /**
   * Logs API response.
   */
  logResponse(method, url, statusCode, duration) {
    this.info(`API Response: ${method} ${url} - ${statusCode}`, { duration: `${duration}ms` });
  }

  /**
   * Logs Spotify API specific events.
   */
  logSpotify(action, details = {}) {
    this.info(`Spotify API: ${action}`, details);
  }
}

// Export singleton instance.
module.exports = new Logger();

