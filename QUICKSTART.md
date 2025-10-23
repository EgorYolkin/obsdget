# 🚀 Быстрый старт - Spotify Widget Plugin

## Установка

1. Скопируйте эти 3 файла в `.obsidian/plugins/spotify-widget/`:
   - `main.js`
   - `manifest.json`
   - `styles.css`

2. Перезагрузите Obsidian

3. Включите плагин в **Settings → Community plugins**

## Использование

### Цитаты (без API)

```markdown
\`\`\`spotify-quote
text: Your inspirational quote here
author: Author Name
\`\`\`
```

### Песни - 3 способа

#### 1️⃣ Автоматический поиск (требует API)

```markdown
\`\`\`spotify-song
song_name: Bohemian Rhapsody
artist_name: Queen
\`\`\`
```

**Самый простой способ!** Плагин автоматически найдёт песню, загрузит обложку, длительность, год.

#### 2️⃣ Spotify URL (требует API)

```markdown
\`\`\`spotify-song
url: https://open.spotify.com/track/3n3Ppam7vgaVa1iaRUc9Lp
\`\`\`
```

#### 3️⃣ Ручной ввод (без API)

```markdown
\`\`\`spotify-song
title: Song Name
artist: Artist Name
album: Album Name
cover: https://image-url.com/cover.jpg
\`\`\`
```

## Настройка Spotify API (опционально)

Чтобы использовать `song_name` и автоматический поиск:

1. Откройте [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Создайте новое приложение
3. Скопируйте **Client ID** и **Client Secret**
4. В Obsidian: **Settings → Spotify Widget → Enable Spotify API**
5. Вставьте credentials
6. Готово! 🎉

## Примеры

См. файл `EXAMPLES.md` для большего количества примеров.

## Документация

- `README.md` - Полная документация
- `FEATURES.md` - Список всех возможностей
- `INSTALL.md` - Детальная установка и разработка
- `EXAMPLES.md` - Примеры использования

---

**Важно:** Spotify API - это опция! Плагин отлично работает и без него, просто указывайте данные вручную.
