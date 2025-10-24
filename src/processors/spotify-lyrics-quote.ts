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
		quote: data.quote || data.text || '',
		song: data.song,
		artist: data.artist,
		timestamp: data.timestamp || data.time,
		coverUrl: data.cover || data.coverUrl || data.image,
		color: data.color || accentColor,
		backgroundColor: data.backgroundColor || backgroundColor,
	};

	// Priority 1: Automatic search by song_name (offline-first, always check cache/local before API)
	if (data.song) {
		const song = data.song;
		const artist = data.artist;
		const cacheKey = `search:${song}:${artist || ''}`;
		let trackData = null;

		// 1. Try local storage (if enabled)
		if (localStorage && settings.enableOfflineStorage) {
			try {
				// Use Obsidian types directly
				const { TFolder, TFile, normalizePath } = await import('obsidian');
				const storagePath = localStorage['storagePath'] || settings.offlineStoragePath;
				const app = localStorage['app'];
				const storageFolder = app.vault.getAbstractFileByPath(normalizePath(storagePath));
				if (storageFolder && storageFolder instanceof TFolder) {
					for (const child of storageFolder.children) {
						if (child instanceof TFolder) {
							const metadataPath = normalizePath(`${child.path}/metadata.json`);
							const metadataFile = app.vault.getAbstractFileByPath(metadataPath);
							if (metadataFile && metadataFile instanceof TFile) {
								try {
									const content = await app.vault.read(metadataFile);
									const metadata = JSON.parse(content);
									if (
										metadata.song && metadata.song.toLowerCase() === song.toLowerCase() &&
										(!artist || (metadata.artist && metadata.artist.toLowerCase() === artist.toLowerCase()))
									) {
										trackData = {
											song: metadata.song,
											artist: metadata.artist,
											album: metadata.album,
											coverUrl: metadata.coverUrl,
											localCoverPath: `${child.path}/cover.jpg`,
											spotifyUrl: metadata.spotifyUrl,
											duration: metadata.duration,
											year: metadata.year,
											trackId: metadata.trackId,
											savedToFavoritesAt: metadata.savedToFavoritesAt,
										};
										break;
									}
								} catch (error) {
									// Ignore parse errors
								}
							}
						}
					}
				}
			} catch (error) {
				// Ignore
			}
		}

		// 2. Try cache
		if (cache) {
			trackData = cache.get(cacheKey);
		}

		// 3. Try API if not found and API is configured
		if (!trackData && spotifyApi) {
			try {
				trackData = await spotifyApi.searchTrack(song, artist);
				if (trackData && cache) {
					cache.set(cacheKey, trackData);
				}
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
			quoteData.song = trackData.song;
			quoteData.artist = trackData.artist;
			quoteData.coverUrl = trackData.coverUrl;
			quoteData.localCoverPath = trackData.localCoverPath;
			quoteData.trackId = trackData.trackId;
			quoteData.spotifyUrl = trackData.spotifyUrl;
		}
	}
	// Priority 2: Track ID or URL (offline-first, always check local/cache before API)
	else if (data.id || data.track || data.url) {
		const trackId = data.url 
			? extractSpotifyTrackId(data.url) 
			: (data.track || data.id);

		if (trackId) {
			let trackData = null;

			// 1. Try local storage (if enabled)
			if (localStorage && settings.enableOfflineStorage) {
				try {
					trackData = await localStorage.loadTrackData(trackId);
				} catch (error) {
					console.warn('Failed to load from local storage:', error);
				}
			}

			// 2. Try cache
			if (!trackData && cache) {
				const cacheKey = `track:${trackId}`;
				trackData = cache.get(cacheKey);
			}

			// 3. Try API if not found and API is configured
			if (!trackData && spotifyApi) {
				try {
					trackData = await spotifyApi.getTrackById(trackId);
					if (trackData) {
						if (cache) {
							cache.set(`track:${trackId}`, trackData);
						}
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
				quoteData.song = trackData.song;
				quoteData.artist = trackData.artist;
				quoteData.coverUrl = trackData.coverUrl;
				quoteData.localCoverPath = trackData.localCoverPath;
				quoteData.trackId = trackData.trackId;
				quoteData.spotifyUrl = trackData.spotifyUrl;
			}
		}
	}

	// Render the widget
	createLyricsQuoteWidget(
		quoteData, 
		container, 
		textColor, 
		borderRadius,
		settings.enablePlayback,
		settings.playbackType,
		settings.embedTheme,
		settings.embedSize
	);
}
