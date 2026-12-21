/*
 * Deadlock Soundtrack — Minimal Hero Page Controller
 * Loads local hero portrait directly over its full-resolution local background photo.
 */

(function () {
  const fileKey = document.body.dataset.heroKey;
  const heroes = window.DEADLOCK_HEROES || [];
  const idx = heroes.findIndex((h) => h.fileKey === fileKey);
  if (idx === -1) return;

  const hero = heroes[idx];
  const prevHero = heroes[(idx - 1 + heroes.length) % heroes.length];
  const nextHero = heroes[(idx + 1) % heroes.length];

  document.documentElement.style.setProperty('--hero-accent', hero.accent);
  document.documentElement.style.setProperty('--hero-accent-2', hero.accentSecondary);

  const brandEye = document.getElementById('brandEye');
  if (brandEye) brandEye.innerHTML = window.DeadlockArt.EYE_SVG;

  const backdropImg = document.getElementById('heroBackdropImg');
  const viewport = document.getElementById('heroArtViewport');

  if (hero.localPortrait && hero.localGameplay) {
    // Haze uses her uploaded full-frame screenshots
    backdropImg.src = `../${hero.localGameplay}`;
    backdropImg.style.opacity = '1';
    viewport.innerHTML = `<img class="art-layer-bg" src="../${hero.localPortrait}" alt="${hero.name}" decoding="async"/>`;
  } else {
    const bgUrl = `../assets/images/${hero.fileKey}_gameplay.webp`;
    const fgUrl = `../assets/images/${hero.fileKey}.webp`;
    backdropImg.src = bgUrl;
    backdropImg.style.opacity = '1';
    viewport.innerHTML = `
      <div class="hero-composite">
        <img class="art-layer-bg" src="../assets/images/thumbs/${hero.fileKey}_gameplay.webp" alt="" aria-hidden="true" decoding="async"/>
        <img class="art-layer-portrait" src="${fgUrl}" alt="${hero.name}" decoding="async"/>
      </div>`;
  }

  window.DeadlockPlayer.mount(document.getElementById('playerMount'), hero, {
    musicBase: '../music/',
    prevHref: `${prevHero.fileKey}.html`,
    nextHref: `${nextHero.fileKey}.html`
  });
})();
