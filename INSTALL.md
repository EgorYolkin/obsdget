# Установка и тестирование плагина

## Быстрый старт

Плагин полностью готов к использованию! Вот как его протестировать:

### 1. Установка в Obsidian для тестирования

Скопируйте эти файлы в вашу тестовую папку плагинов Obsidian:

```bash
# Перейдите в директорию плагинов вашего хранилища
cd /path/to/your/vault/.obsidian/plugins/

# Создайте папку для плагина
mkdir spotify-widget

# Скопируйте необходимые файлы
cp /Users/core/code/obsdget/main.js spotify-widget/
cp /Users/core/code/obsdget/manifest.json spotify-widget/
cp /Users/core/code/obsdget/styles.css spotify-widget/
```

Или создайте символическую ссылку для удобной разработки:

```bash
ln -s /Users/core/code/obsdget /path/to/your/vault/.obsidian/plugins/spotify-widget
```

### 2. Включите плагин

1. Откройте Obsidian
2. Перейдите в **Settings → Community plugins**
3. Нажмите **Reload** если плагин не появился
4. Найдите **Spotify Widget** и включите его

### 3. Протестируйте виджеты

Скопируйте файл `EXAMPLES.md` в ваше хранилище и откройте в режиме предпросмотра (Preview mode).

Или создайте новую заметку и добавьте тестовый виджет:

````markdown
```spotify-quote
text: Music is the divine way to tell beautiful, poetic things to the heart
author: Pablo Casals
```
````

## Разработка

### Режим разработки с автоматической перекомпиляцией

```bash
npm run dev
```

Это запустит esbuild в режиме watch - любые изменения в исходниках будут автоматически компилироваться в `main.js`.

**Важно:** После изменений перезагрузите плагин в Obsidian:
- Ctrl/Cmd + P → "Reload app without saving" 
- Или выключите и включите плагин в настройках

### Production build

```bash
npm run build
```

## Структура проекта

```
spotify-widget/
├── src/                          # Исходный код
│   ├── main.ts                   # Точка входа плагина
│   ├── types.ts                  # TypeScript интерфейсы
│   ├── settings.ts               # Настройки по умолчанию
│   │
│   ├── processors/               # Обработчики кодовых блоков
│   │   ├── spotify-quote.ts      # Процессор цитат
│   │   └── spotify-song.ts       # Процессор песен с API
│   │
│   ├── services/                 # Бизнес-логика
│   │   ├── spotify-api.ts        # Интеграция Spotify API
│   │   └── cache.ts              # Кеширование результатов
│   │
│   ├── ui/                       # UI компоненты
│   │   ├── settings-tab.ts       # Вкладка настроек
│   │   └── widgets/
│   │       ├── quote-widget.ts   # Виджет цитаты
│   │       └── song-widget.ts    # Виджет песни
│   │
│   └── utils/                    # Утилиты
│       ├── constants.ts          # Константы (цвета Spotify)
│       └── helpers.ts            # Вспомогательные функции
│
├── main.js                       # Скомпилированный плагин (генерируется)
├── manifest.json                 # Манифест плагина
├── styles.css                    # Стили виджетов
├── package.json                  # Зависимости npm
├── tsconfig.json                 # Конфигурация TypeScript
└── esbuild.config.mjs            # Конфигурация сборки

```

## Что реализовано

✅ **Quote Widget (`spotify-quote`)**
- Красивые виджеты цитат в стиле Spotify
- Поддержка автора и источника
- Настраиваемые цвета
- Анимация при наведении

✅ **Song Widget (`spotify-song`)**
- **НОВОЕ: Автоматический поиск по названию** - используйте `song_name`
- **НОВОЕ: Интеграция со Spotify API** - автоматическое получение данных
- Виджеты песен с обложками альбомов
- Отображение названия, исполнителя, альбома
- Ссылки на Spotify с кнопкой воспроизведения
- Метаданные (длительность, год)
- Адаптивный дизайн

✅ **Spotify API Integration**
- OAuth аутентификация (Client Credentials)
- Поиск треков по названию и исполнителю
- Получение данных трека по ID
- Автоматическое извлечение track ID из URL

✅ **Caching System**
- Кеширование результатов поиска
- Кеширование данных треков
- Настраиваемое время жизни кеша
- Автоматическая очистка устаревших записей

✅ **Settings Tab**
- Настройка цветов виджетов
- Настройка скругления углов
- Конфигурация Spotify API (Client ID/Secret)
- Настройки кеша
- Подсказки и примеры использования

✅ **Best Practices**
- Модульная архитектура (код разделен на файлы)
- Минимальный `main.ts` (только lifecycle)
- TypeScript с типизацией
- Privacy-first подход
- Работает без сети (API опционален)

## Следующие шаги (опционально)

Если вы хотите добавить дополнительный функционал:

### 1. Настройка Spotify API

Чтобы использовать автоматический поиск песен:

1. Перейдите на [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Войдите в свой Spotify аккаунт
3. Нажмите **Create an App**
4. Заполните форму:
   - App name: любое название (например, "Obsidian Widget")
   - App description: любое описание
   - Redirect URI: можно оставить пустым или указать `http://localhost`
5. Согласитесь с условиями и создайте приложение
6. Скопируйте **Client ID** и **Client Secret**
7. В Obsidian перейдите в **Settings → Spotify Widget**
8. Включите **Enable Spotify API**
9. Вставьте Client ID и Client Secret
10. Готово! Теперь можно использовать `song_name`

**Пример использования:**
````markdown
```spotify-song
song_name: Bohemian Rhapsody
artist_name: Queen
```
````

### 2. Команды плагина

Добавьте команды для быстрой вставки виджетов:
- "Insert Spotify Quote Widget"
- "Insert Spotify Song Widget"

### 3. Дополнительные виджеты

- Плейлист виджеты
- Виджеты альбомов
- Виджеты исполнителей

### 4. Улучшения UX

- Modal для создания виджетов через UI
- Превью при редактировании
- Drag & drop для изображений

## Проблемы и решения

### Плагин не отображается
- Убедитесь что скопировали все 3 файла: `main.js`, `manifest.json`, `styles.css`
- Проверьте что папка названа правильно
- Перезагрузите Obsidian

### Виджеты не отображаются
- Убедитесь что используете правильный синтаксис кодового блока
- Проверьте что указали обязательные поля (`text` для цитат, `title` и `artist` для песен)
- Переключитесь в Preview mode или Live Preview

### После изменений код не обновляется
- Убедитесь что запущен `npm run dev`
- Перезагрузите плагин в Obsidian (Ctrl/Cmd + P → Reload app)
- Проверьте консоль браузера на ошибки (Ctrl/Cmd + Shift + I)

## Тестирование

См. файл `EXAMPLES.md` для примеров использования всех возможностей плагина.

Enjoy! 🎵
