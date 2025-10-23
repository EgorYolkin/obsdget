import { Plugin } from 'obsidian';
import { SpotifyWidgetSettings } from './types';
import { DEFAULT_SETTINGS } from './settings';
import { SpotifyWidgetSettingTab } from './ui/settings-tab';
import { registerSpotifyQuoteProcessor } from './processors/spotify-quote';
import { registerSpotifySongProcessor } from './processors/spotify-song';
import { registerSpotifyLyricsQuoteProcessor } from './processors/spotify-lyrics-quote';
import { SpotifyAPIService } from './services/spotify-api';
import { CacheService } from './services/cache';
import { LocalStorageService } from './services/local-storage';

export default class SpotifyWidgetPlugin extends Plugin {
	settings: SpotifyWidgetSettings;
	spotifyApi: SpotifyAPIService | null = null;
	cache: CacheService | null = null;
	localStorage: LocalStorageService | null = null;

	async onload() {
		await this.loadSettings();

		// Initialize services
		this.initializeServices();

		// Register code block processors
		registerSpotifyQuoteProcessor(
			this,
			this.settings.defaultAccentColor,
			this.settings.defaultBackgroundColor,
			this.settings.defaultTextColor
		);

		registerSpotifySongProcessor(
			this,
			this.settings.defaultAccentColor,
			this.settings.defaultBackgroundColor,
			this.settings.defaultTextColor,
			this.settings.widgetBorderRadius,
			this.spotifyApi,
			this.cache,
			this.localStorage,
			this.settings
		);

		registerSpotifyLyricsQuoteProcessor(
			this,
			this.settings.defaultAccentColor,
			this.settings.defaultBackgroundColor,
			this.settings.defaultTextColor,
			this.settings.widgetBorderRadius,
			this.spotifyApi,
			this.cache,
			this.localStorage,
			this.settings
		);

		// Add settings tab
		this.addSettingTab(new SpotifyWidgetSettingTab(this.app, this));
	}

	initializeServices(): void {
		// Initialize cache if enabled
		if (this.settings.enableCache) {
			const cacheLifetimeHours = this.settings.cacheLifetimeMinutes / 60;
			this.cache = new CacheService(cacheLifetimeHours);
		}

		// Initialize local storage if enabled
		if (this.settings.enableOfflineStorage) {
			this.localStorage = new LocalStorageService(
				this.app,
				this.settings.offlineStoragePath,
				this.settings.enableOfflineStorage,
				this.settings.autoDownloadCovers
			);
		}

		// Initialize Spotify API if enabled and configured
		if (this.settings.enableSpotifyAPI && 
		    this.settings.spotifyClientId && 
		    this.settings.spotifyClientSecret) {
			this.spotifyApi = new SpotifyAPIService(
				this.settings.spotifyClientId,
				this.settings.spotifyClientSecret
			);
		}
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
		// Reinitialize services when settings change
		this.initializeServices();
	}
}
