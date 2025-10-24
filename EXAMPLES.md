# Spotify Widget Plugin - Test Examples

## Quote Widget Examples

### Basic Quote

```spotify-quote
quote: Music is the divine way to tell beautiful, poetic things to the heart
author: Pablo Casals
```

### Quote with Source

```spotify-quote
quote: Where words fail, music speaks
author: Hans Christian Andersen
source: Danish Fairy Tales
```

### Custom Color Quote

```spotify-quote
quote: Without music, life would be a mistake
author: Friedrich Nietzsche
color: #FF6B6B
```

### Quote with Custom Background

```spotify-quote
quote: Music is the strongest form of magic
author: Marilyn Manson
color: #9B59B6
backgroundColor: #2C3E50
```

---

## Lyrics Quote Widget Examples

### Basic Lyrics Quote

```obsdget-quote
song: Сдавайся
artist: Сергей Лазарев
text: Сдавайся!
В твоей войне ничья, и я прошу, возвращайся
```

### Lyrics Quote with Timestamp

```obsdget-quote
song: Bohemian Rhapsody
artist: Queen
text: Is this the real life?
Is this just fantasy?
timestamp: 0:45
```

### Lyrics Quote with Playback

```obsdget-quote
song: Mr. Brightside
artist: The Killers
text: Coming out of my cage
And I've been doing just fine
```

**Note:** With playback enabled in settings, lyrics quotes will include an embedded Spotify player for direct playback!

---

## Song Widget Examples

### NEW: Automatic Search with Playback (requires Spotify API)

If you have Spotify API enabled in settings, you can simply provide the song name:

```spotify-song
song_name: Bohemian Rhapsody
artist_name: Queen
```

```spotify-song
song_name: Mr. Brightside
```

```spotify-song
song_name: Stairway to Heaven
artist_name: Led Zeppelin
```

The plugin will automatically:
- Search for the song on Spotify
- Fetch album cover, duration, year
- Display a complete widget with all metadata
- **NEW**: Add an embedded Spotify player for direct playback
- Cache the result for faster loading

### Playback Features

With playback enabled in settings, song widgets will include:
- **Spotify Embed Widget**: Works for all users, no Premium required
- **Web Playback SDK**: For Premium users with full control
- **Compact or Large player**: Choose the size that fits your notes
- **Dark/Light themes**: Match your Obsidian theme

### Basic Song (Manual Entry)

```spotify-song
title: Bohemian Rhapsody
artist: Queen
album: A Night at the Opera
duration: 5:55
year: 1975
```

### Song with Cover Image

```spotify-song
title: Mr. Brightside
artist: The Killers
album: Hot Fuss
cover: https://i.scdn.co/image/ab67616d0000b273ccbb60933352a0eb14fddd5c
duration: 3:42
year: 2004
```

### Song with Spotify Link

```spotify-song
title: Smells Like Teen Spirit
artist: Nirvana
album: Nevermind
cover: https://i.scdn.co/image/ab67616d0000b273e175a19e530c898d167d39bf
url: https://open.spotify.com/track/4CeeEOM32jQcH3eN9Q2dGj
duration: 5:01
year: 1991
```

### Song with All Options

```spotify-song
title: Stairway to Heaven
artist: Led Zeppelin
album: Led Zeppelin IV
cover: https://i.scdn.co/image/ab67616d0000b273c8a11e48c91a982d086afc69
url: https://open.spotify.com/track/5CQ30WqJwcep0pYcV4AMNc
duration: 8:02
year: 1971
```

### Using Just a Spotify URL (requires Spotify API)

```spotify-song
url: https://open.spotify.com/track/7pKfPomDEeI4TPT6EOYjn9
```

The plugin will extract the track ID and fetch all details automatically!

---

## Mixed Content Example

### My Favorite Song

```spotify-song
song_name: Imagine
artist_name: John Lennon
```

### Quote from the Artist

```spotify-quote
text: You may say I'm a dreamer, but I'm not the only one
author: John Lennon
source: Imagine
color: #1DB954
```

---

## How to Enable Spotify API

1. Go to **Settings → Community plugins → Spotify Widget**
2. Enable **Spotify API**
3. Get your credentials from [Spotify Developer Dashboard](https://developer.spotify.com/dashboard):
   - Create a new app
   - Copy the **Client ID**
   - Copy the **Client Secret**
4. Paste them in the plugin settings
5. Start using `song_name` in your widgets!

---

## Test Instructions

1. Copy this file to your Obsidian vault
2. Open it in Preview mode
3. Check that all widgets render correctly
4. Test hover effects
5. Test clicking Spotify links
6. Try editing the values and see changes in real-time (in Live Preview mode)
7. If API is enabled, try the `song_name` examples!

## Notes

- **Without API**: Use manual entry with `title` and `artist`
- **With API**: Use `song_name` and optionally `artist_name` for automatic search
- All widgets are cached to avoid repeated API calls
- Colors can be customized both globally (in settings) and per-widget
- All widgets are responsive and work on mobile devices
