/**
 * Cache Middleware
 * Caching layer cho Express để tối ưu hiệu suất
 * Sử dụng node-cache (in-memory cache)
 * 
 * @author GitHub Copilot
 * @date 2025-11-09
 */

const NodeCache = require('node-cache');

// Initialize cache với stdTTL = 600s (10 minutes), checkperiod = 120s
const cache = new NodeCache({
  stdTTL: 600,
  checkperiod: 120,
  useClones: false // Improve performance
});

/**
 * Cache middleware cho Express routes
 * @param {number} duration - Cache duration in seconds (default: 600s = 10 minutes)
 * @returns {Function} Express middleware
 * 
 * @example
 * router.get('/about', cacheMiddleware(1800), controller.getAbout);
 */
exports.cacheMiddleware = (duration = 600) => {
  return (req, res, next) => {
    // Skip cache cho authenticated requests
    if (req.headers.authorization) {
      console.log('[CACHE] Skipping cache for authenticated request');
      return next();
    }

    // Skip cache cho non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Tạo cache key từ URL và query params
    const key = `__express__${  req.originalUrl || req.url}`;
    const cachedResponse = cache.get(key);

    // Cache hit - trả về dữ liệu đã cache
    if (cachedResponse) {
      console.log(`[CACHE HIT] ${key}`);
      return res.json(cachedResponse);
    }

    console.log(`[CACHE MISS] ${key}`);

    // Cache miss - override res.json để cache response
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      // Chỉ cache successful responses
      if (body && body.success) {
        cache.set(key, body, duration);
        console.log(`[CACHE SET] ${key} (TTL: ${duration}s)`);
      }
      return originalJson(body);
    };

    next();
  };
};

/**
 * Clear cache cho specific pattern
 * @param {string} pattern - Pattern to match cache keys
 * @returns {number} Number of cleared keys
 * 
 * @example
 * clearCache('/about'); // Clear all /about related cache
 * clearCache('/api/public/programs'); // Clear programs cache
 */
exports.clearCache = (pattern) => {
  const keys = cache.keys();
  const matchedKeys = keys.filter(key => key.includes(pattern));
  
  matchedKeys.forEach(key => {
    cache.del(key);
  });

  console.log(`[CACHE CLEAR] Cleared ${matchedKeys.length} keys matching: ${pattern}`);
  return matchedKeys.length;
};

/**
 * Clear all cache
 */
exports.clearAllCache = () => {
  cache.flushAll();
  console.log('[CACHE CLEAR] All cache cleared');
};

/**
 * Get cache statistics
 * @returns {Object} Cache stats
 */
exports.getCacheStats = () => {
  const stats = cache.getStats();
  return {
    keys: cache.keys().length,
    hits: stats.hits,
    misses: stats.misses,
    keys_count: stats.keys,
    hit_rate: stats.hits / (stats.hits + stats.misses) * 100 || 0
  };
};

/**
 * Get specific cache value (for testing)
 * @param {string} key - Cache key
 */
exports.getCache = (key) => {
  return cache.get(key);
};

/**
 * Set specific cache value (for testing)
 * @param {string} key - Cache key
 * @param {*} value - Value to cache
 * @param {number} ttl - TTL in seconds
 */
exports.setCache = (key, value, ttl = 600) => {
  return cache.set(key, value, ttl);
};

/**
 * Delete specific cache key
 * @param {string} key - Cache key
 */
exports.deleteCache = (key) => {
  return cache.del(key);
};

// Export cache instance for advanced usage
exports.cacheInstance = cache;
