/*
 * Deadlock Soundtrack — Minimal Roster Gallery (index.html)
 * Renders local hero portraits layered directly over lightweight local background thumbnails.
 */

(function () {
  const heroes = window.DEADLOCK_HEROES || [];
  const grid = document.getElementById('rosterGrid');
  const searchInput = document.getElementById('heroSearch');
  const brandEye = document.getElementById('brandEye');
  if (brandEye) brandEye.innerHTML = window.DeadlockArt.EYE_SVG;

  let query = '';

  searchInput.addEventListener('input', () => {
    query = searchInput.value.trim().toLowerCase();
    render();
  });

  function matches(hero) {
    if (!query) return true;
    return [hero.name, hero.heroType, ...(hero.tags || [])].join(' ').toLowerCase().includes(query);
  }

  function cardMedia(hero) {
    if (hero.localPortrait && hero.localGameplay) {
      // Haze uses her uploaded full-frame portrait JPEG
      return `<img class="art-layer-bg" src="${hero.localPortrait}" alt="${hero.name}" loading="lazy" decoding="async"/>`;
    }
    return `
      <div class="hero-composite">
        <img class="art-layer-bg" src="assets/images/thumbs/${hero.fileKey}_gameplay.webp" alt="" aria-hidden="true" loading="lazy" decoding="async"/>
        <img class="art-layer-portrait" src="assets/images/${hero.fileKey}.webp" alt="${hero.name}" loading="lazy" decoding="async"/>
      </div>`;
  }

  function render() {
    const list = heroes.filter(matches);
    grid.innerHTML = list
      .map(
        (hero) => `
        <a class="hero-card" href="heroes/${hero.fileKey}.html" style="--hero-accent:${hero.accent};--hero-accent-2:${hero.accentSecondary};">
          <div class="hero-card-media">
            ${cardMedia(hero)}
          </div>
          <div class="hero-card-body">
            <h3 class="hero-card-name">${hero.name}</h3>
            ${hero.heroType ? `<div class="hero-card-type">${hero.heroType}</div>` : ''}
          </div>
        </a>`
      )
      .join('');
  }

  render();
})();
