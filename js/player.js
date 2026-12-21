/*
 * Deadlock Soundtrack — Minimal Occult Audio Player
 * Auto-loads: ../music/<fileKey>.(mp3|wav|ogg|m4a|flac|webm|aac)
 */

window.DeadlockPlayer = (function () {
  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function mount(container, hero, opts) {
    opts = opts || {};
    const musicBase = opts.musicBase || '../music/';
    const prevHref = opts.prevHref || null;
    const nextHref = opts.nextHref || null;
    const exts = window.DEADLOCK_AUDIO_EXTS || ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'webm', 'aac'];

    container.className = 'dl-player';
    container.innerHTML = `
      <div class="dl-player-layout">
        <div class="dl-turntable">
          <canvas class="dl-ring-canvas" width="240" height="240"></canvas>
          <div class="dl-disc" id="dlDisc">
            <div class="dl-disc-sheen" aria-hidden="true"></div>
            <div class="dl-disc-label">
              <div class="eye-core">${window.DeadlockArt.EYE_SVG}</div>
            </div>
          </div>
          <div class="dl-tonearm" aria-hidden="true">
            <div class="dl-tonearm-pivot"></div>
            <div class="dl-tonearm-bar"></div>
            <div class="dl-tonearm-head"></div>
          </div>
        </div>

        <div class="dl-player-main">
          <div class="dl-track-meta">
            <div class="dl-track-title" id="dlTrackTitle">${hero.name}</div>
            <div class="dl-track-status" id="dlStatusText"></div>
          </div>

          <canvas class="dl-bars-canvas" id="dlBars" width="640" height="44"></canvas>

          <div class="dl-scrub-row">
            <span id="dlCurTime">0:00</span>
            <input class="dl-range" id="dlSeek" type="range" min="0" max="100" value="0" step="0.1" aria-label="Seek"/>
            <span id="dlDurTime">0:00</span>
          </div>

          <div class="dl-controls">
            <div class="dl-transport">
              ${prevHref ? `<a class="dl-ctrl-btn" href="${prevHref}" aria-label="Previous hero">⏮</a>` : ''}
              <button class="dl-ctrl-btn" id="dlBack10" type="button" aria-label="Rewind 10s">−10</button>
              <button class="dl-play-btn" id="dlPlayBtn" type="button" aria-label="Play / Pause">
                <svg id="dlPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>
              </button>
              <button class="dl-ctrl-btn" id="dlFwd10" type="button" aria-label="Forward 10s">+10</button>
              ${nextHref ? `<a class="dl-ctrl-btn" href="${nextHref}" aria-label="Next hero">⏭</a>` : ''}
            </div>

            <div class="dl-extras">
              <button class="dl-ctrl-btn" id="dlLoopBtn" type="button" aria-label="Loop">↻</button>
              <div class="dl-volume">
                <button class="dl-ctrl-btn" id="dlMuteBtn" type="button" aria-label="Mute" style="width:32px;height:32px;flex-shrink:0;">🔊</button>
                <input class="dl-range" id="dlVol" type="range" min="0" max="1" step="0.01" value="0.82" aria-label="Volume"/>
              </div>
            </div>
          </div>
        </div>
      </div>
      <audio id="dlAudio" preload="metadata"></audio>
    `;

    const audio = container.querySelector('#dlAudio');
    const playBtn = container.querySelector('#dlPlayBtn');
    const playIcon = container.querySelector('#dlPlayIcon');
    const seek = container.querySelector('#dlSeek');
    const curTimeEl = container.querySelector('#dlCurTime');
    const durTimeEl = container.querySelector('#dlDurTime');
    const vol = container.querySelector('#dlVol');
    const muteBtn = container.querySelector('#dlMuteBtn');
    const loopBtn = container.querySelector('#dlLoopBtn');
    const back10 = container.querySelector('#dlBack10');
    const fwd10 = container.querySelector('#dlFwd10');
    const statusText = container.querySelector('#dlStatusText');
    const ringCanvas = container.querySelector('.dl-ring-canvas');
    const barsCanvas = container.querySelector('#dlBars');

    const ringCtx = ringCanvas.getContext('2d');
    const barsCtx = barsCanvas.getContext('2d');

    audio.volume = Number(vol.value);

    let audioCtx = null;
    let analyser = null;
    let freqData = null;
    let sourceCreated = false;
    let isLoaded = false;
    let phase = 0;

    function ensureAudioGraph() {
      if (sourceCreated) {
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        return;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        const src = audioCtx.createMediaElementSource(audio);
        src.connect(analyser);
        analyser.connect(audioCtx.destination);
        freqData = new Uint8Array(analyser.frequencyBinCount);
        sourceCreated = true;
      } catch (_) {}
    }

    function setPlayIcon(playing) {
      playIcon.innerHTML = playing
        ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
        : '<polygon points="6,4 20,12 6,20"/>';
      container.classList.toggle('is-playing', playing);
    }

    async function probeLocalMusic() {
      // Optional manual override: set data-audio-src="../music/YourFile.mp3" on #playerMount
      const manualSrc = container.dataset.audioSrc;
      if (manualSrc) {
        audio.src = manualSrc;
        audio.load();
        isLoaded = true;
        statusText.textContent = manualSrc.split('/').pop();
        statusText.classList.add('ready');
        return;
      }

      if (!/^https?:$/i.test(location.protocol)) {
        audio.src = `${musicBase}${hero.fileKey}.mp3`;
        return;
      }
      for (const ext of exts) {
        const candidate = `${musicBase}${hero.fileKey}.${ext}`;
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          if (res.ok) {
            audio.src = candidate;
            audio.load();
            isLoaded = true;
            statusText.textContent = `${hero.fileKey}.${ext}`;
            statusText.classList.add('ready');
            return;
          }
        } catch (_) {}
      }
    }

    probeLocalMusic();

    playBtn.addEventListener('click', () => {
      if (!audio.src) return;
      ensureAudioGraph();
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => setPlayIcon(true));
    audio.addEventListener('pause', () => setPlayIcon(false));
    audio.addEventListener('ended', () => setPlayIcon(false));

    audio.addEventListener('loadedmetadata', () => {
      isLoaded = true;
      durTimeEl.textContent = fmtTime(audio.duration);
      seek.max = audio.duration || 100;
      statusText.classList.add('ready');
    });

    audio.addEventListener('timeupdate', () => {
      if (!Number.isFinite(audio.duration)) return;
      seek.value = audio.currentTime;
      curTimeEl.textContent = fmtTime(audio.currentTime);
    });

    seek.addEventListener('input', () => {
      if (!Number.isFinite(audio.duration)) return;
      audio.currentTime = Number(seek.value);
      curTimeEl.textContent = fmtTime(audio.currentTime);
    });

    back10.addEventListener('click', () => {
      audio.currentTime = Math.max(0, (audio.currentTime || 0) - 10);
    });

    fwd10.addEventListener('click', () => {
      audio.currentTime = Math.min(audio.duration || 0, (audio.currentTime || 0) + 10);
    });

    vol.addEventListener('input', () => {
      audio.volume = Number(vol.value);
      audio.muted = audio.volume === 0;
      muteBtn.textContent = audio.muted ? '🔇' : audio.volume < 0.45 ? '🔉' : '🔊';
    });

    muteBtn.addEventListener('click', () => {
      audio.muted = !audio.muted;
      muteBtn.textContent = audio.muted ? '🔇' : '🔊';
    });

    loopBtn.addEventListener('click', () => {
      audio.loop = !audio.loop;
      loopBtn.classList.toggle('active', audio.loop);
    });

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        playBtn.click();
      } else if (e.key === 'ArrowLeft') {
        audio.currentTime = Math.max(0, (audio.currentTime || 0) - 5);
      } else if (e.key === 'ArrowRight') {
        audio.currentTime = Math.min(audio.duration || 0, (audio.currentTime || 0) + 5);
      } else if (e.key.toLowerCase() === 'm') {
        muteBtn.click();
      } else if (e.key.toLowerCase() === 'l') {
        loopBtn.click();
      }
    });

    function drawVisualizers() {
      phase += audio.paused ? 0.012 : 0.04;
      const accent = hero.accent || '#e8a849';
      const accent2 = hero.accentSecondary || '#3f8482';

      const levels = analyser && !audio.paused ? (analyser.getByteFrequencyData(freqData), freqData) : null;

      // Subtle ring around turntable
      const rw = ringCanvas.width;
      const rh = ringCanvas.height;
      const cx = rw / 2;
      const cy = rh / 2;
      const baseR = 96;
      const spikes = 40;
      ringCtx.clearRect(0, 0, rw, rh);

      for (let i = 0; i < spikes; i++) {
        const ang = (i / spikes) * Math.PI * 2 - Math.PI / 2;
        const val = levels
          ? levels[i % levels.length] / 255
          : (Math.sin(phase * 2 + i * 0.45) * 0.5 + 0.5) * (isLoaded && !audio.paused ? 0.55 : 0.10);
        const len = 4 + val * 18;
        ringCtx.beginPath();
        ringCtx.moveTo(cx + Math.cos(ang) * baseR, cy + Math.sin(ang) * baseR);
        ringCtx.lineTo(cx + Math.cos(ang) * (baseR + len), cy + Math.sin(ang) * (baseR + len));
        ringCtx.strokeStyle = i % 2 === 0 ? accent : accent2;
        ringCtx.globalAlpha = 0.25 + val * 0.7;
        ringCtx.lineWidth = 2.5;
        ringCtx.lineCap = 'round';
        ringCtx.stroke();
      }
      ringCtx.globalAlpha = 1;

      // Bar visualizer
      const bw = barsCanvas.width;
      const bh = barsCanvas.height;
      barsCtx.clearRect(0, 0, bw, bh);
      const count = 48;
      const gap = 4;
      const barW = (bw - gap * (count + 1)) / count;

      for (let i = 0; i < count; i++) {
        const val = levels
          ? levels[i % levels.length] / 255
          : (Math.sin(phase * 1.6 + i * 0.32) * 0.5 + 0.5) * (isLoaded && !audio.paused ? 0.55 : 0.12) + 0.03;
        const barH = Math.max(2, val * (bh - 8));
        const x = gap + i * (barW + gap);
        const y = (bh - barH) / 2;
        barsCtx.fillStyle = i % 3 === 0 ? accent2 : accent;
        barsCtx.globalAlpha = 0.35 + val * 0.65;
        barsCtx.fillRect(x, y, barW, barH);
      }
      barsCtx.globalAlpha = 1;

      requestAnimationFrame(drawVisualizers);
    }

    drawVisualizers();
  }

  return { mount };
})();
