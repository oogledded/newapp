# Fortune TV Single-Page Player (Vite)

This app hardcodes and plays only the following HLS stream:

`http://103.215.194.93:8282/hls/fortunetv/live/vmix_480.m3u8`

## Features

- Uses `hls.js` with a `<video>` element on supported browsers.
- Falls back to native HLS playback on Safari.
- Auto-play on load (`muted` + `autoplay`).
- Fullscreen toggle button.
- Buffering indicator overlay.
- Reconnect loop when fatal playback errors occur.
- No URL input field (stream URL is hardcoded).

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL shown by Vite (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```
