import { SPOTIFY_TRACK_URL_PATTERN, SPOTIFY_TRACK_URI_PATTERN } from './constants';

/**
 * Extracts Spotify track ID from URL or URI
 */
export function extractSpotifyTrackId(input: string): string | null {
	const urlMatch = input.match(SPOTIFY_TRACK_URL_PATTERN);
	if (urlMatch) {
		return urlMatch[1];
	}
	
	const uriMatch = input.match(SPOTIFY_TRACK_URI_PATTERN);
	if (uriMatch) {
		return uriMatch[1];
	}
	
	return null;
}

/**
 * Parses YAML-like content from code block with multiline support
 */
export function parseCodeBlockContent(content: string): Record<string, string> {
	const result: Record<string, string> = {};
	const lines = content.trim().split('\n');
	
	let currentKey: string | null = null;
	let multilineValue: string[] = [];
	
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const trimmedLine = line.trim();
		
		// Skip empty lines and comments when not in multiline mode
		if (!currentKey && (!trimmedLine || trimmedLine.startsWith('#'))) {
			continue;
		}
		
		const colonIndex = trimmedLine.indexOf(':');
		
		// Check if this is a new key:value pair
		if (colonIndex !== -1 && !currentKey) {
			const key = trimmedLine.substring(0, colonIndex).trim();
			let value = trimmedLine.substring(colonIndex + 1).trim();
			
			// Remove quotes if present
			if ((value.startsWith('"') && value.endsWith('"')) || 
			    (value.startsWith("'") && value.endsWith("'"))) {
				value = value.substring(1, value.length - 1);
			}
			
			// Check if this might be a multiline value (empty or starts multiline)
			if (!value || value === '|' || value === '>') {
				currentKey = key;
				multilineValue = [];
			} else {
				result[key] = value;
			}
		}
		// Continue collecting multiline value
		else if (currentKey) {
			// Check if next line starts a new key (has colon)
			const nextLineIsKey = colonIndex !== -1 && trimmedLine.indexOf(':') < trimmedLine.length - 1;
			
			if (nextLineIsKey) {
				// Save accumulated multiline value
				result[currentKey] = multilineValue.join('\n').trim();
				currentKey = null;
				multilineValue = [];
				
				// Process this line as new key
				const key = trimmedLine.substring(0, colonIndex).trim();
				let value = trimmedLine.substring(colonIndex + 1).trim();
				
				if ((value.startsWith('"') && value.endsWith('"')) || 
				    (value.startsWith("'") && value.endsWith("'"))) {
					value = value.substring(1, value.length - 1);
				}
				
				result[key] = value;
			} else {
				// Add to multiline value
				multilineValue.push(line);
			}
		}
	}
	
	// Save any remaining multiline value
	if (currentKey && multilineValue.length > 0) {
		result[currentKey] = multilineValue.join('\n').trim();
	}
	
	return result;
}

/**
 * Formats duration from milliseconds to MM:SS
 */
export function formatDuration(milliseconds: number): string {
	const totalSeconds = Math.floor(milliseconds / 1000);
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = totalSeconds % 60;
	const secondsStr = seconds < 10 ? `0${seconds}` : `${seconds}`;
	return `${minutes}:${secondsStr}`;
}

/**
 * Converts timestamp (MM:SS or M:SS) to seconds
 */
export function timestampToSeconds(timestamp: string): number {
	const parts = timestamp.split(':');
	if (parts.length !== 2) return 0;
	
	const minutes = parseInt(parts[0], 10) || 0;
	const seconds = parseInt(parts[1], 10) || 0;
	
	return minutes * 60 + seconds;
}

/**
 * Escapes HTML special characters
 */
export function escapeHtml(text: string): string {
	const div = document.createElement('div');
	div.textContent = text;
	return div.innerHTML;
}
