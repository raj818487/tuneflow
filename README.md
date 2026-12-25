# TuneFlow 🎧

Your personal music player: paste a YouTube link or add music files from your phone, build playlists, and listen with a clean, Spotify-style dark interface.

**▶ Live app: https://raj818487.github.io/tuneflow/**

No sign-up, no server. Playlists and music files stay on your own device.

## Features

- **Add songs fast:** paste a YouTube or direct audio link (it's added as soon as you paste), tap 📁 to add music files from your phone, or share a link from the YouTube app to TuneFlow (when installed).
- **Playlists:** create, rename, delete, reorder, and copy songs between playlists; duplicates are blocked.
- **Playback:** shuffle (every song once per round), repeat playlist / one song, auto-play next, and resume where you left off.
- **Full-screen player** with big artwork or video and large controls; the phone's back button closes it.
- **Lock-screen and notification controls** for music files and audio links.
- **Clean YouTube titles:** hides "(Official Video)", "4K Remaster" and "| credits" noise.
- **Backup:** export and import playlists as JSON.
- **Installable app (PWA)** with an offline app shell.

## Playing with the screen off

| Source | Screen off / locked |
| --- | --- |
| 📁 Music files from your phone | ✅ Plays |
| Direct audio links (mp3, m4a…) | ✅ Plays |
| YouTube in **Brave** with *Settings → Media → Background video playback* on | ✅ Plays |
| YouTube in other browsers | ❌ YouTube pauses; the app keeps the screen awake and skips YouTube songs while the screen is off |

## Install on Android

1. Open the [live app](https://raj818487.github.io/tuneflow/) in **Brave** (or Chrome).
2. Menu ⋮ → **Install app** (or tap **⤓ Install app** in TuneFlow).
3. For YouTube with the screen off, turn on Brave → Settings → Media → **Background video playback**.

## Run locally

No build step: it's plain HTML, CSS and JavaScript.

```bash
python -m http.server 5180
# open http://localhost:5180
```

Run the logic tests (Node 18+):

```bash
node test.mjs
```

## Files

| File | What it does |
| --- | --- |
| `index.html` | The whole app: layout, styles, player and playlists |
| `core.js` | Pure logic: link parsing, next-song choice, title clean-up, backup validation |
| `test.mjs` | Checks for `core.js` |
| `sw.js` | Service worker: offline app shell |
| `manifest.webmanifest` | App name, icons and share target for installing |

YouTube videos play through the official YouTube embedded player.
