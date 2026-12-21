#!/usr/bin/env python3
"""
Downloads official Deadlock hero portrait cards and background renders
from https://api.deadlock-api.com/v1/assets/heroes into assets/images/
so the site works 100% offline with local artwork copies.

Skips any file that already exists (so your custom Haze screenshots stay untouched!).
"""

import json
import pathlib
import re
import subprocess
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
DATA_FILE = ROOT / "data" / "heroes.js"
IMG_DIR = ROOT / "assets" / "images"
API_URL = "https://api.deadlock-api.com/v1/assets/heroes"

NAME_ALIASES = {
    "themagnificentsinclair": "sinclair",
    "moandkrill": "moandkrill",
}


def norm(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", name.lower().replace("&", "and"))


def load_local_heroes():
    text = DATA_FILE.read_text(encoding="utf-8")
    out = subprocess.check_output(
        ["node", "-e", f"const window={{}}; {text}; console.log(JSON.stringify(window.DEADLOCK_HEROES));"],
        text=True,
    )
    return json.loads(out)


def has_existing(stem: str) -> bool:
    for ext in ("jpg", "jpeg", "png", "webp"):
        if (IMG_DIR / f"{stem}.{ext}").exists():
            return True
    return False


def download(url: str, dest: pathlib.Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "DeadlockSoundtrack/1.0"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
        if len(data) < 512:
            raise ValueError(f"suspiciously small response ({len(data)} bytes)")
        dest.write_bytes(data)


def main():
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    local_heroes = load_local_heroes()

    print(f"Fetching hero metadata from {API_URL} ...")
    req = urllib.request.Request(API_URL, headers={"User-Agent": "DeadlockSoundtrack/1.0"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        api_heroes = json.loads(resp.read().decode("utf-8"))

    by_norm = {norm(h.get("name", "")): h for h in api_heroes if h.get("name")}
    saved = 0
    skipped = 0
    missing = []

    for h in local_heroes:
        key = h["fileKey"]
        nkey = norm(h["name"])
        lookup = NAME_ALIASES.get(nkey, nkey)
        api = by_norm.get(lookup) or by_norm.get(norm(key))
        if not api:
            print(f"  [miss] {h['name']} (not found in API)")
            missing.append(h["name"])
            continue
        imgs = api.get("images") or {}

        # 1. Portrait / Hero card art
        portrait_url = (
            imgs.get("icon_hero_card_webp")
            or imgs.get("icon_hero_card")
            or imgs.get("top_bar_vertical_image_webp")
            or imgs.get("top_bar_vertical_image")
            or imgs.get("icon_image_small_webp")
        )
        if has_existing(key):
            skipped += 1
        elif portrait_url:
            ext = ".webp" if ".webp" in portrait_url else ".png"
            dest = IMG_DIR / f"{key}{ext}"
            try:
                download(portrait_url, dest)
                print(f"  [ok]   {dest.name} ({dest.stat().st_size // 1024} KB)")
                saved += 1
            except Exception as exc:
                print(f"  [err]  {dest.name}: {exc}")
                missing.append(f"{h['name']} (portrait)")
        else:
            missing.append(f"{h['name']} (no portrait URL)")

        # 2. Full background / gameplay render art
        bg_url = (
            imgs.get("background_image_webp")
            or imgs.get("background_image")
            or imgs.get("hero_card_gloat_webp")
            or imgs.get("hero_card_gloat")
            or portrait_url
        )
        if has_existing(f"{key}_gameplay"):
            skipped += 1
        elif bg_url:
            ext = ".webp" if ".webp" in bg_url else ".png"
            dest = IMG_DIR / f"{key}_gameplay{ext}"
            try:
                download(bg_url, dest)
                print(f"  [ok]   {dest.name} ({dest.stat().st_size // 1024} KB)")
                saved += 1
            except Exception as exc:
                print(f"  [err]  {dest.name}: {exc}")
                missing.append(f"{h['name']} (gameplay)")

    print(f"\nDone. Downloaded: {saved}, Skipped existing: {skipped}, Missing/Errors: {len(missing)}")
    if missing:
        print("Missing:", missing)


if __name__ == "__main__":
    main()
