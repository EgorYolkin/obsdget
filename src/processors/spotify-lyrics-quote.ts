import { MarkdownPostProcessorContext } from 'obsidian';
import { SpotifyLyricsQuoteData, SpotifyWidgetSettings } from '../types';
import { parseCodeBlockContent, extractSpotifyTrackId } from '../utils/helpers';
import { createLyricsQuoteWidget } from '../ui/widgets/lyrics-quote-widget';
import { SpotifyAPIService } from '../services/spotify-api';
import { CacheService } from '../services/cache';
import { LocalStorageService } from '../services/local-storage';

export function registerSpotifyLyricsQuoteProcessor(
	plugin: any,
	accentColor: string,
	backgroundColor: string,
	textColor: string,
	borderRadius: number,
	spotifyApi: SpotifyAPIService | null,
	cache: CacheService | null,
	localStorage: LocalStorageService | null,
	settings: SpotifyWidgetSettings
): void {
	plugin.registerMarkdownCodeBlockProcessor(
		'obsdget-quote',
		async (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
			await processSpotifyLyricsQuote(
				source,
				el,
				accentColor,
				backgroundColor,
				textColor,
				borderRadius,
				spotifyApi,
				cache,
				localStorage,
				settings
			);
		}
	);
}

async function processSpotifyLyricsQuote(
	source: string,
	container: HTMLElement,
	accentColor: string,
	backgroundColor: string,
	textColor: string,
	borderRadius: number,
	spotifyApi: SpotifyAPIService | null,
	cache: CacheService | null,
	localStorage: LocalStorageService | null,
	settings: SpotifyWidgetSettings
): Promise<void> {
	const data = parseCodeBlockContent(source);

	let quoteData: SpotifyLyricsQuoteData = {
		text: data.text || data.lyrics || '',
		songName: data.songName || data.song || data.title,
		artistName: data.artistName || data.artist,
		timestamp: data.timestamp || data.time,
		coverUrl: data.cover || data.coverUrl || data.image,
		color: data.color || accentColor,
		backgroundColor: data.backgroundColor || backgroundColor,
	};

	// Priority 1: Automatic search by song_name
	if ((data.song_name || data.songName) && spotifyApi) {
		const songName = data.song_name || data.songName;
		const artistName = data.artist_name || data.artistName || data.artist;

		// Check local storage first
		const cacheKey = `search:${songName}:${artistName || ''}`;
		let trackData = null;

		// Try cache
		if (cache) {
			trackData = cache.get(cacheKey);
		}

		// Fetch from API if not cached
		if (!trackData) {
			try {
				trackData = await spotifyApi.searchTrack(songName, artistName);
				
				if (trackData && cache) {
					cache.set(cacheKey, trackData);
				}

				// Save to local storage if enabled
				if (localStorage && trackData && trackData.trackId && settings.enableOfflineStorage && settings.autoDownloadCovers) {
					try {
						await localStorage.saveTrackData(trackData);
					} catch (error) {
						console.warn('Failed to save track to local storage:', error);
					}
				}
			} catch (error) {
				console.error('Failed to fetch track for lyrics quote:', error);
			}
		}

		if (trackData) {
			quoteData.songName = trackData.title;
			quoteData.artistName = trackData.artist;
			quoteData.coverUrl = trackData.coverUrl;
			quoteData.localCoverPath = trackData.localCoverPath;
			quoteData.trackId = trackData.trackId;
			quoteData.spotifyUrl = trackData.spotifyUrl;
		}
	}
	// Priority 2: Track ID or URL
	else if ((data.id || data.track || data.url) && spotifyApi) {
		const trackId = data.url 
			? extractSpotifyTrackId(data.url) 
			: (data.track || data.id);

		if (trackId) {
			// Check local storage first
			let trackData = null;

			if (localStorage && settings.enableOfflineStorage) {
				try {
					trackData = await localStorage.loadTrackData(trackId);
				} catch (error) {
					console.warn('Failed to load from local storage:', error);
				}
			}

			// Check cache
			if (!trackData && cache) {
				const cacheKey = `track:${trackId}`;
				trackData = cache.get(cacheKey);
			}

			// Fetch from API
			if (!trackData) {
				try {
					trackData = await spotifyApi.getTrackById(trackId);
					
					if (trackData) {
						// Save to cache
						if (cache) {
							cache.set(`track:${trackId}`, trackData);
						}

						// Save to local storage
						if (localStorage && settings.enableOfflineStorage && settings.autoDownloadCovers) {
							try {
								await localStorage.saveTrackData(trackData);
							} catch (error) {
								console.warn('Failed to save track to local storage:', error);
							}
						}
					}
				} catch (error) {
					console.error('Failed to fetch track for lyrics quote:', error);
				}
			}

			if (trackData) {
				quoteData.songName = trackData.title;
				quoteData.artistName = trackData.artist;
				quoteData.coverUrl = trackData.coverUrl;
				quoteData.localCoverPath = trackData.localCoverPath;
				quoteData.trackId = trackData.trackId;
				quoteData.spotifyUrl = trackData.spotifyUrl;
			}
		}
	}

	// Render the widget
	createLyricsQuoteWidget(quoteData, container, textColor, borderRadius);
}
