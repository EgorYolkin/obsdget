import { SpotifyQuoteData } from '../../types';
import { escapeHtml } from '../../utils/helpers';
import { SPOTIFY_GREEN, SPOTIFY_BLACK, SPOTIFY_WHITE } from '../../utils/constants';

export function createQuoteWidget(
	data: SpotifyQuoteData,
	container: HTMLElement,
	defaultAccentColor: string = SPOTIFY_GREEN,
	defaultBackgroundColor: string = SPOTIFY_BLACK,
	defaultTextColor: string = SPOTIFY_WHITE
): void {
	const accentColor = data.color || defaultAccentColor;
	const backgroundColor = data.backgroundColor || defaultBackgroundColor;
	const textColor = defaultTextColor;

	container.classList.add('spotify-quote-widget');
	
	// Apply inline styles
	container.style.backgroundColor = backgroundColor;
	container.style.color = textColor;
	container.style.padding = '24px';
	container.style.borderRadius = '8px';
	container.style.borderLeft = `4px solid ${accentColor}`;
	container.style.position = 'relative';
	container.style.width = '100%'; // Full width
	container.style.margin = '16px 0';
	container.style.boxSizing = 'border-box'; // Include padding in width

	// Quote icon/decoration
	const quoteIcon = document.createElement('div');
	quoteIcon.className = 'spotify-quote-icon';
	quoteIcon.style.position = 'absolute';
	quoteIcon.style.top = '16px';
	quoteIcon.style.right = '16px';
	quoteIcon.style.fontSize = '48px';
	quoteIcon.style.color = accentColor;
	quoteIcon.style.opacity = '0.2';
	quoteIcon.style.fontFamily = 'Georgia, serif';
	quoteIcon.textContent = '"';
	container.appendChild(quoteIcon);

	// Quote text
	const quoteText = document.createElement('div');
	quoteText.className = 'spotify-quote-text';
	quoteText.style.fontSize = '18px';
	quoteText.style.lineHeight = '1.6';
	quoteText.style.fontStyle = 'italic';
	quoteText.style.marginBottom = '16px';
	quoteText.style.position = 'relative';
	quoteText.style.zIndex = '1';
	quoteText.innerHTML = `"${escapeHtml(data.text)}"`;
	container.appendChild(quoteText);

	// Attribution section
	if (data.author || data.source) {
		const attribution = document.createElement('div');
		attribution.className = 'spotify-quote-attribution';
		attribution.style.display = 'flex';
		attribution.style.flexDirection = 'column';
		attribution.style.gap = '4px';
		attribution.style.fontSize = '14px';
		attribution.style.opacity = '0.8';
		attribution.style.position = 'relative';
		attribution.style.zIndex = '1';

		if (data.author) {
			const authorLine = document.createElement('div');
			authorLine.className = 'spotify-quote-author';
			authorLine.style.fontWeight = 'bold';
			authorLine.style.color = accentColor;
			authorLine.textContent = `— ${escapeHtml(data.author)}`;
			attribution.appendChild(authorLine);
		}

		if (data.source) {
			const sourceLine = document.createElement('div');
			sourceLine.className = 'spotify-quote-source';
			sourceLine.style.fontSize = '12px';
			sourceLine.textContent = escapeHtml(data.source);
			attribution.appendChild(sourceLine);
		}
		
		container.appendChild(attribution);
	}
}
