import { MarkdownPostProcessorContext } from 'obsidian';
import { SpotifyQuoteData } from '../types';
import { parseCodeBlockContent } from '../utils/helpers';
import { createQuoteWidget } from '../ui/widgets/quote-widget';

export function registerSpotifyQuoteProcessor(
	plugin: any,
	defaultAccentColor: string,
	defaultBackgroundColor: string,
	defaultTextColor: string
): void {
	plugin.registerMarkdownCodeBlockProcessor(
		'spotify-quote',
		(source: string, el: HTMLElement, _ctx: MarkdownPostProcessorContext) => {
			processSpotifyQuote(source, el, defaultAccentColor, defaultBackgroundColor, defaultTextColor);
		}
	);
}

function processSpotifyQuote(
	source: string,
	container: HTMLElement,
	defaultAccentColor: string,
	defaultBackgroundColor: string,
	defaultTextColor: string
): void {
	const data = parseCodeBlockContent(source);

	if (!data.quote) {
		const errorDiv = document.createElement('div');
		errorDiv.textContent = '❌ Error: Quote text is required. Use "quote: Your quote here"';
		errorDiv.style.color = '#ff6b6b';
		errorDiv.style.padding = '12px';
		container.appendChild(errorDiv);
		return;
	}

	const quoteData: SpotifyQuoteData = {
		quote: data.quote,
		author: data.author,
		source: data.source,
		color: data.color,
		backgroundColor: data.backgroundColor || data.background,
	};

	createQuoteWidget(quoteData, container, defaultAccentColor, defaultBackgroundColor, defaultTextColor);
}
