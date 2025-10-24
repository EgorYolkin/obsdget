# Spotify Widget Plugin for Obsidian

Create beautiful Spotify-style widgets for songs and quotes directly in your Obsidian notes!

![alt text](image.png)

## Features

✨ **Song Widgets** - Display songs with album covers, artist info, and play buttons  
🎵 **Music Playback** - **NEW!** Play songs directly in widgets with Spotify embed player  
💬 **Quote Widgets** - Beautiful quote blocks in Spotify's aesthetic  
🎤 **Lyrics Quote Widgets** - **NEW!** Display song lyrics with embedded playback  
🎨 **Customizable** - Adjust colors, styling, and appearance  
🔒 **Privacy-First** - Works offline by default, API integration is optional  
📱 **Mobile-Friendly** - Responsive design works on all devices  
💾 **Offline Storage** - Save track data locally to view widgets without internet

## Usage

### Quote Widget

Create a quote widget using a code block with type `spotify-quote`:

````markdown
```spotify-quote
quote: Your inspirational quote here
author: Author Name
source: Book or Source Name
color: #1DB954
```
````

**Parameters:**
- `quote` (required) - The quote text
- `author` (optional) - Attribution name
- `source` (optional) - Source of the quote
- `color` (optional) - Accent color (hex code)
- `backgroundColor` (optional) - Background color

**Example:**

````markdown
```spotify-quote
quote: Music is the divine way to tell beautiful, poetic things to the heart
author: Pablo Casals
source: Classic Musician
```
````

### Lyrics Quote Widget

Create a lyrics quote widget using a code block with type `obsdget-quote`:

````markdown
```obsdget-quote
song: Song Name
artist: Artist Name
text: Your lyrics here
timestamp: 1:23 (optional)
```
````

**Parameters:**
- `song` (required) - Song title
- `artist` (required) - Artist name  
- `text` (required) - Lyrics text (supports multiline)
- `timestamp` (optional) - Time in song (e.g., "1:23")
- `color` (optional) - Accent color (hex code)
- `backgroundColor` (optional) - Background color

**Example:**

````markdown
```obsdget-quote
song: Сдавайся
artist: Сергей Лазарев
text: Сдавайся!
В твоей войне ничья, и я прошу, возвращайся
timestamp: 0:45
```
````

**Features:**
- **Automatic song search** - If Spotify API is enabled, searches for song automatically
- **Embedded playback** - Includes Spotify player when playback is enabled
- **Multiline lyrics** - Supports multiple lines of text
- **Timestamp links** - Clickable timestamps that link to specific moments in the song

### Song Widget

Create a song widget using a code block with type `spotify-song`.

#### Option 1: Automatic Search (with Spotify API)

The easiest way - just provide the song name:

````markdown
```spotify-song
song: Bohemian Rhapsody
artist: Queen
```
````

The plugin will automatically:
- Search for the song on Spotify
- Fetch album cover, duration, year, and other metadata
- Display a complete widget
- Cache the result for faster loading next time

**Parameters:**
- `song` (required) - Song title to search for
- `artist` (optional) - Artist name for more accurate results

**Note:** Requires Spotify API to be configured in settings.

#### Option 2: Spotify URL (with API)

Provide just a Spotify track URL:

````markdown
```spotify-song
url: https://open.spotify.com/track/3n3Ppam7vgaVa1iaRUc9Lp
```
````

The plugin will extract the track ID and fetch all details automatically.

#### Option 3: Manual Entry (no API required)

Provide all details manually:

````markdown
```spotify-song
song: Song Name
artist: Artist Name
album: Album Name
cover: https://url-to-cover-image.jpg
url: https://open.spotify.com/track/TRACK_ID
duration: 3:45
year: 2023
```
````

**Parameters:**
- `song` (required) - Song title
- `artist` (required) - Artist name
- `album` (optional) - Album name
- `cover` (optional) - URL to album cover image
- `url` (optional) - Spotify track URL
- `duration` (optional) - Song duration (e.g., "3:45")
- `year` (optional) - Release year
```
````

## Settings

Access plugin settings via **Settings → Community plugins → Spotify Widget**.

### Widget Styling
- **Accent color** - Default accent color for widgets (Spotify green: #1DB954)
- **Background color** - Default background color (Spotify black: #191414)
- **Text color** - Default text color
- **Border radius** - Corner roundness (0-20 pixels)

### Spotify API (Optional)

**Enable automatic song search and data fetching!**

To use `song_name` parameter or Spotify URLs with automatic data fetching:

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app (any name, web API)
3. Copy your **Client ID** and **Client Secret**
4. Paste them in the plugin settings
5. Enable **Spotify API** toggle

**Features when API is enabled:**
- ✅ Search songs by name: `song_name: Bohemian Rhapsody`
- ✅ Auto-fetch from URLs: `url: https://open.spotify.com/track/...`
- ✅ Get album covers, duration, year automatically
- ✅ Results are cached to minimize API calls

