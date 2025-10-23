import { requestUrl, Notice } from 'obsidian';
import { SpotifyTrack, SpotifySearchResponse, SpotifyAuthResponse } from '../types';
import { SpotifySongData } from '../types';

export class SpotifyAPIService {
	private clientId: string;
	private clientSecret: string;
	private accessToken: string | null = null;
	private tokenExpiry: number | null = null;

	constructor(clientId: string, clientSecret: string) {
		this.clientId = clientId;
		this.clientSecret = clientSecret;
	}

	/**
	 * Authenticate with Spotify API using Client Credentials Flow
	 */
	private async authenticate(): Promise<void> {
		// Check if we have a valid token
		if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
			return;
		}

		if (!this.clientId || !this.clientSecret) {
			throw new Error('Spotify API credentials not configured. Please add Client ID and Client Secret in plugin settings.');
		}

		try {
			const credentials = btoa(`${this.clientId}:${this.clientSecret}`);
			
			const response = await requestUrl({
				url: 'https://accounts.spotify.com/api/token',
				method: 'POST',
				headers: {
					'Authorization': `Basic ${credentials}`,
					'Content-Type': 'application/x-www-form-urlencoded',
				},
				body: 'grant_type=client_credentials',
			});

			const data: SpotifyAuthResponse = response.json;
			this.accessToken = data.access_token;
			// Set expiry to 5 minutes before actual expiry for safety
			this.tokenExpiry = Date.now() + (data.expires_in - 300) * 1000;
		} catch (error) {
			console.error('Spotify authentication failed:', error);
			throw new Error('Failed to authenticate with Spotify API. Please check your credentials.');
		}
	}

	/**
	 * Search for a track by name and optionally artist
	 */
	async searchTrack(songName: string, artistName?: string): Promise<SpotifySongData | null> {
		try {
			await this.authenticate();

			// Build search query
			let query = `track:${songName}`;
			if (artistName) {
				query += ` artist:${artistName}`;
			}

			const searchUrl = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=1`;

			const response = await requestUrl({
				url: searchUrl,
				method: 'GET',
				headers: {
					'Authorization': `Bearer ${this.accessToken}`,
				},
			});

			const data: SpotifySearchResponse = response.json;

			if (!data.tracks || !data.tracks.items || data.tracks.items.length === 0) {
				new Notice(`No results found for "${songName}"${artistName ? ` by ${artistName}` : ''}`);
				return null;
			}

			const track = data.tracks.items[0];
			return this.convertTrackToSongData(track);
		} catch (error) {
			console.error('Spotify search failed:', error);
			new Notice('Failed to search Spotify. Please check your API credentials.');
			return null;
		}
	}

	/**
	 * Get track by Spotify track ID
	 */
	async getTrackById(trackId: string): Promise<SpotifySongData | null> {
		try {
			await this.authenticate();

			const response = await requestUrl({
				url: `https://api.spotify.com/v1/tracks/${trackId}`,
				method: 'GET',
				headers: {
					'Authorization': `Bearer ${this.accessToken}`,
				},
			});

			const track: SpotifyTrack = response.json;
			return this.convertTrackToSongData(track);
		} catch (error) {
			console.error('Failed to fetch track:', error);
			new Notice(`Failed to fetch track from Spotify`);
			return null;
		}
	}

	/**
	 * Convert Spotify track object to our SongData format
	 */
	private convertTrackToSongData(track: SpotifyTrack): SpotifySongData {
		const artists = track.artists.map((a: { name: string }) => a.name).join(', ');
		const coverUrl = track.album.images.length > 0 
			? track.album.images[0].url 
			: undefined;
		
		// Extract year from release date
		const year = track.album.release_date 
			? track.album.release_date.split('-')[0] 
			: undefined;

		// Format duration from ms to MM:SS
		const durationSeconds = Math.floor(track.duration_ms / 1000);
		const minutes = Math.floor(durationSeconds / 60);
		const seconds = durationSeconds % 60;
		const secondsStr = seconds < 10 ? `0${seconds}` : `${seconds}`;
		const duration = `${minutes}:${secondsStr}`;

		return {
			title: track.name,
			artist: artists,
			album: track.album.name,
			coverUrl: coverUrl,
			spotifyUrl: track.external_urls.spotify,
			duration: duration,
			year: year,
			trackId: track.id,
		};
	}

	/**
	 * Update credentials (useful when settings change)
	 */
	updateCredentials(clientId: string, clientSecret: string): void {
		this.clientId = clientId;
		this.clientSecret = clientSecret;
		// Invalidate current token to force re-authentication
		this.accessToken = null;
		this.tokenExpiry = null;
	}
}
