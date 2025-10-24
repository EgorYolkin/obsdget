import { SpotifyWidgetSettings } from './types';
import { SPOTIFY_GREEN, SPOTIFY_BLACK, SPOTIFY_WHITE, DEFAULT_CACHE_LIFETIME_MINUTES } from './utils/constants';

export const DEFAULT_SETTINGS: SpotifyWidgetSettings = {
	enableSpotifyAPI: false,
	spotifyClientId: '',
	spotifyClientSecret: '',
	
	enableCache: true,
	cacheLifetimeMinutes: DEFAULT_CACHE_LIFETIME_MINUTES,
	
	enableOfflineStorage: true,
	offlineStoragePath: 'obsdget',
	autoDownloadCovers: true,
	
	// Playback settings
	enablePlayback: true,
	playbackType: 'embed', // Default to embed widget
	embedTheme: 'dark',
	embedSize: 'compact',
	
	defaultAccentColor: SPOTIFY_GREEN,
	defaultBackgroundColor: SPOTIFY_BLACK,
	defaultTextColor: SPOTIFY_WHITE,
	widgetBorderRadius: 8,
	
	showPrivacyNotice: true,
};
