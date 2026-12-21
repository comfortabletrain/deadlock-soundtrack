# Deadlock Soundtrack Archive

A Deadlock-themed (NYC-noir / occult Art-Deco) music showcase website with a **dedicated page for every single one of the 44 Deadlock heroes**, complete with a custom occult audio player and live frequency visualizer.

## Quick Start

Serve locally so automatic audio/image detection works smoothly across all browsers:

```bash
cd /home/tlc/deadlock-soundtrack
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser (or visit **http://localhost:8000/heroes/Haze.html** to see Haze's page with both of your attached screenshots pre-loaded!).

## Adding Music Files

Drop your audio files into `music/` using the format `<character_name>.<audio_format>`:

- `music/Grey_Talon.mp3`
- `music/Haze.wav`
- `music/Lady_Geist.ogg`
- `music/Mo_and_Krill.flac`
- `music/The_Magnificent_Sinclair.m4a`

Supported formats: `.mp3`, `.wav`, `.ogg`, `.m4a`, `.flac`, `.webm`, `.aac`.
Every hero page also supports **drag-and-drop** and an **Attach File** button so you can audition songs instantly.

## Adding Hero Screenshots

Haze already ships with both of your uploaded images:
- `assets/images/Haze.jpg` (stylized portrait)
- `assets/images/Haze_gameplay.jpg` (gameplay/3D render shot)

For the other 43 heroes, the website automatically:
1. Checks local files in `assets/images/<Hero_Name>.(jpg|jpeg|png|webp)` and `<Hero_Name>_gameplay.(jpg|jpeg|png|webp)`
2. If not found locally, loads the hero's official portrait/background live from `https://assets.deadlock-api.com/v2/heroes`
3. Falls back to a bespoke halftone noir poster card matching the attached Haze aesthetic if offline

To download official artwork locally in one command (so everything works offline too):

```bash
python3 download_images.py
```

Your existing `Haze.jpg` and `Haze_gameplay.jpg` will **not** be overwritten.

## Customizing Hero Notes & Track Labels

- **Right in the browser:** Click the track title or artist in any hero's player to rename it, or type in the **Your Personal Notes** box — both save automatically in `localStorage`.
- **In code:** Edit `data/heroes.js` and re-run `python3 build_pages.py` to regenerate all 44 `heroes/*.html` pages.

## Keyboard Shortcuts (on any hero page)

- `Space` — Play / Pause
- `←` / `→` — Seek backward / forward 5 seconds
- `M` — Mute / Unmute
- `L` — Toggle Loop
