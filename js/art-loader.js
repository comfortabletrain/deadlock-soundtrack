/*
 * Deadlock Soundtrack — Art Loader & Noir Poster Generator
 * --------------------------------------------------------
 * Resolution order for each hero's artwork:
 *   1. Local portrait/gameplay in assets/images/<fileKey>.(jpg|jpeg|png|webp)
 *      (Haze already ships with both attached screenshots!)
 *   2. Live official portrait from https://assets.deadlock-api.com/v2/heroes
 *      (cached in sessionStorage so it loads once per session)
 *   3. Bespoke halftone noir SVG poster matching the attached Haze card style
 */

window.DeadlockArt = (function () {
  const EYE_SVG = `
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="50" cy="50" r="46" stroke="currentColor" stroke-width="5"/>
      <circle cx="50" cy="50" r="24" stroke="currentColor" stroke-width="4"/>
      <circle cx="50" cy="50" r="10" fill="currentColor"/>
      <line x1="50" y1="4" x2="50" y2="26" stroke="currentColor" stroke-width="4"/>
      <line x1="50" y1="74" x2="50" y2="96" stroke="currentColor" stroke-width="4"/>
      <line x1="4" y1="50" x2="26" y2="50" stroke="currentColor" stroke-width="4"/>
      <line x1="74" y1="50" x2="96" y2="50" stroke="currentColor" stroke-width="4"/>
      <line x1="17" y1="17" x2="33" y2="33" stroke="currentColor" stroke-width="4"/>
      <line x1="67" y1="67" x2="83" y2="83" stroke="currentColor" stroke-width="4"/>
      <line x1="83" y1="17" x2="67" y2="33" stroke="currentColor" stroke-width="4"/>
      <line x1="33" y1="67" x2="17" y2="83" stroke="currentColor" stroke-width="4"/>
    </svg>`;

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function makePosterSvg(hero, mode) {
    const safeName = escapeXml(hero.name.toUpperCase());
    const safeRole = escapeXml((hero.heroType || '').toUpperCase());
    const fontSize = hero.name.length > 16 ? 42 : hero.name.length > 11 ? 56 : 72;
    const id = 'p_' + hero.fileKey.replace(/[^a-zA-Z0-9]/g, '') + '_' + (mode || 'card');
    const c1 = hero.accent || '#e8a849';
    const c2 = hero.accentSecondary || '#3f8482';

    return `
      <svg class="poster-fallback" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${safeName} Deadlock poster">
        <defs>
          <radialGradient id="${id}_glow" cx="62%" cy="42%" r="58%">
            <stop offset="0%" stop-color="${c1}" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="${c1}" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#0b0e0f" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${id}_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0a0d0e"/>
            <stop offset="50%" stop-color="#141e20"/>
            <stop offset="100%" stop-color="${c2}" stop-opacity="0.55"/>
          </linearGradient>
          <pattern id="${id}_dots" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.1" fill="#f2e9d8" fill-opacity="0.13"/>
          </pattern>
        </defs>
        <rect width="800" height="450" fill="url(#${id}_bg)"/>
        <!-- Diagonal noir slash matching Haze portrait -->
        <polygon points="350,0 800,0 800,450 220,450" fill="${c2}" fill-opacity="0.16"/>
        <polygon points="410,0 740,0 600,450 270,450" fill="#182022" fill-opacity="0.65"/>
        <!-- Sunburst occult disc -->
        <circle cx="510" cy="205" r="165" fill="url(#${id}_glow)"/>
        <circle cx="510" cy="205" r="128" fill="${c1}" fill-opacity="0.88"/>
        <!-- Subtle architectural lines -->
        <g stroke="#f2e9d8" stroke-opacity="0.10" stroke-width="1.5">
          <line x1="0" y1="120" x2="290" y2="450"/>
          <line x1="60" y1="0" x2="340" y2="450"/>
          <line x1="120" y1="0" x2="400" y2="450"/>
          <line x1="660" y1="0" x2="800" y2="210"/>
        </g>
        <!-- Deadlock segmented eye crest inside disc -->
        <g transform="translate(410, 105) scale(2)" opacity="0.92" color="#0d1213">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#0d1213" stroke-width="5"/>
          <circle cx="50" cy="50" r="20" fill="none" stroke="#0d1213" stroke-width="4"/>
          <circle cx="50" cy="50" r="8" fill="#0d1213"/>
          <line x1="50" y1="10" x2="50" y2="30" stroke="#0d1213" stroke-width="4"/>
          <line x1="50" y1="70" x2="50" y2="90" stroke="#0d1213" stroke-width="4"/>
          <line x1="10" y1="50" x2="30" y2="50" stroke="#0d1213" stroke-width="4"/>
          <line x1="70" y1="50" x2="90" y2="50" stroke="#0d1213" stroke-width="4"/>
          <line x1="22" y1="22" x2="36" y2="36" stroke="#0d1213" stroke-width="3.5"/>
          <line x1="64" y1="64" x2="78" y2="78" stroke="#0d1213" stroke-width="3.5"/>
          <line x1="78" y1="22" x2="64" y2="36" stroke="#0d1213" stroke-width="3.5"/>
          <line x1="36" y1="64" x2="22" y2="78" stroke="#0d1213" stroke-width="3.5"/>
        </g>
        <!-- Halftone grain -->
        <rect width="800" height="450" fill="url(#${id}_dots)"/>
        <!-- Sharp corner accent shard -->
        <polygon points="560,360 800,190 800,450 510,450" fill="${c1}" fill-opacity="0.72"/>
        <!-- Role eyebrow -->
        <text x="48" y="340" font-family="JetBrains Mono, monospace" font-size="16" letter-spacing="5" fill="${c1}">${safeRole}</text>
        <!-- Bold distressed title stamp -->
        <text x="44" y="408" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="${fontSize}" letter-spacing="4" fill="#f2e9d8" stroke="#0b0e0f" stroke-width="4" paint-order="stroke">${safeName}</text>
      </svg>`;
  }

  // Try to load an image URL into a Promise (resolves URL or rejects)
  function probeImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(url);
      img.onerror = () => reject(new Error('not found'));
      img.src = url;
    });
  }

  // Fetch & cache official Deadlock API hero image map in sessionStorage
  let apiPromise = null;
  function fetchApiHeroMap() {
    const cacheKey = 'deadlock_api_heroes_v2';
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) return Promise.resolve(JSON.parse(cached));
    } catch (_) {}

    if (apiPromise) return apiPromise;
    apiPromise = fetch('https://api.deadlock-api.com/v1/assets/heroes', { mode: 'cors' })
      .then((res) => {
        if (!res.ok) throw new Error('API error');
        return res.json();
      })
      .then((list) => {
        const map = {};
        (list || []).forEach((h) => {
          if (!h || !h.name) return;
          const norm = normalizeName(h.name);
          const imgs = h.images || {};
          const entry = {
            portrait:
              imgs.icon_hero_card_webp ||
              imgs.icon_hero_card ||
              imgs.icon_image_small_webp ||
              imgs.top_bar_vertical_image_webp ||
              null,
            gameplay:
              imgs.background_image_webp ||
              imgs.background_image ||
              imgs.hero_card_gloat_webp ||
              imgs.icon_hero_card_webp ||
              null
          };
          map[norm] = entry;
          if (norm === 'sinclair') map['themagnificentsinclair'] = entry;
        });
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(map));
        } catch (_) {}
        return map;
      })
      .catch(() => ({}));
    return apiPromise;
  }

  function normalizeName(name) {
    return String(name || '')
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]/g, '');
  }

  async function resolveHeroImage(hero, mode, basePath) {
    basePath = basePath || '';
    const isGameplay = mode === 'gameplay';

    // 1. Explicit pre-bundled local files (e.g. Haze)
    const explicit = isGameplay ? hero.localGameplay : hero.localPortrait;
    if (explicit) {
      const url = basePath + explicit;
      try {
        return { url: await probeImage(url), source: 'local' };
      } catch (_) {}
    }

    // 2. Check standard local drop-in names: assets/images/<fileKey>[_gameplay].(jpg|jpeg|png|webp)
    const suffix = isGameplay ? '_gameplay' : '';
    const exts = window.DEADLOCK_IMAGE_EXTS || ['jpg', 'jpeg', 'png', 'webp'];
    for (const ext of exts) {
      const candidate = `${basePath}assets/images/${hero.fileKey}${suffix}.${ext}`;
      try {
        return { url: await probeImage(candidate), source: 'local' };
      } catch (_) {}
    }

    // 3. Try live official Deadlock API (when user opens site with internet)
    const map = await fetchApiHeroMap();
    const entry = map[normalizeName(hero.name)] || map[normalizeName(hero.fileKey)];
    if (entry) {
      const apiUrl = isGameplay ? (entry.gameplay || entry.portrait) : (entry.portrait || entry.gameplay);
      if (apiUrl) {
        try {
          return { url: await probeImage(apiUrl), source: 'deadlock-api' };
        } catch (_) {}
      }
    }

    // 4. Bespoke fallback poster
    return { url: null, source: 'poster' };
  }

  return {
    EYE_SVG,
    makePosterSvg,
    resolveHeroImage,
    probeImage
  };
})();
