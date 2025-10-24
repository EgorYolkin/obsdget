import { App, PluginSettingTab, Setting } from 'obsidian';
import type SpotifyWidgetPlugin from '../main';

export class SpotifyWidgetSettingTab extends PluginSettingTab {
	plugin: SpotifyWidgetPlugin;

	constructor(app: App, plugin: SpotifyWidgetPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'Spotify Widget Settings' });

		// Styling settings
		containerEl.createEl('h3', { text: 'Widget styling' });

		new Setting(containerEl)
			.setName('Accent color')
			.setDesc('Default accent color for widgets (hex color code)')
			.addText(text => text
				.setPlaceholder('#1DB954')
				.setValue(this.plugin.settings.defaultAccentColor)
				.onChange(async (value) => {
					this.plugin.settings.defaultAccentColor = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Background color')
			.setDesc('Default background color for widgets')
			.addText(text => text
				.setPlaceholder('#191414')
				.setValue(this.plugin.settings.defaultBackgroundColor)
				.onChange(async (value) => {
					this.plugin.settings.defaultBackgroundColor = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Text color')
			.setDesc('Default text color for widgets')
			.addText(text => text
				.setPlaceholder('#FFFFFF')
				.setValue(this.plugin.settings.defaultTextColor)
				.onChange(async (value) => {
					this.plugin.settings.defaultTextColor = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Border radius')
			.setDesc('Corner roundness in pixels')
			.addSlider(slider => slider
				.setLimits(0, 20, 1)
				.setValue(this.plugin.settings.widgetBorderRadius)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.widgetBorderRadius = value;
					await this.plugin.saveSettings();
				}));

		// Spotify API settings
		containerEl.createEl('h3', { text: 'Spotify API (optional)' });
		
		const apiDesc = containerEl.createDiv({ cls: 'setting-item-description' });
		apiDesc.innerHTML = 
			'Enable Spotify API integration to automatically fetch track information. ' +
			'<strong>This is optional</strong> - you can use the plugin without API by entering song details manually. ' +
			'Get your credentials from <a href="https://developer.spotify.com/dashboard" target="_blank">Spotify Developer Dashboard</a>.';

		new Setting(containerEl)
			.setName('Enable Spotify API')
			.setDesc('Fetch track data automatically from Spotify')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableSpotifyAPI)
				.onChange(async (value) => {
					this.plugin.settings.enableSpotifyAPI = value;
					await this.plugin.saveSettings();
					this.display(); // Refresh to show/hide API fields
				}));

		if (this.plugin.settings.enableSpotifyAPI) {
			new Setting(containerEl)
				.setName('Client ID')
				.setDesc('Your Spotify application Client ID')
				.addText(text => text
					.setPlaceholder('Enter Client ID')
					.setValue(this.plugin.settings.spotifyClientId)
					.onChange(async (value) => {
						this.plugin.settings.spotifyClientId = value;
						await this.plugin.saveSettings();
					}));

			new Setting(containerEl)
				.setName('Client Secret')
				.setDesc('Your Spotify application Client Secret')
				.addText(text => {
					text.inputEl.type = 'password';
					text
						.setPlaceholder('Enter Client Secret')
						.setValue(this.plugin.settings.spotifyClientSecret)
						.onChange(async (value) => {
							this.plugin.settings.spotifyClientSecret = value;
							await this.plugin.saveSettings();
						});
				});

			// Usage example
			const usageExample = containerEl.createDiv({ cls: 'setting-item-description' });
			usageExample.style.marginTop = '16px';
			usageExample.style.padding = '12px';
			usageExample.style.backgroundColor = 'var(--background-secondary)';
			usageExample.style.borderRadius = '4px';
			usageExample.innerHTML = `
				<strong>💡 Usage with API enabled:</strong><br>
				Use <code>song_name</code> to automatically search for songs:
				<pre style="margin-top: 8px; padding: 8px; background: var(--background-primary); border-radius: 4px; font-size: 12px;">
\`\`\`spotify-song
song_name: Bohemian Rhapsody
artist_name: Queen
\`\`\`</pre>
			`;
		}

		// Cache settings
		containerEl.createEl('h3', { text: 'Cache' });

		new Setting(containerEl)
			.setName('Enable cache')
			.setDesc('Cache Spotify API responses to reduce requests')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableCache)
				.onChange(async (value) => {
					this.plugin.settings.enableCache = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Cache lifetime')
			.setDesc('How long to keep cached data (in minutes)')
			.addSlider(slider => slider
				.setLimits(5, 1440, 5)
				.setValue(this.plugin.settings.cacheLifetimeMinutes)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.cacheLifetimeMinutes = value;
					await this.plugin.saveSettings();
				}));

		// Playback settings
		containerEl.createEl('h3', { text: 'Music playback' });
		
		const playbackDesc = containerEl.createDiv({ cls: 'setting-item-description' });
		playbackDesc.innerHTML = 
			'Enable music playback directly in widgets. Choose between Spotify embed widget (works for all users) ' +
			'or Web Playback SDK (requires Spotify Premium and authentication).';

		new Setting(containerEl)
			.setName('Enable playback')
			.setDesc('Add music player to song widgets')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enablePlayback)
				.onChange(async (value) => {
					this.plugin.settings.enablePlayback = value;
					await this.plugin.saveSettings();
					this.display(); // Refresh to show/hide playback fields
				}));

		if (this.plugin.settings.enablePlayback) {
			new Setting(containerEl)
				.setName('Playback type')
				.setDesc('Choose how music is played in widgets')
				.addDropdown(dropdown => dropdown
					.addOption('embed', 'Spotify Embed Widget (recommended)')
					.addOption('sdk', 'Web Playback SDK (Premium required)')
					.addOption('none', 'No playback')
					.setValue(this.plugin.settings.playbackType)
					.onChange(async (value: 'embed' | 'sdk' | 'none') => {
						this.plugin.settings.playbackType = value;
						await this.plugin.saveSettings();
						this.display(); // Refresh to show/hide embed settings
					}));

			if (this.plugin.settings.playbackType === 'embed') {
				new Setting(containerEl)
					.setName('Embed theme')
					.setDesc('Visual theme for Spotify embed widget')
					.addDropdown(dropdown => dropdown
						.addOption('dark', 'Dark theme')
						.addOption('light', 'Light theme')
						.setValue(this.plugin.settings.embedTheme)
						.onChange(async (value: 'light' | 'dark') => {
							this.plugin.settings.embedTheme = value;
							await this.plugin.saveSettings();
						}));

				new Setting(containerEl)
					.setName('Embed size')
					.setDesc('Size of the embedded player')
					.addDropdown(dropdown => dropdown
						.addOption('compact', 'Compact (152px height)')
						.addOption('large', 'Large (380px height)')
						.setValue(this.plugin.settings.embedSize)
						.onChange(async (value: 'compact' | 'large') => {
							this.plugin.settings.embedSize = value;
							await this.plugin.saveSettings();
						}));
			}

			if (this.plugin.settings.playbackType === 'sdk') {
				const sdkWarning = containerEl.createDiv({ cls: 'setting-item-description' });
				sdkWarning.style.marginTop = '16px';
				sdkWarning.style.padding = '12px';
				sdkWarning.style.backgroundColor = '#ffa50020';
				sdkWarning.style.border = '1px solid #ffa500';
				sdkWarning.style.borderRadius = '4px';
				sdkWarning.innerHTML = `
					<strong>⚠️ Web Playback SDK Requirements:</strong><br>
					• Spotify Premium subscription required<br>
					• User must be logged into Spotify<br>
					• Works only in supported browsers (Chrome, Firefox, Safari)<br>
					• Requires additional authentication setup
				`;
			}
		}

		// Offline storage settings
		containerEl.createEl('h3', { text: 'Offline storage' });
		
		const offlineDesc = containerEl.createDiv({ cls: 'setting-item-description' });
		offlineDesc.innerHTML = 
			'Save track covers and metadata locally to your vault for offline viewing. ' +
			'Data is stored in a dedicated folder and can be viewed without internet connection.';

		new Setting(containerEl)
			.setName('Enable offline storage')
			.setDesc('Save track data locally in your vault')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableOfflineStorage)
				.onChange(async (value) => {
					this.plugin.settings.enableOfflineStorage = value;
					await this.plugin.saveSettings();
					this.display(); // Refresh to show/hide storage fields
				}));

		if (this.plugin.settings.enableOfflineStorage) {
			new Setting(containerEl)
				.setName('Storage folder')
				.setDesc('Folder name in your vault for storing track data (default: obsdget)')
				.addText(text => text
					.setPlaceholder('obsdget')
					.setValue(this.plugin.settings.offlineStoragePath)
					.onChange(async (value) => {
						this.plugin.settings.offlineStoragePath = value || 'obsdget';
						await this.plugin.saveSettings();
					}));

			new Setting(containerEl)
				.setName('Auto-download covers')
				.setDesc('Automatically download cover images when fetching tracks')
				.addToggle(toggle => toggle
					.setValue(this.plugin.settings.autoDownloadCovers)
					.onChange(async (value) => {
						this.plugin.settings.autoDownloadCovers = value;
						await this.plugin.saveSettings();
					}));

			// Show storage statistics
			if (this.plugin.localStorage) {
				this.plugin.localStorage.getStorageStats().then((stats: { totalTracks: number; totalSize: number }) => {
					const statsDiv = containerEl.createDiv({ cls: 'setting-item-description' });
					statsDiv.style.marginTop = '16px';
					statsDiv.style.padding = '12px';
					statsDiv.style.backgroundColor = 'var(--background-secondary)';
					statsDiv.style.borderRadius = '4px';
					statsDiv.innerHTML = `
						<strong>📊 Storage statistics:</strong><br>
						Tracks stored: ${stats.totalTracks}<br>
						Total size: ${(stats.totalSize / 1024 / 1024).toFixed(2)} MB<br>
						Location: <code>${this.plugin.settings.offlineStoragePath}/</code>
					`;
				}).catch(() => {
					// Silently fail if stats can't be loaded
				});
			}
		}
	}
}
