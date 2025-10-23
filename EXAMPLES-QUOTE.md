# Примеры использования obsdget-quote

## Базовый пример

```obsdget-quote
song_name: Вороны
artist_name: Нервы
lyrics: Воля в кулаке
timestamp: 0:45
```

**Результат:**
- Отображается строчка "Воля в кулаке"
- Показывается информация о песне (название, исполнитель, обложка)
- Временная метка **0:45 кликабельна** - откроет Spotify с этого момента
- Дизайн в стиле Spotify Lyrics

---

## Многострочная цитата

```obsdget-quote
song_name: Вороны
artist_name: Нервы
lyrics:
Воля в кулаке
Страх в голове
Ты далеко, но я с тобой
timestamp: 0:45
```

**Результат:**
- Отображается несколько строк с сохранением переносов
- Все строки стилизованы как lyrics
- Клик по timestamp откроет песню с 0:45

---

## Без API (ручной ввод)

```obsdget-quote
lyrics: Воля в кулаке
songName: Вороны
artistName: Нервы
timestamp: 0:45
```

**Результат:**
- Отображается цитата без обложки
- Timestamp не кликабелен (нет spotifyUrl)
- Подходит для быстрых заметок

---

## С прямой ссылкой на трек

```obsdget-quote
id: 3AJwUDP919kvQ9QcozQPxg
lyrics: Воля в кулаке
timestamp: 0:45
```

или

```obsdget-quote
url: https://open.spotify.com/track/3AJwUDP919kvQ9QcozQPxg
lyrics: Воля в кулаке
timestamp: 0:45
```

**Результат:**
- Автоматически загружает данные трека по ID
- Timestamp кликабелен и открывает песню
- Работает в оффлайн режиме после первой загрузки

---

## Кастомизация цветов

```obsdget-quote
song_name: Вороны
artist_name: Нервы
lyrics: Воля в кулаке
timestamp: 0:45
color: #FF6B6B
backgroundColor: #1a1a1a
```

**Параметры:**
- `color` - цвет акцента (timestamp badge, border)
- `backgroundColor` - цвет фона виджета

---

## Возможности

### ✅ Реализовано
- Автоматический поиск песни по названию
- Поддержка многострочных цитат
- **Кликабельные timestamps** - открывают Spotify с нужного момента
- Оффлайн-режим (после первой загрузки)
- Кастомные цвета
- Hover-эффекты

### 🎯 Как работает timestamp
Когда вы указываете `timestamp: 0:45`:
1. Плагин преобразует время в секунды (45 сек)
2. Добавляет к Spotify URL параметр `#45`
3. При клике открывает Spotify Desktop/Web
4. Воспроизведение начинается с 0:45

### 📱 Совместимость
- ✅ Spotify Desktop (Windows, macOS, Linux)
- ✅ Spotify Web Player
- ⚠️ Spotify Mobile (может не поддерживать timestamp seek)

---

## Комбинация с obsdget

Можно комбинировать виджеты:

```obsdget
song_name: Вороны
artist_name: Нервы
```

```obsdget-quote
song_name: Вороны
artist_name: Нервы
lyrics:
Воля в кулаке
Страх в голове
timestamp: 0:45
```

```obsdget-quote
song_name: Вороны
artist_name: Нервы
lyrics: Ты далеко, но я с тобой
timestamp: 1:23
```

**Результат:**
- Полная информация о песне (obsdget)
- Несколько цитат из разных моментов песни
- Каждая цитата кликабельна и открывает нужный момент
