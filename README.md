# ebx-site

EBx MUSIC static site. Deployed to GitHub Pages: ebxm.ru (prod), devx.ebxm.ru (dev).
Built from dist (see main project repo).

Source: `/mnt/c/Users/Happy/ebx-music` (`npx vite build`, tsc падает на 5 старых ошибок poster.ts — игнорируем).
Deploy repo: this repo, `main` → GitHub Pages (185.199.111.153). CDN-кэш ~10 мин (max-age=600).

## Structure
- `index.html` / `about.html` / `app.html` / `get.html` / `404.html` — страницы (get.html существует ТОЛЬКО здесь, не в исходнике)
- `assets/*-[hash].js|.css` — хэшированные бандлы vite
- `assets/rain-compressed.webm` — видео-дождь плеера (referenced в index/app/get — не удалять при чистке!)
- `assets/tracks/` — локальный mp3-эфир (morning/day/evening, 15МБ, ~84 трека)
- `assets/screens/shot-01..04.webp` — скриншоты /get (~65КБ каждый, сжаты q72)
- `sw.js` — service worker (НЕ хэширован, в корне; версии `ebx-vNN` инкрементятся при изменениях логики)

## Service worker (v14)
- HTML: сеть-первая, кэш — фолбэк (свежие деплои видны сразу; до v14 был stale-while-revalidate — 10-мин глюки старого HTML)
- Хэшированные ассеты (`*-hash.js|css|webp`): вечный cache-first, без LRU — immutable по имени файла
- Прочие `/assets/*` (webm/mp3/картинки): cache-first, LRU core=200, img=130
- Не перехватывает: /listen/, /api/, /admin/, /socket.io/, /hls/, manifest.json, audio/video
- Байпас-фолбэк при ошибке — чистый fetch

## Cжатие
GitHub Pages НЕ отдаёт gzip/brotli (платформенное ограничение) — компенсируется вечным SW-кэшем
хэшированных бандлов: после первого визита JS/CSS повторно не качаются.

## Deploy
```bash
# в исходнике /mnt/c/Users/Happy/ebx-music:
npx vite build
# скопировать dist/*-hash бандлы + пересобранные html сюда, git commit + push origin main
# проверить через ~1 мин: curl -s https://ebxm.ru/sw.js | grep ebx-v
```

## Changelog
- 098af00 — perf: SW v14 (сеть-первая HTML, вечный кэш хэшированных, LRU 200); icon-192.webp 3КБ вместо icon-512 52КБ
- ff8584e — restore: rain-compressed.webm (случайно удалён при чистке — см. warning выше)
- 3c9b74f — fix(get): плеер на /get только при живом воспроизведении (`ebx:was-playing` снимается при паузе; SPA-хендлер в initRouter-колбэке скрывает плеер на get без игры)
- 854d3b5 — fix(mobile): гладкий flick-скролл на /get (pointer:coarse: scroll-behavior auto, snap proximity, без transitions)
- 39fff13 — perf(get): скриншоты 2160×3840 → 810×1440 q72, 2.03МБ → 264КБ (−88%, PSNR 38.6dB)

