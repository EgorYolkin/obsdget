# Music Playback Guide

## Overview

The Spotify Widget plugin now supports **music playback directly in your Obsidian notes**! You can play songs without leaving your vault.

## Features

### 🎵 Spotify Embed Widget (Recommended)
- **Works for all users** - No Premium subscription required
- **No authentication needed** - Works immediately
- **Full Spotify integration** - Uses official Spotify embed player
- **Customizable** - Dark/light themes, compact/large sizes

### 🎛️ Web Playback SDK (Advanced)
- **Premium required** - Spotify Premium subscription needed
- **Full control** - Play, pause, seek, volume control
- **Authentication required** - User must be logged into Spotify
- **Browser limitations** - Works only in supported browsers

## Setup

### 1. Enable Playback
1. Go to **Settings → Community plugins → Spotify Widget**
2. Find the **"Music playback"** section
3. Toggle **"Enable playback"** to ON

### 2. Choose Playback Type
- **Spotify Embed Widget** (recommended for most users)
- **Web Playback SDK** (for Premium users who want full control)
- **None** (disable playback, original behavior)

### 3. Configure Embed Widget (if using embed)
- **Embed theme**: Dark or Light
- **Embed size**: Compact (152px) or Large (380px)

## Usage

### Basic Song with Playback

```markdown
```spotify-song
song: Bohemian Rhapsody
artist: Queen
```
```

This will create a widget with:
- Song information (title, artist, album, cover)
- **Embedded Spotify player** for direct playback
- Metadata (duration, year, etc.)

### Automatic Search with Playback

If you have Spotify API enabled:

```markdown
```spotify-song
song_name: Mr. Brightside
artist_name: The Killers
```
```

The plugin will:
1. Search for the song on Spotify
2. Fetch all metadata automatically
3. Display a widget with embedded player
4. Cache the result for faster loading

## Player Features

### Spotify Embed Widget
- **Play/Pause** - Click the play button to start/stop
- **Seek** - Click on the progress bar to jump to any position
- **Volume** - Use the volume slider
- **Full Spotify integration** - Links to your Spotify account
- **Preview mode** - Play 30-second previews (free users)
- **Full playback** - Play complete songs (Premium users)

### Web Playback SDK
- **Full control** - Play, pause, seek, volume
- **Real-time updates** - Progress bar updates in real-time
- **Keyboard shortcuts** - Space to play/pause, arrow keys to seek
- **Device control** - Control playback from any Spotify app

## Examples

### Music Review Note

```markdown
# Album Review: Hot Fuss

```spotify-song
song: Mr. Brightside
artist: The Killers
album: Hot Fuss
```

This track perfectly captures the essence of early 2000s indie rock...

```spotify-song
song: Somebody Told Me
artist: The Killers
album: Hot Fuss
```

Another standout track from this album...
```

### Playlist in Notes

```markdown
# My Workout Playlist

```spotify-song
song: Eye of the Tiger
artist: Survivor
```

```spotify-song
song: We Will Rock You
artist: Queen
```

```spotify-song
song: Thunderstruck
artist: AC/DC
```
```

## Troubleshooting

### Player Not Showing
- Check that **"Enable playback"** is turned ON in settings
- Ensure the song has a valid Spotify track ID
- Try refreshing the note

### Embed Widget Issues
- Make sure you have internet connection
- Check if the song is available on Spotify
- Try a different song to test

### Web Playback SDK Issues
- Ensure you have Spotify Premium
- Check that you're logged into Spotify in your browser
- Try refreshing the page
- Check browser compatibility (Chrome, Firefox, Safari work best)

## Privacy & Security

- **No data collection** - The plugin doesn't collect any playback data
- **Spotify's privacy policy** - Playback is handled by Spotify's official embed
- **Local storage** - Only metadata is stored locally in your vault
- **No tracking** - The plugin doesn't track what you play

## Tips

1. **Use compact size** for notes with multiple songs
2. **Use large size** for single-song focus notes
3. **Dark theme** works well with dark mode Obsidian
4. **Light theme** works well with light mode Obsidian
5. **Combine with offline storage** for instant loading

## Limitations

- **Internet required** - Playback requires internet connection
- **Spotify availability** - Songs must be available on Spotify
- **Regional restrictions** - Some songs may not be available in all regions
- **Preview limitations** - Free users get 30-second previews only
- **Premium benefits** - Full playback requires Spotify Premium

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Ensure your settings are configured correctly
3. Try disabling and re-enabling playback
4. Check the plugin's GitHub issues page
