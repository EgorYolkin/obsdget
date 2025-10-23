import { SpotifySongData } from '../types';

interface CacheEntry {
	data: SpotifySongData;
	timestamp: number;
}

export class CacheService {
	private cache: Map<string, CacheEntry> = new Map();
	private cacheLifetimeMs: number;

	constructor(cacheLifetimeHours: number = 24) {
		this.cacheLifetimeMs = cacheLifetimeHours * 60 * 60 * 1000;
	}

	/**
	 * Get cached song data by search query
	 */
	get(query: string): SpotifySongData | null {
		const entry = this.cache.get(query);
		
		if (!entry) {
			return null;
		}

		// Check if cache entry is still valid
		if (Date.now() - entry.timestamp > this.cacheLifetimeMs) {
			this.cache.delete(query);
			return null;
		}

		return entry.data;
	}

	/**
	 * Store song data in cache
	 */
	set(query: string, data: SpotifySongData): void {
		this.cache.set(query, {
			data,
			timestamp: Date.now(),
		});
	}

	/**
	 * Clear all cached data
	 */
	clear(): void {
		this.cache.clear();
	}

	/**
	 * Update cache lifetime
	 */
	updateLifetime(hours: number): void {
		this.cacheLifetimeMs = hours * 60 * 60 * 1000;
	}

	/**
	 * Get cache statistics
	 */
	getStats(): { size: number; oldestEntry: number | null } {
		let oldestTimestamp: number | null = null;

		for (const entry of this.cache.values()) {
			if (oldestTimestamp === null || entry.timestamp < oldestTimestamp) {
				oldestTimestamp = entry.timestamp;
			}
		}

		return {
			size: this.cache.size,
			oldestEntry: oldestTimestamp,
		};
	}
}