**Privacy Note:** This is completely optional. The plugin works great without API - just provide song details manually.

### Music Playback (NEW!)

**Play songs directly in your widgets!**

- **Enable playback** - Add music player to song widgets
- **Playback type**:
  - **Spotify Embed Widget** (recommended) - Works for all users, no Premium required
  - **Web Playback SDK** - For Premium users with full control
  - **None** - No playback (original behavior)
- **Embed theme** - Dark or light theme for embed widget
- **Embed size** - Compact (152px) or large (380px) player

**How it works:** When enabled, song widgets will include an embedded Spotify player that allows you to play the song directly in your notes. No additional setup required - works immediately!

### Offline Storage
- **Enable offline storage** - Save track data locally in your vault for offline viewing
- **Storage folder** - Folder name for storing track data (default: `obsdget`)
- **Auto-download covers** - Automatically download cover images when fetching tracks

**How it works:** When enabled, the plugin saves track metadata and cover images to your vault. This allows widgets to load instantly and work without internet connection after the first fetch.

See [Offline Storage Guide](OFFLINE.md) for detailed documentation.

### Cache
- **Enable cache** - Cache Spotify API responses to reduce requests
- **Cache lifetime** - How long to keep cached data (5-1440 minutes)

## Privacy & Security

🔒 This plugin respects your privacy:
- Works 100% offline by default
- Spotify API integration is **completely optional**
- No telemetry or data collection
- All data stays in your vault
- Offline storage keeps data local (no external servers)
- Cover images and metadata saved in your vault folder

## Installation

### Manual Installation (for development/testing)
1. Clone this repo into your vault's `.obsidian/plugins/spotify-widget/` folder
2. Run `npm install` to install dependencies
3. Run `npm run build` to build the plugin
4. Reload Obsidian
5. Enable the plugin in **Settings → Community plugins**

## Development

```bash
# Install dependencies
npm install

# Start development build (watches for changes)
npm run dev

# Production build
npm run build
```

## Examples

### Music Review Note

````markdown
# Song Review: Mr. Brightside

```spotify-song
song: Mr. Brightside
artist: The Killers
album: Hot Fuss
cover: https://i.scdn.co/image/ab67616d0000b273ccbb60933352a0eb14fddd5c
url: https://open.spotify.com/track/3n3Ppam7vgaVa1iaRUc9Lp
duration: 3:42
year: 2004
```

This iconic track...
````

### Quote Collection

````markdown
# Favorite Music Quotes

```spotify-quote
quote: Music is the strongest form of magic
author: Marilyn Manson
```

```spotify-quote
quote: Where words fail, music speaks
author: Hans Christian Andersen
color: #FF6B6B
```
````
- `npm i` or `yarn` to install dependencies.
- `npm run dev` to start compilation in watch mode.

## Manually installing the plugin

- Copy over `main.js`, `styles.css`, `manifest.json` to your vault `VaultFolder/.obsidian/plugins/your-plugin-id/`.

## Improve code quality with eslint (optional)
- [ESLint](https://eslint.org/) is a tool that analyzes your code to quickly find problems. You can run ESLint against your plugin to find common bugs and ways to improve your code. 
- To use eslint with this project, make sure to install eslint from terminal:
  - `npm install -g eslint`
- To use eslint to analyze this project use this command:
  - `eslint main.ts`
  - eslint will then create a report with suggestions for code improvement by file and line number.
- If your source code is in a folder, such as `src`, you can use eslint with this command to analyze all files in that folder:
  - `eslint ./src/`

## Funding URL

You can include funding URLs where people who use your plugin can financially support it.

The simple way is to set the `fundingUrl` field to your link in your `manifest.json` file:

```json
{
    "fundingUrl": "https://buymeacoffee.com"
}
```

If you have multiple URLs, you can also do:

```json
{
    "fundingUrl": {
        "Buy Me a Coffee": "https://buymeacoffee.com",
        "GitHub Sponsor": "https://github.com/sponsors",
        "Patreon": "https://www.patreon.com/"
    }
}
```

## API Documentation

See https://github.com/obsidianmd/obsidian-api
