/**
 * Server Cache Engine (In-Memory LRU + TTL Cache with Tag Invalidation)
 * Provides high-speed in-memory caching and request deduplication (SingleFlight)
 * for Next.js server runtime.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  tags: string[];
  lastAccessed: number;
}

interface CacheOptions {
  ttlSeconds?: number;
  tags?: string[];
}

interface CacheStats {
  hits: number;
  misses: number;
  entries: number;
}

class ServerCache {
  private store: Map<string, CacheEntry<any>> = new Map();
  private pendingRequests: Map<string, Promise<any>> = new Map();
  private maxEntries: number = 2000;
  private hits: number = 0;
  private misses: number = 0;

  constructor(maxEntries: number = 2000) {
    this.maxEntries = maxEntries;

    // Periodic sweep for expired items every 60 seconds
    if (typeof setInterval !== "undefined") {
      const timer = setInterval(() => {
        this.pruneExpired();
      }, 60 * 1000);
      if (timer.unref) timer.unref();
    }
  }

  /**
   * Get an item from the cache.
   */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.misses++;
      return null;
    }

    entry.lastAccessed = Date.now();
    this.hits++;
    return entry.value as T;
  }

  /**
   * Set an item in the cache with TTL and tags.
   */
  set<T>(key: string, value: T, options?: CacheOptions): void {
    const ttlSeconds = options?.ttlSeconds ?? 300; // default 5 minutes
    const tags = options?.tags ?? [];

    // LRU eviction if capacity reached
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      this.evictOldest();
    }

    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
      tags,
      lastAccessed: Date.now(),
    });
  }

  /**
   * Cache-Aside with SingleFlight (Stampede protection)
   * Fetches from cache if present; otherwise runs fetcher, caches result, and returns it.
   * If multiple concurrent requests ask for the same key, only 1 fetcher runs.
   */
  async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null && cached !== undefined) {
      return cached;
    }

    // SingleFlight request deduplication
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key) as Promise<T>;
    }

    const requestPromise = (async () => {
      try {
        const result = await fetcher();
        if (result !== null && result !== undefined) {
          this.set(key, result, options);
        }
        return result;
      } finally {
        this.pendingRequests.delete(key);
      }
    })();

    this.pendingRequests.set(key, requestPromise);
    return requestPromise;
  }

  /**
   * Invalidate specific key
   */
  invalidateKey(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * Invalidate all keys matching any of the given tags
   */
  invalidateTags(tags: string[]): number {
    if (!tags || tags.length === 0) return 0;
    const tagSet = new Set(tags);
    let count = 0;
    const toDelete: string[] = [];

    this.store.forEach((entry, key) => {
      const match = entry.tags.some((t: string) => tagSet.has(t));
      if (match) {
        toDelete.push(key);
      }
    });

    toDelete.forEach((key) => {
      if (this.store.delete(key)) count++;
    });

    return count;
  }

  /**
   * Invalidate by prefix match
   */
  invalidatePrefix(prefix: string): number {
    let count = 0;
    const toDelete: string[] = [];

    this.store.forEach((_, key) => {
      if (key.startsWith(prefix)) {
        toDelete.push(key);
      }
    });

    toDelete.forEach((key) => {
      if (this.store.delete(key)) count++;
    });

    return count;
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.store.clear();
    this.pendingRequests.clear();
  }

  /**
   * Cache statistics
   */
  getStats(): CacheStats {
    return {
      hits: this.hits,
      misses: this.misses,
      entries: this.store.size,
    };
  }

  private pruneExpired(): void {
    const now = Date.now();
    const toDelete: string[] = [];

    this.store.forEach((entry, key) => {
      if (now > entry.expiresAt) {
        toDelete.push(key);
      }
    });

    toDelete.forEach((key) => this.store.delete(key));
  }

  private evictOldest(): void {
    let oldestKey: string | null = null;
    let oldestAccess = Infinity;

    this.store.forEach((entry, key) => {
      if (entry.lastAccessed < oldestAccess) {
        oldestAccess = entry.lastAccessed;
        oldestKey = key;
      }
    });

    if (oldestKey) {
      this.store.delete(oldestKey);
    }
  }
}

// Preserve cache across hot-reloads in development
const globalForCache = global as unknown as { serverCache: ServerCache };
export const serverCache = globalForCache.serverCache || new ServerCache(3000);
if (process.env.NODE_ENV !== "production") {
  globalForCache.serverCache = serverCache;
}
