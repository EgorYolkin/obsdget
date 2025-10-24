import { SpotifyLyricsQuoteData } from '../../types';
import { escapeHtml, timestampToSeconds } from '../../utils/helpers';
import { SPOTIFY_GREEN, SPOTIFY_BLACK, SPOTIFY_WHITE } from '../../utils/constants';

export function createLyricsQuoteWidget(
	data: SpotifyLyricsQuoteData,
	container: HTMLElement,
	textColor: string = SPOTIFY_WHITE,
	borderRadius: number = 8,
	enablePlayback: boolean = false,
	playbackType: 'embed' | 'sdk' | 'none' = 'embed',
	embedTheme: 'light' | 'dark' = 'dark',
	embedSize: 'compact' | 'large' = 'compact'
): void {
	container.classList.add('obsdget-lq');
	
	// Main container styles
	container.style.position = 'relative';
	container.style.backgroundColor = data.backgroundColor || SPOTIFY_BLACK;
	container.style.color = textColor;
	container.style.borderRadius = `${borderRadius}px`;
	container.style.padding = '20px';
	container.style.width = '100%'; // Full width
	container.style.margin = '16px 0';
	container.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)';
	container.style.overflow = 'hidden';
	container.style.boxSizing = 'border-box'; // Include padding in width

	// Background blur effect with cover (if available)
	const coverUrl = data.localCoverPath || data.coverUrl;
	if (coverUrl) {
		const bgOverlay = document.createElement('div');
		bgOverlay.className = 'spotify-lyrics-bg';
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

	// Lyrics text - support multiline
	const lyricsText = document.createElement('div');
	lyricsText.className = 'spotify-lyrics-text';
	lyricsText.style.fontSize = '20px';
	lyricsText.style.fontWeight = '700';
	lyricsText.style.lineHeight = '1.4';
	lyricsText.style.marginBottom = '16px';
	lyricsText.style.color = textColor;
	lyricsText.style.whiteSpace = 'pre-wrap'; // Preserve line breaks
	lyricsText.textContent = data.quote;
	contentWrapper.appendChild(lyricsText);

	// Song info section (with play button and centered cover) - only show if playback is disabled
	if ((data.song || data.artist || data.timestamp || data.spotifyUrl) && (!enablePlayback || playbackType === 'none')) {
		const infoSection = document.createElement('div');
		infoSection.className = 'spotify-lyrics-info';
		infoSection.style.display = 'flex';
		infoSection.style.alignItems = 'center';
		infoSection.style.justifyContent = 'center';
		infoSection.style.gap = '20px';
		infoSection.style.paddingTop = '12px';
		infoSection.style.borderTop = `1px solid ${data.color || SPOTIFY_GREEN}33`;

		// Centered album cover (larger)
		if (coverUrl) {
			const coverContainer = document.createElement('div');
			coverContainer.style.flexShrink = '0';
			coverContainer.style.width = '64px';
			coverContainer.style.height = '64px';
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

			infoSection.appendChild(coverContainer);
		}

		// Text info (song/artist)
		const textInfo = document.createElement('div');
		textInfo.style.flex = '1';
		textInfo.style.minWidth = '0';
		textInfo.style.display = 'flex';
		textInfo.style.flexDirection = 'column';
		textInfo.style.justifyContent = 'center';

		// Song name
		if (data.song) {
			const songName = document.createElement('div');
			songName.className = 'spotify-lyrics-song';
			songName.style.fontSize = '16px';
			songName.style.fontWeight = '600';
			songName.style.color = textColor;
			songName.style.overflow = 'hidden';
			songName.style.textOverflow = 'ellipsis';
			songName.style.whiteSpace = 'nowrap';
			songName.textContent = data.song;
			textInfo.appendChild(songName);
		}

		// Artist name
		if (data.artist) {
			const artistName = document.createElement('div');
			artistName.className = 'spotify-lyrics-artist';
			artistName.style.fontSize = '13px';
			artistName.style.color = `${textColor}99`;
			artistName.style.overflow = 'hidden';
			artistName.style.textOverflow = 'ellipsis';
			artistName.style.whiteSpace = 'nowrap';
			artistName.textContent = data.artist;
			textInfo.appendChild(artistName);
		}

		infoSection.appendChild(textInfo);

		// Play button (Spotify link)
		if (data.spotifyUrl) {
			const playButton = document.createElement('a');
			playButton.href = data.spotifyUrl;
			playButton.target = '_blank';
			playButton.className = 'spotify-lyrics-play-button';
			playButton.style.flexShrink = '0';
			playButton.style.width = '40px';
			playButton.style.height = '40px';
			playButton.style.borderRadius = '50%';
			playButton.style.backgroundColor = data.color || SPOTIFY_GREEN;
			playButton.style.display = 'flex';
			playButton.style.alignItems = 'center';
			playButton.style.justifyContent = 'center';
			playButton.style.textDecoration = 'none';
			playButton.style.transition = 'transform 0.2s';
			playButton.style.cursor = 'pointer';
			playButton.style.marginLeft = '8px';

			// Play icon (triangle)
			playButton.innerHTML = `
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<path d="M3 2L13 8L3 14V2Z" fill="${SPOTIFY_BLACK}"/>
				</svg>
			`;

			playButton.addEventListener('mouseenter', () => {
				playButton.style.transform = 'scale(1.05)';
			});
			playButton.addEventListener('mouseleave', () => {
				playButton.style.transform = 'scale(1)';
			});

			infoSection.appendChild(playButton);
		}

		// Timestamp badge (clickable if spotifyUrl is available)
		if (data.timestamp) {
			let timestampUrl = data.spotifyUrl;
			if (timestampUrl && data.timestamp) {
				const seconds = timestampToSeconds(data.timestamp);
				timestampUrl = `${timestampUrl}#${seconds}`;
			}

			if (timestampUrl) {
				const timestampLink = document.createElement('a');
				timestampLink.href = timestampUrl;
				timestampLink.target = '_blank';
				timestampLink.rel = 'noopener noreferrer';
				timestampLink.className = 'spotify-lyrics-timestamp';
				timestampLink.style.flexShrink = '0';
				timestampLink.style.backgroundColor = data.color || SPOTIFY_GREEN;
				timestampLink.style.color = SPOTIFY_BLACK;
				timestampLink.style.padding = '4px 10px';
				timestampLink.style.borderRadius = '12px';
				timestampLink.style.fontSize = '13px';
				timestampLink.style.fontWeight = '600';
				timestampLink.style.textDecoration = 'none';
				timestampLink.style.cursor = 'pointer';
				timestampLink.style.transition = 'opacity 0.2s ease';
				timestampLink.textContent = `▶ ${data.timestamp}`;
				timestampLink.style.marginLeft = '8px';

				timestampLink.addEventListener('mouseenter', () => {
					timestampLink.style.opacity = '0.8';
				});
				timestampLink.addEventListener('mouseleave', () => {
					timestampLink.style.opacity = '1';
				});

				infoSection.appendChild(timestampLink);
			} else {
				const timestampBadge = document.createElement('div');
				timestampBadge.className = 'spotify-lyrics-timestamp';
				timestampBadge.style.flexShrink = '0';
				timestampBadge.style.backgroundColor = data.color || SPOTIFY_GREEN;
				timestampBadge.style.color = SPOTIFY_BLACK;
				timestampBadge.style.padding = '4px 10px';
				timestampBadge.style.borderRadius = '12px';
				timestampBadge.style.fontSize = '13px';
				timestampBadge.style.fontWeight = '600';
				timestampBadge.textContent = data.timestamp;
				timestampBadge.style.marginLeft = '8px';
				infoSection.appendChild(timestampBadge);
			}
		}

		contentWrapper.appendChild(infoSection);
	}

	// Playback section
	if (enablePlayback && playbackType !== 'none' && data.trackId) {
		const playbackSection = document.createElement('div');
		playbackSection.className = 'spotify-playback-section';
		// Remove margin and border when showing only embedded player
		if (playbackType === 'embed') {
			playbackSection.style.marginTop = '0';
			playbackSection.style.paddingTop = '0';
		} else {
			playbackSection.style.marginTop = '16px';
			playbackSection.style.paddingTop = '16px';
			playbackSection.style.borderTop = `1px solid ${data.color || SPOTIFY_GREEN}33`;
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
			playPauseButton.style.backgroundColor = data.color || SPOTIFY_GREEN;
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
			progressBar.style.backgroundColor = data.color || SPOTIFY_GREEN;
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
		}

		contentWrapper.appendChild(playbackSection);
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
