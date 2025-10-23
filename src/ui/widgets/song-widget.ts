import { SpotifySongData } from '../../types';
import { escapeHtml } from '../../utils/helpers';
import { SPOTIFY_GREEN, SPOTIFY_BLACK, SPOTIFY_WHITE } from '../../utils/constants';

export function createSongWidget(
	data: SpotifySongData,
	container: HTMLElement,
	accentColor: string = SPOTIFY_GREEN,
	backgroundColor: string = SPOTIFY_BLACK,
	textColor: string = SPOTIFY_WHITE,
	borderRadius: number = 8
): void {
	container.classList.add('spotify-song-widget');
	
	// Main container styles
	container.style.backgroundColor = backgroundColor;
	container.style.color = textColor;
	container.style.borderRadius = `${borderRadius}px`;
	container.style.padding = '16px';
	container.style.width = '100%'; // Full width
	container.style.margin = '16px 0';
	container.style.display = 'flex';
	container.style.gap = '16px';
	container.style.alignItems = 'center';
	container.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
	container.style.boxSizing = 'border-box'; // Include padding in width

	// Album cover section
	const coverUrl = data.localCoverPath || data.coverUrl;
	if (coverUrl) {
		const coverContainer = document.createElement('div');
		coverContainer.className = 'spotify-song-cover';
		coverContainer.style.flexShrink = '0';
		coverContainer.style.width = '80px';
		coverContainer.style.height = '80px';
		coverContainer.style.borderRadius = '4px';
		coverContainer.style.overflow = 'hidden';
		coverContainer.style.backgroundColor = '#282828';
		coverContainer.style.alignSelf = 'center'; // Center align the cover

		const coverImg = document.createElement('img');
		coverImg.src = coverUrl;
		coverImg.alt = `${data.title} cover`;
		coverImg.style.width = '100%';
		coverImg.style.height = '100%';
		coverImg.style.objectFit = 'cover';
		coverImg.style.display = 'block'; // Remove inline spacing
		coverContainer.appendChild(coverImg);
		
		container.appendChild(coverContainer);
	}

	// Song info section
	const infoContainer = document.createElement('div');
	infoContainer.className = 'spotify-song-info';
	infoContainer.style.flex = '1';
	infoContainer.style.minWidth = '0';
	infoContainer.style.display = 'flex';
	infoContainer.style.flexDirection = 'column';
	infoContainer.style.gap = '4px';
	infoContainer.style.justifyContent = 'center'; // Center content vertically

	// Song title
	const titleElement = document.createElement('div');
	titleElement.className = 'spotify-song-title';
	titleElement.style.fontSize = '16px';
	titleElement.style.fontWeight = 'bold';
	titleElement.style.overflow = 'hidden';
	titleElement.style.textOverflow = 'ellipsis';
	titleElement.style.whiteSpace = 'nowrap';
	titleElement.textContent = escapeHtml(data.title);
	infoContainer.appendChild(titleElement);

	// Artist name
	const artistElement = document.createElement('div');
	artistElement.className = 'spotify-song-artist';
	artistElement.style.fontSize = '14px';
	artistElement.style.opacity = '0.8';
	artistElement.style.overflow = 'hidden';
	artistElement.style.textOverflow = 'ellipsis';
	artistElement.style.whiteSpace = 'nowrap';
	artistElement.textContent = escapeHtml(data.artist);
	infoContainer.appendChild(artistElement);

	// Album name (if provided)
	if (data.album) {
		const albumElement = document.createElement('div');
		albumElement.className = 'spotify-song-album';
		albumElement.style.fontSize = '12px';
		albumElement.style.opacity = '0.6';
		albumElement.style.overflow = 'hidden';
		albumElement.style.textOverflow = 'ellipsis';
		albumElement.style.whiteSpace = 'nowrap';
		albumElement.textContent = escapeHtml(data.album);
		infoContainer.appendChild(albumElement);
	}

	// Metadata row (duration, year, saved date)
	if (data.duration || data.year || data.savedToFavoritesAt) {
		const metadataElement = document.createElement('div');
		metadataElement.className = 'spotify-song-metadata';
		metadataElement.style.fontSize = '11px';
		metadataElement.style.opacity = '0.5';
		metadataElement.style.marginTop = '4px';
		
		const metadataParts: string[] = [];
		if (data.duration) metadataParts.push(data.duration);
		if (data.year) metadataParts.push(data.year);
		if (data.savedToFavoritesAt) {
			const savedDate = new Date(data.savedToFavoritesAt);
			const formattedDate = savedDate.toLocaleDateString('en-US', { 
				year: 'numeric', 
				month: 'short', 
				day: 'numeric' 
			});
			metadataParts.push(`❤️ ${formattedDate}`);
		}
		
		metadataElement.textContent = metadataParts.join(' • ');
		infoContainer.appendChild(metadataElement);
	}

	container.appendChild(infoContainer);

	// Play button / Spotify link
	if (data.spotifyUrl) {
		const playButton = document.createElement('a');
		playButton.href = data.spotifyUrl;
		playButton.target = '_blank';
		playButton.className = 'spotify-song-play-button';
		playButton.style.flexShrink = '0';
		playButton.style.width = '40px';
		playButton.style.height = '40px';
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
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M3 2L13 8L3 14V2Z" fill="${backgroundColor}"/>
			</svg>
		`;
		
		playButton.addEventListener('mouseenter', () => {
			playButton.style.transform = 'scale(1.05)';
		});
		
		playButton.addEventListener('mouseleave', () => {
			playButton.style.transform = 'scale(1)';
		});
		
		container.appendChild(playButton);
	}
}
