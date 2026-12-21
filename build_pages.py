#!/usr/bin/env python3
"""Generate clean, minimal hero pages in heroes/<fileKey>.html with clear HTML comments for editing."""

import html
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent
DATA_FILE = ROOT / "data" / "heroes.js"
OUT_DIR = ROOT / "heroes"

def load_heroes():
    text = DATA_FILE.read_text(encoding="utf-8")
    out = subprocess.check_output(
        ["node", "-e", f"const window={{}}; {text}; console.log(JSON.stringify(window.DEADLOCK_HEROES));"],
        text=True,
    )
    return json.loads(out)

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{name} — Deadlock</title>
  <link rel="stylesheet" href="../styles.css"/>
</head>
<!-- data-hero-key links this page to the matching entry in ../data/heroes.js -->
<body data-hero-key="{file_key}">
  <header class="site-nav">
    <a class="nav-brand" href="../index.html">
      <span class="eye-mark" id="brandEye"></span>
      <span>DEADLOCK</span>
    </a>
    <nav class="nav-actions">
      <a class="btn btn-ghost" href="../index.html">← All Heroes</a>
      <a class="btn btn-ghost" href="{prev_key}.html">← {prev_name}</a>
      <a class="btn btn-ghost" href="{next_key}.html">{next_name} →</a>
    </nav>
  </header>

  <main class="hero-page-stage">
    <!-- Full-page blurred background image (automatically matches the selected Portrait/Gameplay tab) -->
    <div class="hero-backdrop" aria-hidden="true">
      <img class="hero-backdrop-img" id="heroBackdropImg" alt="" style="opacity:0;"/>
      <div class="hero-backdrop-scrim"></div>
    </div>

    <div class="hero-page-content">
      <section class="hero-top-grid">
        <div>
          <!-- Official Deadlock hero type and tags (edit here if you want to change or remove them) -->
          {meta_line}
          <h1 class="hero-display-name">{name}</h1>
          <!-- ADD YOUR OWN DESCRIPTION HERE (optional):
          <p style="margin-top:0.75rem;color:var(--cream);max-width:52ch;">
            Why this song fits {name}...
          </p>
          -->
        </div>

        <!-- Character image card: portrait automatically merged over its background photo -->
        <aside class="hero-art-showcase">
          <div class="hero-art-viewport" id="heroArtViewport"></div>
        </aside>
      </section>

      <!--
        Audio Player
        Automatically checks ../music/{file_key}.(mp3|wav|ogg|m4a|flac|webm|aac).
        To override with a custom filename, add data-audio-src="../music/Your_Song.mp3" to the section below.
      -->
      <section id="playerMount" aria-label="{name} audio player"></section>

      <!-- ADD ANY EXTRA SECTIONS (song link, notes, lyrics, etc.) BELOW THIS LINE -->
    </div>
  </main>

  <script src="../data/heroes.js"></script>
  <script src="../js/art-loader.js"></script>
  <script src="../js/player.js"></script>
  <script src="../js/hero-page.js"></script>
</body>
</html>
"""

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    heroes = load_heroes()
    n = len(heroes)
    for i, h in enumerate(heroes):
        prev_h = heroes[(i - 1) % n]
        next_h = heroes[(i + 1) % n]

        parts = []
        if h.get("heroType"):
            parts.append(html.escape(h["heroType"]))
        parts.extend(html.escape(t) for t in h.get("tags", []))
        meta_line = (
            f'<div class="hero-kicker">{" · ".join(parts)}</div>'
            if parts
            else ""
        )

        page = TEMPLATE.format(
            name=html.escape(h["name"]),
            file_key=h["fileKey"],
            meta_line=meta_line,
            prev_key=prev_h["fileKey"],
            prev_name=html.escape(prev_h["name"]),
            next_key=next_h["fileKey"],
            next_name=html.escape(next_h["name"]),
        )
        (OUT_DIR / f'{h["fileKey"]}.html').write_text(page, encoding="utf-8")
    print(f"Generated {n} hero pages.")

if __name__ == "__main__":
    main()
