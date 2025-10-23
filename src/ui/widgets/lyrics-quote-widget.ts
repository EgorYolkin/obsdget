import { SpotifyLyricsQuoteData } from '../../types';
import { escapeHtml, timestampToSeconds } from '../../utils/helpers';
import { SPOTIFY_GREEN, SPOTIFY_BLACK, SPOTIFY_WHITE } from '../../utils/constants';

export function createLyricsQuoteWidget(
	data: SpotifyLyricsQuoteData,
	container: HTMLElement,
	textColor: string = SPOTIFY_WHITE,
	borderRadius: number = 8
): void {
	container.classList.add('spotify-lyrics-quote-widget');
	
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
	lyricsText.textContent = data.text;
	contentWrapper.appendChild(lyricsText);

	// Song info section
	if (data.songName || data.artistName || data.timestamp) {
		const infoSection = document.createElement('div');
		infoSection.className = 'spotify-lyrics-info';
		infoSection.style.display = 'flex';
		infoSection.style.alignItems = 'center';
		infoSection.style.gap = '12px';
		infoSection.style.paddingTop = '12px';
		infoSection.style.borderTop = `1px solid ${data.color || SPOTIFY_GREEN}33`;

		// Small album cover thumbnail
		if (coverUrl) {
			const thumbContainer = document.createElement('div');
			thumbContainer.style.flexShrink = '0';
			thumbContainer.style.width = '48px';
			thumbContainer.style.height = '48px';
			thumbContainer.style.borderRadius = '4px';
			thumbContainer.style.overflow = 'hidden';
			thumbContainer.style.backgroundColor = '#282828';

			const thumbImg = document.createElement('img');
			thumbImg.src = coverUrl;
			thumbImg.alt = 'Album cover';
			thumbImg.style.width = '100%';
			thumbImg.style.height = '100%';
			thumbImg.style.objectFit = 'cover';
			thumbImg.style.display = 'block';
			thumbContainer.appendChild(thumbImg);

			infoSection.appendChild(thumbContainer);
		}

		// Text info
		const textInfo = document.createElement('div');
		textInfo.style.flex = '1';
		textInfo.style.minWidth = '0';

		// Song name
		if (data.songName) {
			const songName = document.createElement('div');
			songName.className = 'spotify-lyrics-song';
			songName.style.fontSize = '14px';
			songName.style.fontWeight = '600';
			songName.style.color = textColor;
			songName.style.overflow = 'hidden';
			songName.style.textOverflow = 'ellipsis';
			songName.style.whiteSpace = 'nowrap';
			songName.textContent = data.songName;
			textInfo.appendChild(songName);
		}

		// Artist name
		if (data.artistName) {
			const artistName = document.createElement('div');
			artistName.className = 'spotify-lyrics-artist';
			artistName.style.fontSize = '12px';
			artistName.style.color = `${textColor}99`;
			artistName.style.overflow = 'hidden';
			artistName.style.textOverflow = 'ellipsis';
			artistName.style.whiteSpace = 'nowrap';
			artistName.textContent = data.artistName;
			textInfo.appendChild(artistName);
		}

		infoSection.appendChild(textInfo);

		// Timestamp badge (clickable if spotifyUrl is available)
		if (data.timestamp) {
			// Create timestamp URL with seek parameter if we have spotify URL
			let timestampUrl = data.spotifyUrl;
			if (timestampUrl && data.timestamp) {
				const seconds = timestampToSeconds(data.timestamp);
				// Add #time parameter for Spotify desktop app
				timestampUrl = `${timestampUrl}#${seconds}`;
			}

			if (timestampUrl) {
				// Clickable link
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
				
				// Hover effect
				timestampLink.addEventListener('mouseenter', () => {
					timestampLink.style.opacity = '0.8';
				});
				timestampLink.addEventListener('mouseleave', () => {
					timestampLink.style.opacity = '1';
				});
				
				infoSection.appendChild(timestampLink);
			} else {
				// Non-clickable badge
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
				infoSection.appendChild(timestampBadge);
			}
		}

		contentWrapper.appendChild(infoSection);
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
