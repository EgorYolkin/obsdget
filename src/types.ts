export interface SpotifyWidgetSettings {
	// Spotify API settings (optional)
	enableSpotifyAPI: boolean;
	spotifyClientId: string;
	spotifyClientSecret: string;
	
	// Cache settings
	enableCache: boolean;
	cacheLifetimeMinutes: number;
	
	// Offline storage settings
	enableOfflineStorage: boolean;
	offlineStoragePath: string;
	autoDownloadCovers: boolean;
	
	// Default styling
	defaultAccentColor: string;
	defaultBackgroundColor: string;
	defaultTextColor: string;
	widgetBorderRadius: number;
	
	// Privacy
	showPrivacyNotice: boolean;
}

export interface SpotifySongData {
	title: string;
	artist: string;
	album?: string;
	coverUrl?: string;
	localCoverPath?: string;
	spotifyUrl?: string;
	duration?: string;
	year?: string;
	trackId?: string;
	savedToFavoritesAt?: string; // ISO date when user saved to favorites
}

export interface SpotifyQuoteData {
	text: string;
	author?: string;
	source?: string;
	color?: string;
	backgroundColor?: string;
}

// Spotify-style lyrics quote data
export interface SpotifyLyricsQuoteData {
	text: string;
	songName?: string;
	artistName?: string;
	timestamp?: string; // e.g., "0:45" or "1:23"
	coverUrl?: string;
	localCoverPath?: string;
	spotifyUrl?: string; // Spotify track URL
	color?: string;
	backgroundColor?: string;
	// API search parameters
	song_name?: string;
	artist_name?: string;
	trackId?: string;
}

export interface SpotifyTrackResponse {
	id: string;
	name: string;
	artists: Array<{ name: string }>;
	album: {
		name: string;
		images: Array<{ url: string; height: number; width: number }>;
		release_date: string;
	};
	duration_ms: number;
	external_urls: {
		spotify: string;
	};
}

// Alias for consistency
export type SpotifyTrack = SpotifyTrackResponse;

export interface SpotifySearchResponse {
	tracks: {
		items: SpotifyTrack[];
		total: number;
	};
}

export interface SpotifyAuthResponse {
	access_token: string;
	token_type: string;
	expires_in: number;
}
