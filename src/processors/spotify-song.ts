import { MarkdownPostProcessorContext } from 'obsidian';
import { SpotifySongData, SpotifyWidgetSettings } from '../types';
import { parseCodeBlockContent, extractSpotifyTrackId } from '../utils/helpers';
import { createSongWidget } from '../ui/widgets/song-widget';
import { SpotifyAPIService } from '../services/spotify-api';
import { CacheService } from '../services/cache';
import { LocalStorageService } from '../services/local-storage';

export function registerSpotifySongProcessor(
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
		'obsdget',
		async (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
			await processSpotifySong(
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
}async function processSpotifySong(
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

	let songData: SpotifySongData | null = null;

	// Priority 1: Check if song_name is provided for automatic search
	if (data.song_name || data.songName) {
		const songName = data.song_name || data.songName;
		const artistName = data.artist_name || data.artistName || data.artist;

		if (!spotifyApi) {
			showApiNotConfiguredError(container, songName, artistName);
			return;
		}

		// Check cache first
		const cacheKey = `search:${songName}${artistName ? `:${artistName}` : ''}`;
		if (cache) {
			const cachedData = cache.get(cacheKey);
			if (cachedData) {
				songData = cachedData;
			}
		}

		// If not in cache, fetch from API
		if (!songData) {
			showLoadingMessage(container, songName, artistName);
			
			try {
				songData = await spotifyApi.searchTrack(songName, artistName);
				
				if (songData) {
					// Save to memory cache
					if (cache) {
						cache.set(cacheKey, songData);
					}
					
					// Save to local storage if enabled
					if (localStorage && songData.trackId && settings.enableOfflineStorage && settings.autoDownloadCovers) {
						try {
							await localStorage.saveTrackData(songData);
						} catch (error) {
							console.warn('Failed to save track to local storage:', error);
						}
					}
				}
			} catch (error) {
				showApiError(container, error);
				return;
			}

			// Clear loading message
			container.empty();
		}

		if (!songData) {
			showNoResultsError(container, songName, artistName);
			return;
		}
	}
	// Priority 2: Check for Spotify track ID or URL
	else if (data.url || data.track || data.id) {
		const trackId = data.url 
			? extractSpotifyTrackId(data.url) 
			: (data.track || data.id);

		if (trackId && spotifyApi) {
			// Priority 2.1: Check local storage first (offline-first)
			if (localStorage && settings.enableOfflineStorage) {
				try {
					const localData = await localStorage.loadTrackData(trackId);
					if (localData) {
						songData = localData;
					}
				} catch (error) {
					console.warn('Failed to load from local storage:', error);
				}
			}

			// Priority 2.2: Check memory cache
			if (!songData) {
				const cacheKey = `track:${trackId}`;
				if (cache) {
					const cachedData = cache.get(cacheKey);
					if (cachedData) {
						songData = cachedData;
					}
				}
			}

			// Priority 2.3: Fetch from API
			if (!songData) {
				showLoadingMessage(container, `Track ID: ${trackId}`);
				
				try {
					songData = await spotifyApi.getTrackById(trackId);
					
					if (songData) {
						// Save to memory cache
						const cacheKey = `track:${trackId}`;
						if (cache) {
							cache.set(cacheKey, songData);
						}
						
						// Save to local storage if enabled
						if (localStorage && settings.enableOfflineStorage && settings.autoDownloadCovers) {
							try {
								await localStorage.saveTrackData(songData);
							} catch (error) {
								console.warn('Failed to save track to local storage:', error);
							}
						}
					}
				} catch (error) {
					showApiError(container, error);
					return;
				}

				container.empty();
			}

			if (!songData) {
				showNoResultsError(container, `Track ID: ${trackId}`);
				return;
			}
		} else if (trackId && !spotifyApi) {
			showApiNotConfiguredError(container, undefined, undefined, trackId);
			return;
		}
	}
	// Priority 3: Manual data entry
	else if (data.title && data.artist) {
		songData = {
			title: data.title,
			artist: data.artist,
			album: data.album,
			coverUrl: data.cover || data.coverUrl || data.image,
			spotifyUrl: data.url || data.spotifyUrl,
			duration: data.duration,
			year: data.year,
		};
	}
	// No valid data provided
	else {
		showUsageError(container);
		return;
	}

	// Render the widget
	if (songData) {
		createSongWidget(songData, container, accentColor, backgroundColor, textColor, borderRadius);
	}
}

function showLoadingMessage(container: HTMLElement, songName: string, artistName?: string): void {
	const loadingDiv = document.createElement('div');
	loadingDiv.style.padding = '16px';
	loadingDiv.style.textAlign = 'center';
	loadingDiv.style.opacity = '0.7';
	loadingDiv.innerHTML = `
		<div style="margin-bottom: 8px;">🔍 Searching Spotify...</div>
		<div style="font-size: 13px;">${songName}${artistName ? ` by ${artistName}` : ''}</div>
	`;
	container.appendChild(loadingDiv);
}

function showApiNotConfiguredError(container: HTMLElement, songName?: string, artistName?: string, trackId?: string): void {
	const errorDiv = document.createElement('div');
	errorDiv.style.padding = '12px';
	errorDiv.style.backgroundColor = '#ffa50050';
	errorDiv.style.borderRadius = '4px';
	errorDiv.style.border = '1px solid #ffa500';
	
	let message = '⚠️ <strong>Spotify API not configured</strong><br><br>';
	
	if (songName) {
		message += `Trying to search: <strong>${songName}</strong>${artistName ? ` by ${artistName}` : ''}<br><br>`;
	} else if (trackId) {
		message += `Track ID detected: <code>${trackId}</code><br><br>`;
	}
	
	message += `
		To enable automatic search:
		<ol style="margin: 8px 0; padding-left: 20px;">
			<li>Go to <strong>Settings → Spotify Widget</strong></li>
			<li>Enable <strong>Spotify API</strong></li>
			<li>Add your Client ID and Client Secret from 
				<a href="https://developer.spotify.com/dashboard" target="_blank">Spotify Developer Dashboard</a>
			</li>
		</ol>
		Or provide song details manually:
		<pre style="margin-top: 8px; padding: 8px; background: rgba(0,0,0,0.2); border-radius: 4px; font-size: 11px;">title: Song Name
artist: Artist Name
album: Album Name
cover: https://image-url.com</pre>
	`;
	
	errorDiv.innerHTML = message;
	container.appendChild(errorDiv);
}

function showApiError(container: HTMLElement, error: any): void {
	const errorDiv = document.createElement('div');
	errorDiv.style.padding = '12px';
	errorDiv.style.backgroundColor = '#ff6b6b50';
	errorDiv.style.borderRadius = '4px';
	errorDiv.style.border = '1px solid #ff6b6b';
	errorDiv.innerHTML = `
		<div style="font-weight: bold; margin-bottom: 4px;">❌ Spotify API Error</div>
		<div style="font-size: 12px;">${error.message || 'Failed to fetch from Spotify'}</div>
	`;
	container.appendChild(errorDiv);
}

function showNoResultsError(container: HTMLElement, query: string, artistName?: string): void {
	const errorDiv = document.createElement('div');
	errorDiv.style.padding = '12px';
	errorDiv.style.backgroundColor = '#ff6b6b50';
	errorDiv.style.borderRadius = '4px';
	errorDiv.style.border = '1px solid #ff6b6b';
	errorDiv.innerHTML = `
		<div style="font-weight: bold; margin-bottom: 4px;">❌ No results found</div>
		<div style="font-size: 12px;">Could not find: <strong>${query}</strong>${artistName ? ` by ${artistName}` : ''}</div>
	`;
	container.appendChild(errorDiv);
}

function showUsageError(container: HTMLElement): void {
	const errorDiv = document.createElement('div');
	errorDiv.style.padding = '12px';
	errorDiv.style.backgroundColor = '#ff6b6b50';
	errorDiv.style.borderRadius = '4px';
	errorDiv.style.border = '1px solid #ff6b6b';
	errorDiv.innerHTML = `
		<div style="font-weight: bold; margin-bottom: 8px;">❌ Invalid song widget syntax</div>
		<div style="font-size: 13px; margin-bottom: 8px;">Use one of the following formats:</div>
		
		<strong>Option 1: Automatic search (requires Spotify API)</strong>
		<pre style="padding: 8px; background: rgba(0,0,0,0.2); border-radius: 4px; font-size: 11px; margin: 4px 0;">song_name: Song Title
artist_name: Artist Name (optional)</pre>
		
		<strong>Option 2: Manual entry</strong>
		<pre style="padding: 8px; background: rgba(0,0,0,0.2); border-radius: 4px; font-size: 11px; margin: 4px 0;">title: Song Title
artist: Artist Name</pre>
		
		<strong>Option 3: Spotify URL/ID</strong>
		<pre style="padding: 8px; background: rgba(0,0,0,0.2); border-radius: 4px; font-size: 11px; margin: 4px 0;">url: https://open.spotify.com/track/...</pre>
	`;
	container.appendChild(errorDiv);
}
