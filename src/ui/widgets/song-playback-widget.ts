import { SpotifySongData } from '../../types';
import { SPOTIFY_GREEN, SPOTIFY_BLACK, SPOTIFY_WHITE } from '../../utils/constants';

export function createSongPlaybackWidget(
	data: SpotifySongData,
	container: HTMLElement,
	accentColor: string = SPOTIFY_GREEN,
	backgroundColor: string = SPOTIFY_BLACK,
	textColor: string = SPOTIFY_WHITE,
	borderRadius: number = 8,
	playbackType: 'embed' | 'sdk' | 'none' = 'embed',
	embedTheme: 'light' | 'dark' = 'dark',
	embedSize: 'compact' | 'large' = 'compact'
): void {
	container.classList.add('obsdget-sp');
	
	// Main container styles
	container.style.position = 'relative';
	container.style.width = '100%';
	container.style.margin = '16px 0';
	container.style.overflow = 'hidden';
	container.style.boxSizing = 'border-box';
	
	// Only apply custom styling if playback is disabled
	if (playbackType === 'none') {
		container.style.backgroundColor = backgroundColor;
		container.style.color = textColor;
		container.style.borderRadius = `${borderRadius}px`;
		container.style.padding = '20px';
		container.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)';
	}

	// Background blur effect with cover (if available) - only show if playback is disabled
	const coverUrl = data.localCoverPath || data.coverUrl;
	if (coverUrl && playbackType === 'none') {
		const bgOverlay = document.createElement('div');
		bgOverlay.className = 'spotify-song-bg';
		bgOverlay.style.position = 'absolute';
		bgOverlay.style.top = '0';
		bgOverlay.style.left = '0';
		bgOverlay.style.right = '0';
		bgOverlay.style.bottom = '0';
		bgOverlay.style.backgroundImage = `url('${coverUrl}')`;
		bgOverlay.style.backgroundSize = 'cover';
		bgOverlay.style.backgroundPosition = 'center';
		bgOverlay.style.filter = 'blur(40px) brightness(0.3)';
		bgOverlay.style.opacity = '0.6';
		bgOverlay.style.zIndex = '0';
		container.appendChild(bgOverlay);
	}

	// Content wrapper (above background)
	const contentWrapper = document.createElement('div');
	contentWrapper.style.position = 'relative';
	contentWrapper.style.zIndex = '1';

	// Only show song info if playback is disabled
	if (playbackType === 'none') {
		// Header with song info
		const headerSection = document.createElement('div');
		headerSection.style.display = 'flex';
		headerSection.style.alignItems = 'center';
		headerSection.style.gap = '16px';
		headerSection.style.marginBottom = '20px';

		// Album cover
		if (coverUrl) {
			const coverContainer = document.createElement('div');
			coverContainer.style.flexShrink = '0';
			coverContainer.style.width = '80px';
			coverContainer.style.height = '80px';
			coverContainer.style.borderRadius = '8px';
			coverContainer.style.overflow = 'hidden';
			coverContainer.style.backgroundColor = '#282828';
			coverContainer.style.display = 'flex';
			coverContainer.style.alignItems = 'center';
			coverContainer.style.justifyContent = 'center';

			const coverImg = document.createElement('img');
			coverImg.src = coverUrl;
			coverImg.alt = 'Album cover';
			coverImg.style.width = '100%';
			coverImg.style.height = '100%';
			coverImg.style.objectFit = 'cover';
			coverImg.style.display = 'block';
			coverContainer.appendChild(coverImg);

			headerSection.appendChild(coverContainer);
		}

		// Song info
		const songInfo = document.createElement('div');
		songInfo.style.flex = '1';
		songInfo.style.minWidth = '0';

		// Song name
		if (data.song) {
			const songName = document.createElement('div');
			songName.className = 'spotify-song-name';
			songName.style.fontSize = '20px';
			songName.style.fontWeight = '700';
			songName.style.color = textColor;
			songName.style.marginBottom = '4px';
			songName.style.overflow = 'hidden';
			songName.style.textOverflow = 'ellipsis';
			songName.style.whiteSpace = 'nowrap';
			songName.textContent = data.song;
			songInfo.appendChild(songName);
		}

		// Artist name
		if (data.artist) {
			const artistName = document.createElement('div');
			artistName.className = 'spotify-song-artist';
			artistName.style.fontSize = '16px';
			artistName.style.color = `${textColor}99`;
			artistName.style.marginBottom = '4px';
			artistName.style.overflow = 'hidden';
			artistName.style.textOverflow = 'ellipsis';
			artistName.style.whiteSpace = 'nowrap';
			artistName.textContent = data.artist;
			songInfo.appendChild(artistName);
		}

		// Album name
		if (data.album) {
			const albumName = document.createElement('div');
			albumName.className = 'spotify-song-album';
			albumName.style.fontSize = '14px';
			albumName.style.color = `${textColor}66`;
			albumName.style.overflow = 'hidden';
			albumName.style.textOverflow = 'ellipsis';
			albumName.style.whiteSpace = 'nowrap';
			albumName.textContent = data.album;
			songInfo.appendChild(albumName);
		}

		headerSection.appendChild(songInfo);

		// Play button (Spotify link)
		if (data.spotifyUrl) {
			const playButton = document.createElement('a');
			playButton.href = data.spotifyUrl;
			playButton.target = '_blank';
			playButton.className = 'spotify-song-play-button';
			playButton.style.flexShrink = '0';
			playButton.style.width = '48px';
			playButton.style.height = '48px';
			playButton.style.borderRadius = '50%';
			playButton.style.backgroundColor = accentColor;
			playButton.style.display = 'flex';
			playButton.style.alignItems = 'center';
			playButton.style.justifyContent = 'center';
			playButton.style.textDecoration = 'none';
			playButton.style.transition = 'transform 0.2s';
			playButton.style.cursor = 'pointer';

			// Play icon (triangle)
			playButton.innerHTML = `
				<svg width="20" height="20" viewBox="0 0 16 16" fill="none">
					<path d="M3 2L13 8L3 14V2Z" fill="${SPOTIFY_BLACK}"/>
				</svg>
			`;

			playButton.addEventListener('mouseenter', () => {
				playButton.style.transform = 'scale(1.05)';
			});
			playButton.addEventListener('mouseleave', () => {
				playButton.style.transform = 'scale(1)';
			});

			headerSection.appendChild(playButton);
		}

		contentWrapper.appendChild(headerSection);
	}

	// Playback section
	if (playbackType !== 'none' && data.trackId) {
		const playbackSection = document.createElement('div');
		playbackSection.className = 'spotify-playback-section';
		// Remove margin and border when showing only embedded player
		if (playbackType === 'embed') {
			playbackSection.style.marginTop = '0';
			playbackSection.style.paddingTop = '0';
		} else {
			playbackSection.style.marginTop = '16px';
			playbackSection.style.paddingTop = '16px';
			playbackSection.style.borderTop = `1px solid ${accentColor}33`;
		}

		if (playbackType === 'embed') {
			// Spotify Embed Widget
			const embedContainer = document.createElement('div');
			embedContainer.style.width = '100%';
			embedContainer.style.height = embedSize === 'large' ? '380px' : '152px';
			embedContainer.style.borderRadius = '8px';
			embedContainer.style.overflow = 'hidden';

			const iframe = document.createElement('iframe');
			iframe.src = `https://open.spotify.com/embed/track/${data.trackId}?utm_source=generator&theme=${embedTheme}`;
			iframe.width = '100%';
			iframe.height = '100%';
			iframe.frameBorder = '0';
			iframe.setAttribute('allowTransparency', 'true');
			iframe.allow = 'encrypted-media';
			iframe.style.border = 'none';
			iframe.style.borderRadius = '8px';

			embedContainer.appendChild(iframe);
			playbackSection.appendChild(embedContainer);
		} else if (playbackType === 'sdk') {
			// Web Playback SDK (requires Premium and authentication)
			const sdkContainer = document.createElement('div');
			sdkContainer.className = 'spotify-sdk-container';
			sdkContainer.style.width = '100%';
			sdkContainer.style.height = '80px';
			sdkContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
			sdkContainer.style.borderRadius = '8px';
			sdkContainer.style.padding = '16px';
			sdkContainer.style.display = 'flex';
			sdkContainer.style.alignItems = 'center';
			sdkContainer.style.gap = '16px';

			// Play/Pause button
			const playPauseButton = document.createElement('button');
			playPauseButton.className = 'spotify-sdk-play-pause';
			playPauseButton.style.width = '48px';
			playPauseButton.style.height = '48px';
			playPauseButton.style.borderRadius = '50%';
			playPauseButton.style.backgroundColor = accentColor;
			playPauseButton.style.border = 'none';
			playPauseButton.style.cursor = 'pointer';
			playPauseButton.style.display = 'flex';
			playPauseButton.style.alignItems = 'center';
			playPauseButton.style.justifyContent = 'center';
			playPauseButton.innerHTML = `
				<svg width="20" height="20" viewBox="0 0 16 16" fill="none">
					<path d="M3 2L13 8L3 14V2Z" fill="${SPOTIFY_BLACK}"/>
				</svg>
			`;

			// Progress bar
			const progressContainer = document.createElement('div');
			progressContainer.style.flex = '1';
			progressContainer.style.height = '4px';
			progressContainer.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
			progressContainer.style.borderRadius = '2px';
			progressContainer.style.cursor = 'pointer';
			progressContainer.style.position = 'relative';

			const progressBar = document.createElement('div');
			progressBar.className = 'spotify-sdk-progress';
			progressBar.style.height = '100%';
			progressBar.style.backgroundColor = accentColor;
			progressBar.style.borderRadius = '2px';
			progressBar.style.width = '0%';
			progressBar.style.transition = 'width 0.1s';

			progressContainer.appendChild(progressBar);
			sdkContainer.appendChild(playPauseButton);
			sdkContainer.appendChild(progressContainer);

			// Time display
			const timeDisplay = document.createElement('div');
			timeDisplay.className = 'spotify-sdk-time';
			timeDisplay.style.color = textColor;
			timeDisplay.style.fontSize = '12px';
			timeDisplay.style.fontWeight = '500';
			timeDisplay.textContent = '0:00 / 0:00';
			sdkContainer.appendChild(timeDisplay);

			playbackSection.appendChild(sdkContainer);

			// Note: Web Playback SDK requires additional setup and authentication
			// This is a placeholder UI - actual implementation would require:
			// 1. Loading the SDK script
			// 2. User authentication with Spotify
			// 3. Device registration
			// 4. Track playback control
		}

		contentWrapper.appendChild(playbackSection);
	}

	// Metadata section - only show if playback is disabled
	if (playbackType === 'none') {
		const metadataSection = document.createElement('div');
		metadataSection.className = 'spotify-song-metadata';
		metadataSection.style.display = 'flex';
		metadataSection.style.gap = '16px';
		metadataSection.style.marginTop = '16px';
		metadataSection.style.paddingTop = '16px';
		metadataSection.style.borderTop = `1px solid ${accentColor}33`;
		metadataSection.style.fontSize = '12px';
		metadataSection.style.color = `${textColor}66`;

		if (data.duration) {
			const duration = document.createElement('div');
			duration.textContent = `⏱️ ${data.duration}`;
			metadataSection.appendChild(duration);
		}

		if (data.year) {
			const year = document.createElement('div');
			year.textContent = `📅 ${data.year}`;
			metadataSection.appendChild(year);
		}

		if (data.savedToFavoritesAt) {
			const savedDate = new Date(data.savedToFavoritesAt).toLocaleDateString();
			const saved = document.createElement('div');
			saved.textContent = `💾 Saved ${savedDate}`;
			metadataSection.appendChild(saved);
		}

		contentWrapper.appendChild(metadataSection);
	}
	container.appendChild(contentWrapper);

	// Hover effect
	container.style.transition = 'transform 0.2s ease, box-shadow 0.2s ease';
	container.addEventListener('mouseenter', () => {
		container.style.transform = 'translateY(-2px)';
		container.style.boxShadow = '0 12px 32px rgba(0, 0, 0, 0.5)';
	});
	container.addEventListener('mouseleave', () => {
		container.style.transform = 'translateY(0)';
		container.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)';
	});
}
