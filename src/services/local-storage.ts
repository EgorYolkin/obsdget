import { App, TFile, TFolder, normalizePath, requestUrl } from 'obsidian';
import { SpotifySongData } from '../types';

export class LocalStorageService {
	private app: App;
	private storagePath: string;
	private enabled: boolean;
	private autoDownloadCovers: boolean;

	constructor(app: App, storagePath: string, enabled: boolean, autoDownloadCovers: boolean) {
		this.app = app;
		this.storagePath = storagePath;
		this.enabled = enabled;
		this.autoDownloadCovers = autoDownloadCovers;
	}

	/**
	 * Ensure storage folder exists
	 */
	private async ensureStorageFolder(): Promise<void> {
		const folderPath = normalizePath(this.storagePath);
		const folder = this.app.vault.getAbstractFileByPath(folderPath);
		
		if (!folder) {
			await this.app.vault.createFolder(folderPath);
		}
	}

	/**
	 * Create safe folder name from title and artist
	 */
	private createFolderName(title: string, artist: string): string {
		// Remove special characters and limit length
		const sanitize = (str: string) => str
			.replace(/[<>:"/\\|?*]/g, '') // Remove invalid filename chars
			.replace(/\s+/g, ' ') // Normalize spaces
			.trim()
			.substring(0, 50); // Limit length
		
		const safeName = `${sanitize(title)} - ${sanitize(artist)}`;
		return safeName;
	}

	/**
	 * Get track data folder path
	 */
	private getTrackFolderPath(trackId: string, title?: string, artist?: string): string {
		// Use human-readable name if available, otherwise use trackId
		const folderName = (title && artist) 
			? this.createFolderName(title, artist)
			: trackId;
		return normalizePath(`${this.storagePath}/${folderName}`);
	}

	/**
	 * Get track metadata file path
	 */
	private getTrackMetadataPath(trackId: string, title?: string, artist?: string): string {
		return normalizePath(`${this.getTrackFolderPath(trackId, title, artist)}/metadata.json`);
	}

	/**
	 * Get track cover file path
	 */
	private getTrackCoverPath(trackId: string, title?: string, artist?: string): string {
		return normalizePath(`${this.getTrackFolderPath(trackId, title, artist)}/cover.jpg`);
	}

	/**
	 * Save track data to local storage
	 */
	async saveTrackData(songData: SpotifySongData): Promise<void> {
		if (!this.enabled || !songData.trackId) {
			return;
		}

		try {
			await this.ensureStorageFolder();

			const trackId = songData.trackId;
			const trackFolderPath = this.getTrackFolderPath(trackId, songData.title, songData.artist);

			// Create track folder if it doesn't exist
			const trackFolder = this.app.vault.getAbstractFileByPath(trackFolderPath);
			if (!trackFolder) {
				await this.app.vault.createFolder(trackFolderPath);
			}

			// Save metadata
			const metadataPath = this.getTrackMetadataPath(trackId, songData.title, songData.artist);
			const metadata = {
				title: songData.title,
				artist: songData.artist,
				album: songData.album,
				spotifyUrl: songData.spotifyUrl,
				duration: songData.duration,
				year: songData.year,
				trackId: songData.trackId,
				savedAt: new Date().toISOString(),
				savedToFavoritesAt: songData.savedToFavoritesAt,
			};

			await this.app.vault.adapter.write(metadataPath, JSON.stringify(metadata, null, 2));

			// Download and save cover if enabled and URL exists
			if (this.autoDownloadCovers && songData.coverUrl) {
				await this.downloadCover(trackId, songData.coverUrl, songData.title, songData.artist);
			}
		} catch (error) {
			console.error('Failed to save track data locally:', error);
		}
	}

	/**
	 * Download and save cover image
	 */
	private async downloadCover(trackId: string, coverUrl: string, title?: string, artist?: string): Promise<void> {
		try {
			const coverPath = this.getTrackCoverPath(trackId, title, artist);
			
			// Check if cover already exists
			const existingCover = this.app.vault.getAbstractFileByPath(coverPath);
			if (existingCover) {
				return; // Already downloaded
			}

			// Download cover
			const response = await requestUrl({
				url: coverUrl,
				method: 'GET',
			});

			// Save as binary
			await this.app.vault.adapter.writeBinary(coverPath, response.arrayBuffer);
		} catch (error) {
			console.error('Failed to download cover:', error);
		}
	}

	/**
	 * Find track folder by scanning metadata files
	 */
	private async findTrackFolder(trackId: string): Promise<string | null> {
		try {
			const storageFolder = this.app.vault.getAbstractFileByPath(normalizePath(this.storagePath));
			
			if (!storageFolder || !(storageFolder instanceof TFolder)) {
				return null;
			}

			// Scan all subfolders
			for (const child of storageFolder.children) {
				if (child instanceof TFolder) {
					const metadataPath = normalizePath(`${child.path}/metadata.json`);
					const metadataFile = this.app.vault.getAbstractFileByPath(metadataPath);
					
					if (metadataFile instanceof TFile) {
						try {
							const content = await this.app.vault.read(metadataFile);
							const metadata = JSON.parse(content);
							
							if (metadata.trackId === trackId) {
								return child.path;
							}
						} catch (error) {
							// Skip invalid metadata files
							continue;
						}
					}
				}
			}
			
			return null;
		} catch (error) {
			console.error('Failed to find track folder:', error);
			return null;
		}
	}

	/**
	 * Load track data from local storage
	 */
	async loadTrackData(trackId: string): Promise<SpotifySongData | null> {
		if (!this.enabled) {
			return null;
		}

		try {
			// Find the actual folder (could be "Title - Artist" or trackId)
			const trackFolderPath = await this.findTrackFolder(trackId);
			
			if (!trackFolderPath) {
				return null;
			}

			const metadataPath = normalizePath(`${trackFolderPath}/metadata.json`);
			const metadataFile = this.app.vault.getAbstractFileByPath(metadataPath);

			if (!metadataFile || !(metadataFile instanceof TFile)) {
				return null;
			}

			const content = await this.app.vault.read(metadataFile);
			const metadata = JSON.parse(content);

			// Check if cover exists locally
			const coverPath = normalizePath(`${trackFolderPath}/cover.jpg`);
			const coverFile = this.app.vault.getAbstractFileByPath(coverPath);
			const localCoverPath = coverFile ? coverPath : undefined;

			return {
				title: metadata.title,
				artist: metadata.artist,
				album: metadata.album,
				spotifyUrl: metadata.spotifyUrl,
				duration: metadata.duration,
				year: metadata.year,
				trackId: metadata.trackId,
				localCoverPath: localCoverPath,
				coverUrl: metadata.coverUrl,
				savedToFavoritesAt: metadata.savedToFavoritesAt,
			};
		} catch (error) {
			console.error('Failed to load track data from local storage:', error);
			return null;
		}
	}

	/**
	 * Check if track exists in local storage
	 */
	async trackExists(trackId: string): Promise<boolean> {
		if (!this.enabled) {
			return false;
		}

		const trackFolder = await this.findTrackFolder(trackId);
		return trackFolder !== null;
	}

	/**
	 * Get local cover path for display in widget
	 */
	async getLocalCoverPath(trackId: string): Promise<string | null> {
		const trackFolder = await this.findTrackFolder(trackId);
		
		if (!trackFolder) {
			return null;
		}

		const coverPath = normalizePath(`${trackFolder}/cover.jpg`);
		const coverFile = this.app.vault.getAbstractFileByPath(coverPath);
		
		if (coverFile instanceof TFile) {
			return this.app.vault.getResourcePath(coverFile);
		}
		
		return null;
	}

	/**
	 * Update settings
	 */
	updateSettings(storagePath: string, enabled: boolean, autoDownloadCovers: boolean): void {
		this.storagePath = storagePath;
		this.enabled = enabled;
		this.autoDownloadCovers = autoDownloadCovers;
	}

	/**
	 * Get storage statistics
	 */
	async getStorageStats(): Promise<{ totalTracks: number; totalSize: number }> {
		if (!this.enabled) {
			return { totalTracks: 0, totalSize: 0 };
		}

		try {
			const folder = this.app.vault.getAbstractFileByPath(normalizePath(this.storagePath));
			
			if (!folder || !(folder instanceof TFolder)) {
				return { totalTracks: 0, totalSize: 0 };
			}

			let totalTracks = 0;
			let totalSize = 0;

			for (const child of folder.children) {
				if (child instanceof TFolder) {
					totalTracks++;
					// Count files in track folder
					for (const file of child.children) {
						if (file instanceof TFile) {
							totalSize += file.stat.size;
						}
					}
				}
			}

			return { totalTracks, totalSize };
		} catch (error) {
			console.error('Failed to get storage stats:', error);
			return { totalTracks: 0, totalSize: 0 };
		}
	}
}
