/* ==========================================================================
   FREQUENCY 40.4: THE DEAD AIR ARCHIVE — HAX-404 ENGINE
   Zero-dependency JS: Deterministic FNV-1a URL Hashing, Multi-Segment
   Levenshtein Recovery, LocalStorage Archive & Guestbook, 3-Language Wayfinding,
   Canvas 2D Signal Card PNG Export, High-DPI Oscilloscope & Web Audio Engine
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'hax404_archive_v1';
  const GUESTBOOK_KEY = 'hax404_guestbook_v1';
  const LANG_KEY = 'hax404_lang_v1';

  const MIN_FREQ = 40.0;
  const MAX_FREQ = 108.0;
  const BAND_MIN = 88.1;
  const BAND_STEPS = 199; // 88.1 .. 107.9 in 0.1 MHz steps
  const AUX_FREQ = 40.4;
  const LOCK_TOLERANCE = 0.2;
  const METER_RANGE = 1.5;
  const LOCK_HOLD_MS = 800;

  const PHANTOM_ECHOES = [
    { freq: 66.6, label: 'PHANTOM ECHO: ICE BUOY DRIFT', pitch: 440 },
    { freq: 77.7, label: 'PHANTOM ECHO: REEL SPOOL HUM', pitch: 587.33 },
    { freq: 99.9, label: 'PHANTOM ECHO: NUMBERS 4-0-4', pitch: 659.25 }
  ];

  const I18N = {
    en: {
      notFoundBadge: '404 // PAGE NOT FOUND',
      notFoundCopy: 'Route uncharted. You are listening to coastal dead air.',
      backHome: '← Back to Earth (Home)',
      loggedLabel: 'LOGGED:',
      soundOff: '[ SOUND: OFF ]',
      soundOn: '[ SOUND: ON ]',
      recoveryBadge: 'CHART RECOVERY',
      didYouMean: 'Did you mean',
      jumpSignal: '[Jump to Signal ↗]',
      autoTune: '[ AUTO-TUNE TO SIGNAL ]',
      standbyTitle: 'Sweep the dial to intercept the last broadcast',
      standbyCopy:
        'Look for the worn phosphor smudge along the glass tuning scale, watch the 5-bar meter rise within ±1.5 FM, and hold within ±0.2 FM for 0.8s to recover the transcript—or jump directly back to Earth.',
      guestbookTitle: 'Leave a Note for the Next Lost Visitor',
      guestbookSubmit: 'Stamp Logbook',
      footerArchive: 'Archive',
      footerAbout: 'About',
      footerContact: 'Contact'
    },
    es: {
      notFoundBadge: '404 // PÁGINA NO ENCONTRADA',
      notFoundCopy: 'Ruta sin cartografiar. Escuchas aire muerto costero.',
      backHome: '← Volver a Tierra (Inicio)',
      loggedLabel: 'REGISTRO:',
      soundOff: '[ SONIDO: NO ]',
      soundOn: '[ SONIDO: SÍ ]',
      recoveryBadge: 'RUTA SUGERIDA',
      didYouMean: '¿Quisiste decir',
      jumpSignal: '[Ir a la Señal ↗]',
      autoTune: '[ SINTONIZAR SEÑAL ]',
      standbyTitle: 'Barre el dial para interceptar la última emisión',
      standbyCopy:
        'Busca la marca gastada de fósforo en el cristal, observa subir el medidor dentro de ±1.5 FM y mantén ±0.2 FM durante 0.8s para recuperar el mensaje—o regresa directamente al inicio.',
      guestbookTitle: 'Deja una nota para el próximo viajero perdido',
      guestbookSubmit: 'Sellar Bitácora',
      footerArchive: 'Archivo',
      footerAbout: 'Acerca',
      footerContact: 'Contacto'
    },
    ja: {
      notFoundBadge: '404 // ページが見つかりません',
      notFoundCopy: '未登録の航路です。沿岸のデッドエアを受信しています。',
      backHome: '← 地球（ホーム）へ戻る',
      loggedLabel: '記録:',
      soundOff: '[ 音声: OFF ]',
      soundOn: '[ 音声: ON ]',
      recoveryBadge: '航路復元',
      didYouMean: 'もしかして',
      jumpSignal: '[信号へ移動 ↗]',
      autoTune: '[ 自動チューニング ]',
      standbyTitle: 'ダイヤルを合わせて最後の放送を受信',
      standbyCopy:
        '目盛り上の擦れた琥珀色の印の近くへ合わせ、±1.5 FM 以内でゲージが反応したら ±0.2 FM で 0.8秒 保持すると記録を復元します。ホームへすぐ戻ることもできます。',
      guestbookTitle: '次の迷子への記録を残す',
      guestbookSubmit: '記録を残す',
      footerArchive: 'アーカイブ',
      footerAbout: '概要',
      footerContact: '連絡先'
    }
  };

  const TRANSMISSIONS = [
    {
      id: 0,
      sector: 'SECTOR 01 // HARBOR BAR APPROACH',
      title: 'Harbor Bar Pilot Cutter #4',
      callsign: 'OP. T. BRENNAN • CUTTER HAX-04',
      timestamp: '1978-11-14 • 03:41 UTC',
      bandHint: '88.1 – 91.3 FM',
      text:
        'HAX-404 relay, this is Cutter Four off the outer breakwater. Dead calm tonight—no swell, no radar return—yet a hull is sliding past the channel markers on an incoming tide. Every iron bell buoy is ringing one full beat ahead of her wake. She just cleared Pier Nine under zero bridge lights. The wheelhouse glass is warm, the kettle is steaming inside, and nobody is standing at the helm.'
    },
    {
      id: 1,
      sector: 'SECTOR 02 // UNMANNED NUMBERS RELAY',
      title: 'Night Shift Cipher Reel B-09',
      callsign: 'VOICE ARCHIVE // TAPE LOOP 44',
      timestamp: '1978-11-14 • 03:52 UTC',
      bandHint: '91.4 – 94.6 FM',
      text:
        'Four-zero-four, one-nine. Zero-eight-eight, one-two. Four-zero-four, zero-zero— [TAPE DRIFT] —Forgive the interruption. I missed the final ferry back to the mainland, and the brass storm door downstairs is unlatched again. If you are turning a dial out there in the static, stay on your own frequency. Do not look up when the voice starts reading the initials of everyone listening tonight.'
    },
    {
      id: 2,
      sector: 'SECTOR 03 // SUBMARINE TELEGRAPH LINE',
      title: 'Abyssal Repeater Buoy 7',
      callsign: 'TECH-3 E. OSEI • LINE HAX-C',
      timestamp: '1978-11-14 • 03:57 UTC',
      bandHint: '94.7 – 98.0 FM',
      text:
        'Repeater Seven test log, depth three thousand eight hundred meters off the shelf drop. Impedance just dropped to zero, then something began splicing warm copper silence between our Morse pulses. I keyed the hydrophone check and heard a steady three-second breath looping up from the seafloor—three seconds behind my own chest, in my own voice, before I even inhaled.'
    },
    {
      id: 3,
      sector: 'SECTOR 04 // TIDAL GAUGE K-12',
      title: 'St. Jude Tidal Weir K-12',
      callsign: 'OP. MAREN VANE • OUTER SHOALS',
      timestamp: '1978-11-14 • 04:01 UTC',
      bandHint: '98.1 – 101.3 FM',
      text:
        'Station HAX-404, Tide Gauge Twelve logging negative nine meters at the weir wall. The brass tide clock has chimed low water for nineteen straight hours while the sea drained past the continental shoals, laying bare wooden hulls older than printed charts. Now the entire horizon is standing upright in the dark, coming back all at once, lit from beneath by ship lanterns.'
    },
    {
      id: 4,
      sector: 'SECTOR 05 // UPPER-AIR METEO RIG',
      title: 'Upper-Air Meteo Sonde-11',
      callsign: 'SONDE-11 // BAROMETER ZERO',
      timestamp: '1978-11-14 • 04:02 UTC',
      bandHint: '101.4 – 104.6 FM',
      text:
        'Midnight radiosonde release entering stationary violet squall bearing zero-four-zero. Altitude stabilized at fourteen thousand two hundred feet—telemetry stopped climbing and began reporting sea-level pressure, nine hundred ninety-four millibars, plus salt-spray conductivity across the thermistor. Whatever is suspended inside those clouds, the ocean is no longer beneath us.'
    },
    {
      id: 5,
      sector: 'SECTOR 06 // CAPE ASHES LIGHTHOUSE',
      title: 'Cape Ashes Fresnel Tower IV',
      callsign: 'KEEPER H. SOLIS • LANTERN ROOM',
      timestamp: '1978-11-14 • 04:03 UTC',
      bandHint: '104.7 – 107.9 FM',
      text:
        'Freighter Pale Meridian crossed the fog line at zero-two-eleven showing no masthead lamps. I flashed our Aldis shutter twice; from inside the mist, a signal lamp answered in crisp Morse spelling out my childhood street address on Elm Wharf. When the Fresnel beam swept back across the cove, the water lay flat as pewter—yet wet boots are climbing the iron spiral stair.'
    }
  ];

  const DISTRESS_BEACON = {
    sector: 'AUX-404 // BLACK BOX CARRIER',
    title: 'Master Console — 04:04 UTC Carrier Loop',
    callsign: 'SUPERVISOR MARA VANCE • HAX-404 MASTER DESK',
    timestamp: '1978-11-14 • 04:04 UTC',
    text:
      'This is Night Supervisor Mara Vance at HAX-404 Master Console. At 04:04 UTC every coastal relay—K-12, Cape Ashes, Trench Line C, Reel B-09, Sonde-11, and Pilot Cutter Four—stopped acknowledging clock sync simultaneously. Salt water is seeping up through the dry conduit floor. If you drifted off the harbor chart onto an unlisted URL, turn back toward home and do not answer if the dial calls your name.'
  };

  const SEED_GUESTBOOK = [
    {
      handle: 'mariner-09',
      path: '/harbor/fog',
      freq: '89.7 FM',
      time: '02:18 UTC',
      note: 'Followed a broken bookmark into the squall. Leaving a lantern lit for whoever tunes next.'
    },
    {
      handle: 'nightwatch',
      path: '/pier-12',
      freq: '93.1 FM',
      time: '03:04 UTC',
      note: 'The 40.4 carrier started humming right before my compass stopped spinning. Take the home route.'
    },
    {
      handle: 'signal-k',
      path: '/deep/sector',
      freq: '102.8 FM',
      time: '03:49 UTC',
      note: 'Heard my own keyboard clicks echo back three seconds late. Safe harbor is just one click north.'
    }
  ];

  /* ------------------------------------------------------------------------
     Shared Utilities: Path Normalization, FNV-1a Hash, Levenshtein & Storage
     ------------------------------------------------------------------------ */

  function normalizePath(rawPath) {
    let decoded = rawPath || '/';
    try {
      decoded = decodeURIComponent(decoded);
    } catch (_) {
      // Preserve raw path safely if malformed percent-encoding appears
    }
    let clean = decoded.trim().replace(/\/{2,}/g, '/');
    if (clean.length > 1 && clean.endsWith('/')) {
      clean = clean.slice(0, -1);
    }
    return clean || '/';
  }

  function fnv1a32(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i += 1) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
  }

  function hashPathToSignal(rawPath) {
    const normalized = normalizePath(rawPath);
    const lower = normalized.toLowerCase();
    if (lower === '/' || lower === '' || lower === '/404' || lower === '/404.html') {
      return {
        normalizedPath: normalized,
        targetFreq: AUX_FREQ,
        sectorIndex: -1,
        isDefault404: true
      };
    }

    const hash = fnv1a32(lower);
    const offset = hash % BAND_STEPS;
    const freqTenths = Math.round(BAND_MIN * 10) + offset;
    const targetFreq = Number((freqTenths / 10).toFixed(1));
    const sectorIndex = Math.min(5, Math.floor((offset / BAND_STEPS) * 6));

    return {
      normalizedPath: normalized,
      targetFreq,
      sectorIndex,
      isDefault404: false
    };
  }

  function levenshtein(a, b) {
    const lenA = a.length;
    const lenB = b.length;
    const prev = new Array(lenB + 1);
    const curr = new Array(lenB + 1);

    for (let j = 0; j <= lenB; j += 1) {
      prev[j] = j;
    }

    for (let i = 1; i <= lenA; i += 1) {
      curr[0] = i;
      for (let j = 1; j <= lenB; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(
          prev[j] + 1,
          curr[j - 1] + 1,
          prev[j - 1] + cost
        );
      }
      for (let j = 0; j <= lenB; j += 1) {
        prev[j] = curr[j];
      }
    }
    return prev[lenB];
  }

  function evaluateRouteRecovery(rawPath) {
    const clean = normalizePath(rawPath).toLowerCase().replace(/\.html?$/, '');
    if (!clean || clean === '/' || clean === '/404') return null;

    const segments = clean.split('/').filter(Boolean);
    const tail = segments.length ? `/${segments[segments.length - 1]}` : clean;
    const candidates = tail !== clean ? [clean, tail] : [clean];

    const primaryTargets = [
      { label: '/archive', href: './#archive' },
      { label: '/about', href: './#about' },
      { label: '/contact', href: './#contact' }
    ];

    let bestMatch = null;
    let bestDist = Infinity;

    for (const candidate of candidates) {
      for (const target of primaryTargets) {
        const dist = levenshtein(candidate, target.label);
        const maxAllowed = target.label.length <= 6 ? 2 : 3;
        if (dist <= maxAllowed && dist < bestDist) {
          bestDist = dist;
          bestMatch = target;
        }
      }
    }

    if (bestMatch) return bestMatch;

    const synonymRoutes = [
      { words: ['/contact-us', '/contactus', '/support', '/help', '/reach'], target: { label: '/contact', href: './#contact' } },
      { words: ['/about-us', '/aboutus', '/info', '/story', '/team'], target: { label: '/about', href: './#about' } },
      { words: ['/archives', '/signals', '/logs', '/stations'], target: { label: '/archive', href: './#archive' } },
      { words: ['/home', '/hom', '/index', '/indx', '/main', '/start'], target: { label: '/', href: './' } }
    ];

    for (const candidate of candidates) {
      for (const group of synonymRoutes) {
        for (const word of group.words) {
          if (levenshtein(candidate, word) <= 1) {
            return group.target;
          }
        }
      }
    }

    return null;
  }

  function readStorageJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function writeStorageJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota or private-mode restrictions cleanly
    }
  }

  function readArchiveState() {
    const parsed = readStorageJson(STORAGE_KEY, null);
    if (!parsed || typeof parsed !== 'object') {
      return { sectors: [], beaconFound: false };
    }
    const sectors = Array.isArray(parsed.sectors)
      ? [...new Set(parsed.sectors.filter((n) => Number.isInteger(n) && n >= 0 && n <= 5))]
      : [];
    return { sectors, beaconFound: Boolean(parsed.beaconFound) };
  }

  function readGuestbook() {
    const stored = readStorageJson(GUESTBOOK_KEY, null);
    if (!Array.isArray(stored) || stored.length === 0) {
      return [...SEED_GUESTBOOK];
    }
    return stored.slice(0, 12);
  }

  function renderGuestbookList(listEl, countEl) {
    if (!listEl) return;
    const entries = readGuestbook();
    listEl.innerHTML = '';

    entries.slice(0, 6).forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'guestbook-item';

      const meta = document.createElement('div');
      meta.className = 'guestbook-meta';

      const handleSpan = document.createElement('span');
      handleSpan.textContent = `@${entry.handle || 'wanderer-404'} • ${entry.freq || '40.4 FM'}`;

      const originSpan = document.createElement('span');
      originSpan.className = 'guestbook-origin';
      originSpan.textContent = `${entry.path || '/404'} • ${entry.time || '00:00 UTC'}`;

      meta.append(handleSpan, originSpan);

      const msgP = document.createElement('p');
      msgP.className = 'guestbook-msg';
      msgP.textContent = entry.note || '';

      li.append(meta, msgP);
      listEl.appendChild(li);
    });

    if (countEl) {
      countEl.textContent = `${entries.length} ENTRIES LOGGED`;
    }
  }

  function updateArchivePips(countEl, pipsContainer, state) {
    if (countEl) {
      countEl.textContent = `${state.sectors.length}/6`;
    }
    if (pipsContainer) {
      const pips = pipsContainer.querySelectorAll('.pip');
      pips.forEach((pip, idx) => {
        pip.classList.toggle('is-logged', state.sectors.includes(idx));
      });
    }
  }

  function detectInitialLang() {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (_) {
      // Ignore
    }
    const navLang = (navigator.language || 'en').toLowerCase();
    if (navLang.startsWith('es')) return 'es';
    if (navLang.startsWith('ja')) return 'ja';
    return 'en';
  }

  function copyTextSafely(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function generateSignalCardPng(txData, freqValue, originPath, loggedCount) {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background cabinet void
    ctx.fillStyle = '#0A0809';
    ctx.fillRect(0, 0, 960, 540);

    // Subtle horizontal scanlines
    ctx.fillStyle = 'rgba(244, 239, 230, 0.025)';
    for (let y = 0; y < 540; y += 4) {
      ctx.fillRect(0, y, 960, 1);
    }

    // Outer & inner brass borders
    ctx.strokeStyle = '#D4A359';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 912, 492);
    ctx.strokeStyle = 'rgba(244, 239, 230, 0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(34, 34, 892, 472);

    // Header metadata
    ctx.fillStyle = '#D4A359';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('HAX-404 // THE DEAD AIR ARCHIVE', 56, 72);

    ctx.fillStyle = '#B8AFA2';
    ctx.font = '14px monospace';
    ctx.fillText(`SIGNAL ORIGIN: ${originPath}`, 56, 98);
    ctx.fillText(`LOGGED TRANSMISSIONS: ${loggedCount}/6`, 650, 72);

    // Angled red rubber stamp
    ctx.save();
    ctx.translate(715, 134);
    ctx.rotate(-0.04);
    ctx.strokeStyle = '#D9383A';
    ctx.lineWidth = 3;
    ctx.strokeRect(-185, -24, 370, 42);
    ctx.fillStyle = 'rgba(217, 56, 58, 0.12)';
    ctx.fillRect(-185, -24, 370, 42);
    ctx.fillStyle = '#D9383A';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SIGNAL LOCKED — TRANSCRIPT RECOVERED', 0, 3);
    ctx.restore();

    // Frequency & Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#D4A359';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(`${freqValue.toFixed(1)} FM`, 56, 160);

    ctx.fillStyle = '#F4EFE6';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(txData.title, 56, 206);

    ctx.fillStyle = '#F06A6C';
    ctx.font = '14px monospace';
    ctx.fillText(`${txData.sector}  •  ${txData.callsign}  •  ${txData.timestamp}`, 56, 234);

    // Divider
    ctx.strokeStyle = 'rgba(244, 239, 230, 0.16)';
    ctx.beginPath();
    ctx.moveTo(56, 254);
    ctx.lineTo(904, 254);
    ctx.stroke();

    // Word-wrapped transcript body
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '18px monospace';
    const words = txData.text.split(' ');
    let line = '';
    let lineY = 290;
    const maxWidth = 840;

    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth) {
        ctx.fillText(line, 56, lineY);
        line = words[i];
        lineY += 28;
        if (lineY > 432) break;
      } else {
        line = testLine;
      }
    }
    if (line && lineY <= 432) {
      ctx.fillText(line, 56, lineY);
    }

    // Bottom miniature carrier waveform trace
    ctx.strokeStyle = '#D4A359';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 56; x <= 904; x += 4) {
      const u = (x - 56) / 848;
      const y = 472 + Math.sin(u * Math.PI * 14) * 10 * Math.sin(u * Math.PI * 3);
      if (x === 56) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const triggerDownload = (url) => {
      const link = document.createElement('a');
      link.href = url;
      link.download = `hax404-transmission-${freqValue.toFixed(1)}fm.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const objUrl = URL.createObjectURL(blob);
        triggerDownload(objUrl);
        window.setTimeout(() => URL.revokeObjectURL(objUrl), 1500);
      }, 'image/png');
    } else {
      triggerDownload(canvas.toDataURL('image/png'));
    }
  }

  /* ------------------------------------------------------------------------
     Landing Page Controller (index.html)
     ------------------------------------------------------------------------ */

  function initHomePage() {
    const countEl = document.getElementById('home-logged-count');
    const pipsEl = document.getElementById('home-sector-pips');
    const resetBtn = document.getElementById('reset-archive-btn');
    const customForm = document.getElementById('custom-route-form');
    const customInput = document.getElementById('custom-route-input');
    const homeGuestbookList = document.getElementById('home-guestbook-list');

    function syncHomeCards() {
      const state = readArchiveState();
      updateArchivePips(countEl, pipsEl, state);
      document.querySelectorAll('.route-card[data-sector]').forEach((card) => {
        const idx = Number(card.getAttribute('data-sector'));
        card.classList.toggle('is-discovered', state.sectors.includes(idx));
      });
    }

    syncHomeCards();
    renderGuestbookList(homeGuestbookList, null);

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        writeStorageJson(STORAGE_KEY, { sectors: [], beaconFound: false });
        syncHomeCards();
        resetBtn.textContent = 'Log Cleared (0/6)';
        window.setTimeout(() => {
          resetBtn.textContent = 'Reset Log (0/6)';
        }, 1600);
      });
    }

    if (customForm && customInput) {
      customForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const raw = customInput.value.trim() || '/sector-9/lost-ship';
        const cleanTarget = raw.startsWith('/') ? raw : `/${raw}`;
        window.location.assign(cleanTarget);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Procedural Web Audio Engine (Zero External Assets, Muted by Default)
     ------------------------------------------------------------------------ */

  class RadioAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.masterGain = null;
      this.staticGain = null;
      this.staticFilter = null;
      this.humGain = null;
      this.beatOsc = null;
      this.beatGain = null;
      this.lastClickTime = 0;
      this.morseTimer = null;
      this.morseStep = 0;
      this.isLocked = false;
      this.isAux = false;
    }

    createPinkNoiseBuffer(ctx) {
      const seconds = 3;
      const length = ctx.sampleRate * seconds;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;

      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
        output[i] = Math.max(-1, Math.min(1, pink));
      }
      return buffer;
    }

    initGraph() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.ratio.value = 6;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;
      this.masterGain = masterGain;

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = this.createPinkNoiseBuffer(ctx);
      noiseSource.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 1050;
      bandpass.Q.value = 1.4;
      this.staticFilter = bandpass;

      const staticGain = ctx.createGain();
      staticGain.gain.value = 0.18;
      this.staticGain = staticGain;

      noiseSource.connect(bandpass);
      bandpass.connect(staticGain);
      staticGain.connect(compressor);
      noiseSource.start();

      const humOsc1 = ctx.createOscillator();
      humOsc1.type = 'sine';
      humOsc1.frequency.value = 58;

      const humOsc2 = ctx.createOscillator();
      humOsc2.type = 'triangle';
      humOsc2.frequency.value = 116.5;

      const humFilter = ctx.createBiquadFilter();
      humFilter.type = 'lowpass';
      humFilter.frequency.value = 180;

      const humGain = ctx.createGain();
      humGain.gain.value = 0.01;
      this.humGain = humGain;

      humOsc1.connect(humFilter);
      humOsc2.connect(humFilter);
      humFilter.connect(humGain);
      humGain.connect(compressor);
      humOsc1.start();
      humOsc2.start();

      const beatOsc = ctx.createOscillator();
      beatOsc.type = 'sine';
      beatOsc.frequency.value = 420;
      const beatGain = ctx.createGain();
      beatGain.gain.value = 0.0;
      this.beatOsc = beatOsc;
      this.beatGain = beatGain;

      beatOsc.connect(beatGain);
      beatGain.connect(compressor);
      beatOsc.start();

      return true;
    }

    toggle() {
      if (!this.ctx && !this.initGraph()) {
        return false;
      }

      this.enabled = !this.enabled;
      const now = this.ctx.currentTime;

      if (this.enabled) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.32, now, 0.06);
        if (this.isLocked) {
          this.startMorseLoop();
        }
      } else {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0, now, 0.04);
        this.stopMorseLoop();
      }
      return this.enabled;
    }

    updateSignal(currentFreq, activeDelta, isLocked, isAuxCarrier) {
      this.isLocked = isLocked;
      this.isAux = isAuxCarrier;

      if (!this.ctx || !this.enabled) return;

      const now = this.ctx.currentTime;
      const clarity = Math.max(0, 1 - activeDelta / METER_RANGE);

      const targetStatic = isLocked ? 0.016 : Math.max(0.025, 0.2 * (1 - clarity * 0.88));
      this.staticGain.gain.setTargetAtTime(targetStatic, now, 0.05);

      const bandRatio = (currentFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);
      this.staticFilter.frequency.setTargetAtTime(680 + bandRatio * 960, now, 0.05);

      const targetHum = 0.008 + clarity * 0.042;
      this.humGain.gain.setTargetAtTime(targetHum, now, 0.06);

      if (activeDelta > 0.06 && activeDelta <= 1.8) {
        const beatFreq = 160 + activeDelta * 480;
        const beatAmt = 0.016 * (1 - activeDelta / 1.8);
        this.beatOsc.frequency.setTargetAtTime(beatFreq, now, 0.03);
        this.beatGain.gain.setTargetAtTime(beatAmt, now, 0.04);
      } else {
        this.beatGain.gain.setTargetAtTime(0.0, now, 0.04);
      }

      if (isLocked) {
        this.startMorseLoop();
      } else {
        this.stopMorseLoop();
      }
    }

    playDialClick(isMajorTick) {
      if (!this.ctx || !this.enabled) return;
      const nowMs = performance.now();
      if (nowMs - this.lastClickTime < 38) return;
      this.lastClickTime = nowMs;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isMajorTick ? 240 : 175, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.018);

      gain.gain.setValueAtTime(isMajorTick ? 0.06 : 0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.022);
    }

    playSonarPing(durationSec, freqHz, peakGain = 0.055) {
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqHz, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.14);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + durationSec + 0.16);
    }

    playLockConfirm(isAux) {
      if (!this.ctx || !this.enabled) return;
      const base = isAux ? 523.25 : 740;
      this.playSonarPing(0.14, base, 0.08);
      window.setTimeout(() => {
        if (this.enabled) {
          this.playSonarPing(0.24, isAux ? 392.0 : 554.37, 0.075);
        }
      }, 150);
    }

    startMorseLoop() {
      if (this.morseTimer) return;
      const pattern = [
        [0.07, 170], [0.07, 170], [0.07, 170], [0.07, 360],
        [0.07, 170], [0.19, 360],
        [0.19, 170], [0.07, 170], [0.07, 170], [0.19, 1800]
      ];

      const scheduleNext = () => {
        if (!this.enabled || !this.isLocked) {
          this.morseTimer = null;
          return;
        }
        const [dur, gap] = pattern[this.morseStep % pattern.length];
        this.morseStep += 1;
        const pitch = this.isAux ? 523.25 : 740;
        this.playSonarPing(dur, pitch, 0.034);
        this.morseTimer = window.setTimeout(scheduleNext, gap);
      };

      this.morseTimer = window.setTimeout(scheduleNext, 550);
    }

    stopMorseLoop() {
      if (this.morseTimer) {
        window.clearTimeout(this.morseTimer);
        this.morseTimer = null;
      }
    }
  }

  /* ------------------------------------------------------------------------
     404 Receiver Experience Controller (404.html)
     ------------------------------------------------------------------------ */

  function init404Receiver() {
    const signal = hashPathToSignal(window.location.pathname);
    const audio = new RadioAudioEngine();

    const skipLink = document.getElementById('skip-to-main');
    const mainEl = document.getElementById('main-content');
    const srAnnouncer = document.getElementById('sr-announcer');
    const originEl = document.getElementById('signal-origin');

    const notFoundBadge = document.getElementById('not-found-badge');
    const notFoundCopy = document.getElementById('not-found-copy');
    const topHomeBtn = document.getElementById('top-home-btn');
    const bottomHomeBtn = document.getElementById('bottom-home-btn');
    const loggedLabel = document.getElementById('logged-label');
    const langButtons = Array.from(document.querySelectorAll('.lang-btn'));

    const recoveryBanner = document.getElementById('route-recovery');
    const recoveryBadge = document.getElementById('recovery-badge');
    const recoveryText = document.getElementById('route-recovery-text');
    const recoveryLink = document.getElementById('route-recovery-link');

    const loggedCountEl = document.getElementById('logged-count');
    const sectorPipsEl = document.getElementById('sector-pips');
    const audioToggleBtn = document.getElementById('audio-toggle');
    const audioToggleLabel = document.getElementById('audio-toggle-label');

    const freqDisplay = document.getElementById('freq-display');
    const statusLed = document.getElementById('status-led');
    const tunerStatus = document.getElementById('tuner-status');
    const meterEl = document.getElementById('signal-meter');
    const meterDb = document.getElementById('meter-db');
    const ledBars = Array.from(document.querySelectorAll('#signal-meter .led-bar'));
    const lockHoldFill = document.getElementById('lock-hold-fill');
    const lockHoldCaption = document.getElementById('lock-hold-caption');

    const dialTicksEl = document.getElementById('dial-ticks');
    const dialGlass = document.querySelector('.dial-glass');
    const slider = document.getElementById('freq-tuner');
    const stepDownBtn = document.getElementById('step-down');
    const stepUpBtn = document.getElementById('step-up');
    const autoTuneBtn = document.getElementById('auto-tune-btn');
    const auxBeaconBtn = document.getElementById('aux-beacon-btn');

    const scopeCanvas = document.getElementById('oscilloscope');
    const scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;
    const scopeMode = document.getElementById('scope-mode');

    const targetHint = document.getElementById('target-hint');
    const bandClue = document.getElementById('band-clue');
    const standbyTitle = document.getElementById('standby-title');
    const standbyCopy = document.getElementById('standby-copy');
    const lockStamp = document.getElementById('lock-stamp');
    const standbyCard = document.getElementById('standby-card');
    const recoveredCard = document.getElementById('recovered-card');
    const txSector = document.getElementById('tx-sector');
    const txTitle = document.getElementById('tx-title');
    const txFreqBadge = document.getElementById('tx-freq-badge');
    const txTimestamp = document.getElementById('tx-timestamp');
    const txCallsign = document.getElementById('tx-callsign');
    const txBody = document.getElementById('tx-body');
    const copyCardBtn = document.getElementById('copy-card-btn');
    const saveCardBtn = document.getElementById('save-card-btn');

    const distressBeacon = document.getElementById('distress-beacon');
    const closeDistressBtn = document.getElementById('close-distress-btn');
    const copyDistressBtn = document.getElementById('copy-distress-btn');

    const secretScrew = document.getElementById('secret-screw');
    const calibrationDrawer = document.getElementById('calibration-drawer');
    const closeCalibrationBtn = document.getElementById('close-calibration-btn');

    const guestbookForm = document.getElementById('guestbook-form');
    const guestHandleInput = document.getElementById('guest-handle');
    const guestNoteInput = document.getElementById('guest-note');
    const guestbookList = document.getElementById('guestbook-list');
    const guestbookCount = document.getElementById('guestbook-count');
    const guestbookTitle = document.getElementById('guestbook-title');
    const guestbookSubmit = document.getElementById('guestbook-submit');

    const footerArchive = document.getElementById('footer-archive');
    const footerAbout = document.getElementById('footer-about');
    const footerContact = document.getElementById('footer-contact');

    if (skipLink && mainEl) {
      skipLink.setAttribute('href', `${window.location.pathname}#main-content`);
      skipLink.addEventListener('click', (event) => {
        event.preventDefault();
        mainEl.focus();
        mainEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      });
    }

    if (originEl) {
      originEl.textContent = signal.normalizedPath;
    }

    const recovery = evaluateRouteRecovery(window.location.pathname);

    let currentLang = detectInitialLang();
    function applyLanguage(langCode) {
      const dict = I18N[langCode] || I18N.en;
      currentLang = I18N[langCode] ? langCode : 'en';
      document.documentElement.lang = currentLang;

      try {
        window.localStorage.setItem(LANG_KEY, currentLang);
      } catch (_) {
        // Ignore
      }

      langButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === currentLang));
      });

      if (notFoundBadge) notFoundBadge.textContent = dict.notFoundBadge;
      if (notFoundCopy) notFoundCopy.textContent = dict.notFoundCopy;
      if (topHomeBtn) topHomeBtn.textContent = dict.backHome;
      if (bottomHomeBtn) bottomHomeBtn.textContent = dict.backHome;
      if (loggedLabel) loggedLabel.textContent = dict.loggedLabel;
      if (audioToggleLabel) {
        audioToggleLabel.textContent = audio.enabled ? dict.soundOn : dict.soundOff;
      }
      if (autoTuneBtn) autoTuneBtn.textContent = dict.autoTune;
      if (standbyTitle) standbyTitle.textContent = dict.standbyTitle;
      if (standbyCopy) standbyCopy.textContent = dict.standbyCopy;
      if (guestbookTitle) guestbookTitle.textContent = dict.guestbookTitle;
      if (guestbookSubmit) guestbookSubmit.textContent = dict.guestbookSubmit;
      if (footerArchive) footerArchive.textContent = dict.footerArchive;
      if (footerAbout) footerAbout.textContent = dict.footerAbout;
      if (footerContact) footerContact.textContent = dict.footerContact;

      if (recovery && recoveryBanner && recoveryText && recoveryLink) {
        if (recoveryBadge) recoveryBadge.textContent = dict.recoveryBadge;
        recoveryText.innerHTML = '';
        recoveryText.append(`${dict.didYouMean} `);
        const codeEl = document.createElement('code');
        codeEl.textContent = recovery.label;
        recoveryText.append(codeEl, '?');
        recoveryLink.textContent = dict.jumpSignal;
        recoveryLink.setAttribute('href', recovery.href);
        recoveryBanner.hidden = false;
      }
    }

    langButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.getAttribute('data-lang') || 'en');
      });
    });

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    function prefersReducedMotion() {
      return motionQuery.matches;
    }

    function announce(message) {
      if (!srAnnouncer) return;
      srAnnouncer.textContent = '';
      window.setTimeout(() => {
        srAnnouncer.textContent = message;
      }, 20);
    }

    let archiveState = readArchiveState();
    updateArchivePips(loggedCountEl, sectorPipsEl, archiveState);
    renderGuestbookList(guestbookList, guestbookCount);

    if (signal.isDefault404) {
      if (targetHint) targetHint.textContent = 'TARGET BAND: 40.4 MHz EMERGENCY CARRIER';
      if (bandClue) bandClue.textContent = 'the low distress notch near 40.4 FM';
    } else {
      const tx = TRANSMISSIONS[signal.sectorIndex];
      if (targetHint) targetHint.textContent = `TARGET BAND: ${tx.bandHint}`;
      if (bandClue) bandClue.textContent = `${tx.bandHint} (look for the amber smudge)`;
    }

    // Build dial ticks (40 .. 108 MHz)
    if (dialTicksEl) {
      const frag = document.createDocumentFragment();
      for (let mhz = 40; mhz <= 108; mhz += 1) {
        const ratio = (mhz - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);
        const tick = document.createElement('span');
        const isMajor = mhz % 10 === 0 || mhz === 108;
        const isMed = !isMajor && mhz % 5 === 0;
        tick.className = `dial-tick${isMajor ? ' dial-tick--major' : isMed ? ' dial-tick--med' : ''}`;
        tick.style.left = `${(ratio * 100).toFixed(4)}%`;
        frag.appendChild(tick);

        if (isMajor) {
          const label = document.createElement('span');
          label.className = 'dial-tick-label';
          label.style.left = `${(ratio * 100).toFixed(4)}%`;
          label.textContent = String(mhz);
          frag.appendChild(label);
        }
      }

      const auxRatio = (AUX_FREQ - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);
      const auxTick = document.createElement('span');
      auxTick.className = 'dial-tick dial-tick--aux';
      auxTick.style.left = `${(auxRatio * 100).toFixed(4)}%`;
      frag.appendChild(auxTick);

      const auxLabel = document.createElement('span');
      auxLabel.className = 'dial-tick-label dial-tick-label--aux';
      auxLabel.style.left = `${(auxRatio * 100).toFixed(4)}%`;
      auxLabel.textContent = '40.4';
      frag.appendChild(auxLabel);

      dialTicksEl.appendChild(frag);
    }

    if (dialGlass) {
      const targetRatio = (signal.targetFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);
      const auxRatio = (AUX_FREQ - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);
      dialGlass.style.setProperty('--target-ratio', targetRatio.toFixed(6));
      dialGlass.style.setProperty('--aux-ratio', auxRatio.toFixed(6));
    }

    const startFreq = signal.isDefault404
      ? 88.1
      : signal.targetFreq >= 98.0
        ? 89.2
        : 105.6;

    let currentFreq = startFreq;
    let lastTickTenths = Math.round(startFreq * 10);
    let lastPhantomFreq = null;
    let lockStartTime = null;
    let isLocked = false;
    let lockedTxData = null;
    let auxHoldTimer = null;
    let autoTuneRaf = null;
    let typewriterTimer = null;
    let oscRaf = null;
    let oscPhase = 0.6;
    let activeCopyPayload = '';
    let screwClicks = 0;

    function clampFreq(val) {
      const rounded = Math.round(val * 10) / 10;
      return Math.min(MAX_FREQ, Math.max(MIN_FREQ, rounded));
    }

    function stopTypewriter() {
      if (typewriterTimer) {
        window.clearInterval(typewriterTimer);
        typewriterTimer = null;
      }
    }

    function revealBeacon(sourceLabel) {
      if (!distressBeacon) return;
      const wasHidden = distressBeacon.hidden;
      distressBeacon.hidden = false;

      if (!archiveState.beaconFound) {
        archiveState.beaconFound = true;
        writeStorageJson(STORAGE_KEY, archiveState);
      }

      if (wasHidden) {
        announce(`Emergency distress beacon 40.4 FM unlocked via ${sourceLabel}. ${DISTRESS_BEACON.title}`);
        distressBeacon.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    function hideBeacon() {
      if (distressBeacon && !distressBeacon.hidden) {
        distressBeacon.hidden = true;
        announce('Distress beacon drawer closed.');
      }
    }

    function renderTransmission(txData, freqValue, isEmergency) {
      if (!recoveredCard || !standbyCard || !lockStamp) return;

      lockedTxData = txData;
      standbyCard.hidden = true;
      recoveredCard.hidden = false;
      lockStamp.hidden = false;

      lockStamp.classList.remove('is-slamming');
      if (!prefersReducedMotion()) {
        void lockStamp.offsetWidth;
        lockStamp.classList.add('is-slamming');
      }

      txSector.textContent = txData.sector;
      txTitle.textContent = txData.title;
      txFreqBadge.textContent = `${freqValue.toFixed(1)} FM`;
      txTimestamp.textContent = txData.timestamp;
      txCallsign.textContent = txData.callsign;

      activeCopyPayload = [
        '========================================',
        'HAX-404 // THE DEAD AIR ARCHIVE',
        `SIGNAL ORIGIN : ${signal.normalizedPath}`,
        `FREQUENCY     : ${freqValue.toFixed(1)} MHz FM`,
        `SECTOR        : ${txData.sector}`,
        `CALLSIGN      : ${txData.callsign}`,
        `TIMESTAMP     : ${txData.timestamp}`,
        '----------------------------------------',
        txData.text,
        '----------------------------------------',
        `LOGGED TRANSMISSIONS: ${archiveState.sectors.length}/6`,
        '========================================'
      ].join('\n');

      stopTypewriter();
      if (prefersReducedMotion()) {
        txBody.textContent = txData.text;
      } else {
        txBody.textContent = '';
        let cursor = 0;
        typewriterTimer = window.setInterval(() => {
          cursor = Math.min(txData.text.length, cursor + 3);
          txBody.textContent = txData.text.slice(0, cursor);
          if (cursor >= txData.text.length) {
            stopTypewriter();
          }
        }, 16);
      }

      if (isEmergency) {
        revealBeacon('40.4 FM signal lock');
      }
    }

    function completeLock() {
      if (isLocked) return;
      isLocked = true;

      if (lockHoldFill) lockHoldFill.style.width = '100%';
      if (lockHoldCaption) lockHoldCaption.textContent = 'CARRIER LOCKED — TRANSCRIPT RECOVERED';

      const isEmergency = signal.isDefault404;
      const txData = isEmergency ? DISTRESS_BEACON : TRANSMISSIONS[signal.sectorIndex];

      if (!isEmergency && !archiveState.sectors.includes(signal.sectorIndex)) {
        archiveState.sectors.push(signal.sectorIndex);
        archiveState.sectors.sort((a, b) => a - b);
        writeStorageJson(STORAGE_KEY, archiveState);
        updateArchivePips(loggedCountEl, sectorPipsEl, archiveState);
      }

      renderTransmission(txData, signal.targetFreq, isEmergency);
      audio.playLockConfirm(isEmergency);
      announce(
        `Signal locked at ${signal.targetFreq.toFixed(1)} FM. Transcript recovered: ${txData.title}. Logged transmissions ${archiveState.sectors.length} of 6.`
      );
      updateTunerUI(currentFreq, true);
    }

    function resetLockState() {
      lockStartTime = null;
      if (lockHoldFill) lockHoldFill.style.width = '0%';
      if (lockHoldCaption) lockHoldCaption.textContent = 'HOLD ±0.2 FM (0.8s) TO RECOVER';
      if (isLocked) {
        isLocked = false;
        lockedTxData = null;
        stopTypewriter();
        if (lockStamp) lockStamp.hidden = true;
        if (recoveredCard) recoveredCard.hidden = true;
        if (standbyCard) standbyCard.hidden = false;
      }
    }

    function updateLockProgress() {
      if (isLocked || lockStartTime === null) return;
      const elapsed = performance.now() - lockStartTime;
      const pct = Math.min(100, (elapsed / LOCK_HOLD_MS) * 100);
      if (lockHoldFill) {
        lockHoldFill.style.width = `${pct.toFixed(1)}%`;
      }
      if (elapsed >= LOCK_HOLD_MS) {
        completeLock();
      } else {
        window.requestAnimationFrame(updateLockProgress);
      }
    }

    function updateTunerUI(newFreq, skipLockCheck = false) {
      currentFreq = clampFreq(newFreq);
      const tenths = Math.round(currentFreq * 10);
      if (tenths !== lastTickTenths) {
        audio.playDialClick(tenths % 10 === 0);
        lastTickTenths = tenths;
      }

      const needleRatio = (currentFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);
      if (dialGlass) {
        dialGlass.style.setProperty('--needle-ratio', needleRatio.toFixed(6));
      }
      if (slider) {
        slider.value = currentFreq.toFixed(1);
      }
      if (freqDisplay) {
        freqDisplay.textContent = currentFreq.toFixed(1);
      }

      const deltaTarget = Math.round(Math.abs(currentFreq - signal.targetFreq) * 10) / 10;
      const deltaAux = Math.round(Math.abs(currentFreq - AUX_FREQ) * 10) / 10;
      const usingGhostAux = !signal.isDefault404 && deltaAux <= METER_RANGE && deltaAux < deltaTarget;
      const activeDelta = usingGhostAux ? deltaAux : deltaTarget;

      let bars = 0;
      if (activeDelta <= 0.2) bars = 5;
      else if (activeDelta <= 0.4) bars = 4;
      else if (activeDelta <= 0.7) bars = 3;
      else if (activeDelta <= 1.1) bars = 2;
      else if (activeDelta <= METER_RANGE) bars = 1;

      ledBars.forEach((bar, index) => {
        const lit = index < bars;
        bar.classList.toggle('is-lit', lit && !usingGhostAux);
        bar.classList.toggle('is-aux-lit', lit && usingGhostAux);
      });

      if (meterEl) {
        meterEl.setAttribute('aria-valuenow', String(bars));
        meterEl.setAttribute('aria-valuetext', `${bars} of 5 bars`);
      }

      if (slider) {
        slider.setAttribute('aria-valuetext', `${currentFreq.toFixed(1)} FM, signal strength ${bars} of 5 bars`);
      }

      if (meterDb) {
        const dbm = Math.round(-96 + (bars / 5) * 58);
        meterDb.textContent = `${dbm} dBm`;
      }

      if (freqDisplay) {
        freqDisplay.classList.toggle('is-aux', usingGhostAux || (signal.isDefault404 && deltaAux <= 0.2));
      }

      // Check subtle phantom carrier echoes away from target
      const phantomHit = deltaTarget > 0.5
        ? PHANTOM_ECHOES.find((echo) => Math.round(Math.abs(currentFreq - echo.freq) * 10) === 0)
        : null;
      if (phantomHit && lastPhantomFreq !== phantomHit.freq) {
        lastPhantomFreq = phantomHit.freq;
        audio.playSonarPing(0.12, phantomHit.pitch, 0.032);
      } else if (!phantomHit) {
        lastPhantomFreq = null;
      }

      if (!skipLockCheck) {
        if (deltaTarget <= LOCK_TOLERANCE) {
          if (!isLocked && lockStartTime === null) {
            lockStartTime = performance.now();
            if (lockHoldCaption) lockHoldCaption.textContent = 'LOCKING CARRIER (0.8s)...';
            window.requestAnimationFrame(updateLockProgress);
          }
        } else {
          resetLockState();
        }
      }

      if (statusLed && tunerStatus) {
        statusLed.classList.remove('is-near', 'is-locked');
        if (isLocked && deltaTarget <= LOCK_TOLERANCE) {
          statusLed.classList.add('is-locked');
          tunerStatus.textContent = signal.isDefault404 ? 'DISTRESS BEACON 40.4 LOCKED' : 'SIGNAL LOCKED';
        } else if (usingGhostAux) {
          statusLed.classList.add(deltaAux <= 0.05 ? 'is-locked' : 'is-near');
          tunerStatus.textContent = deltaAux <= 0.05 ? 'AUX 40.4 CARRIER DETECTED' : 'GHOST CARRIER (40.4)';
        } else if (phantomHit) {
          statusLed.classList.add('is-near');
          tunerStatus.textContent = phantomHit.label;
        } else if (deltaTarget <= LOCK_TOLERANCE) {
          statusLed.classList.add('is-near');
          tunerStatus.textContent = 'ACQUIRING CARRIER...';
        } else if (bars > 0) {
          statusLed.classList.add('is-near');
          tunerStatus.textContent = 'CARRIER NEARBY';
        } else {
          tunerStatus.textContent = 'SCANNING DEAD AIR';
        }
      }

      if (scopeMode) {
        if (isLocked) scopeMode.textContent = 'LOCKED HARMONIC CARRIER';
        else if (bars >= 3 || phantomHit) scopeMode.textContent = 'CARRIER EMERGING';
        else scopeMode.textContent = 'STATIC NOISE FLOOR';
      }

      if (auxHoldTimer) {
        window.clearTimeout(auxHoldTimer);
        auxHoldTimer = null;
      }
      if (!signal.isDefault404 && Math.abs(currentFreq - AUX_FREQ) < 0.05) {
        auxHoldTimer = window.setTimeout(() => {
          revealBeacon('40.4 FM dial alignment');
        }, 350);
      }

      audio.updateSignal(currentFreq, activeDelta, isLocked, usingGhostAux || signal.isDefault404);

      if (prefersReducedMotion()) {
        drawOscilloscopeFrame();
      }
    }

    function cancelAutoTune() {
      if (autoTuneRaf) {
        window.cancelAnimationFrame(autoTuneRaf);
        autoTuneRaf = null;
      }
    }

    function autoTuneToTarget() {
      cancelAutoTune();
      if (prefersReducedMotion()) {
        updateTunerUI(signal.targetFreq);
        return;
      }

      const start = currentFreq;
      const dest = signal.targetFreq;
      const duration = 820;
      const startTime = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const nextVal = start + (dest - start) * eased;
        updateTunerUI(nextVal);
        if (t < 1) {
          autoTuneRaf = window.requestAnimationFrame(step);
        } else {
          autoTuneRaf = null;
          updateTunerUI(dest);
        }
      };

      autoTuneRaf = window.requestAnimationFrame(step);
    }

    /* ----------------------------------------------------------------------
       High-DPI Oscilloscope Renderer
       ---------------------------------------------------------------------- */

    function resizeOscilloscope() {
      if (!scopeCanvas || !scopeCtx) return;
      const rect = scopeCanvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (scopeCanvas.width !== targetW || scopeCanvas.height !== targetH) {
        scopeCanvas.width = targetW;
        scopeCanvas.height = targetH;
      }
    }

    function drawOscilloscopeFrame() {
      if (!scopeCanvas || !scopeCtx) return;
      resizeOscilloscope();

      const w = scopeCanvas.width;
      const h = scopeCanvas.height;
      const midY = h / 2;

      scopeCtx.clearRect(0, 0, w, h);

      scopeCtx.strokeStyle = 'rgba(212, 163, 89, 0.09)';
      scopeCtx.lineWidth = 1;
      scopeCtx.beginPath();
      for (let c = 1; c < 8; c += 1) {
        const gx = Math.round((w / 8) * c) + 0.5;
        scopeCtx.moveTo(gx, 0);
        scopeCtx.lineTo(gx, h);
      }
      for (let r = 1; r < 4; r += 1) {
        const gy = Math.round((h / 4) * r) + 0.5;
        scopeCtx.moveTo(0, gy);
        scopeCtx.lineTo(w, gy);
      }
      scopeCtx.stroke();

      const deltaTarget = Math.round(Math.abs(currentFreq - signal.targetFreq) * 10) / 10;
      const deltaAux = Math.round(Math.abs(currentFreq - AUX_FREQ) * 10) / 10;
      const isAuxClose = deltaAux <= 0.45 && (signal.isDefault404 || deltaAux < deltaTarget);
      const activeDelta = Math.min(deltaTarget, deltaAux);
      const clarity = Math.max(0, 1 - activeDelta / 1.8);

      const traceColor = isAuxClose ? '#D9383A' : '#D4A359';
      const trailColor = isAuxClose ? 'rgba(217, 56, 58, 0.25)' : 'rgba(212, 163, 89, 0.24)';

      const reduced = prefersReducedMotion();
      const samples = 220;

      function traceWave(yOffset, stroke, lineWidth) {
        scopeCtx.save();
        scopeCtx.strokeStyle = stroke;
        scopeCtx.lineWidth = lineWidth;
        if (clarity > 0.25) {
          scopeCtx.shadowColor = traceColor;
          scopeCtx.shadowBlur = 10;
        }
        scopeCtx.beginPath();

        for (let i = 0; i <= samples; i += 1) {
          const u = i / samples;
          const x = u * w;

          const noiseSeed = reduced
            ? Math.sin(i * 12.9898 + currentFreq * 7.13) * 43758.5453
            : Math.random() * 2 - 1;
          const noiseVal = reduced ? (noiseSeed - Math.floor(noiseSeed)) * 2 - 1 : noiseSeed;
          const noiseAmp = (1 - clarity * 0.93) * (h * 0.24);

          const harmonic =
            Math.sin(u * Math.PI * 10 - oscPhase * 2.8) * 0.52 +
            Math.sin(u * Math.PI * 3.2 + oscPhase * 1.1) * 0.34;
          const pulsePos = ((oscPhase * 0.28) % 1.3) - 0.15;
          const heartbeat = Math.exp(-Math.pow((u - pulsePos) * 14, 2)) * 0.45;
          const signalAmp = clarity * (h * 0.33) * (harmonic + heartbeat);

          const y = midY + yOffset + noiseVal * noiseAmp + signalAmp;
          if (i === 0) scopeCtx.moveTo(x, y);
          else scopeCtx.lineTo(x, y);
        }

        scopeCtx.stroke();
        scopeCtx.restore();
      }

      traceWave(2, trailColor, 3);
      traceWave(0, traceColor, 2);
    }

    function startOscilloscopeLoop() {
      if (oscRaf) return;
      const tick = () => {
        if (prefersReducedMotion()) {
          oscRaf = null;
          drawOscilloscopeFrame();
          return;
        }
        oscPhase += 0.045;
        drawOscilloscopeFrame();
        oscRaf = window.requestAnimationFrame(tick);
      };
      oscRaf = window.requestAnimationFrame(tick);
    }

    /* ----------------------------------------------------------------------
       Event Bindings
       ---------------------------------------------------------------------- */

    if (slider) {
      slider.addEventListener('input', (event) => {
        cancelAutoTune();
        updateTunerUI(Number(event.target.value));
      });

      slider.addEventListener('keydown', (event) => {
        if (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault();
          cancelAutoTune();
          const step = event.key === 'ArrowRight' ? 1.0 : -1.0;
          updateTunerUI(currentFreq + step);
        }
      });
    }

    if (stepDownBtn) {
      stepDownBtn.addEventListener('click', () => {
        cancelAutoTune();
        updateTunerUI(currentFreq - 0.1);
      });
    }

    if (stepUpBtn) {
      stepUpBtn.addEventListener('click', () => {
        cancelAutoTune();
        updateTunerUI(currentFreq + 0.1);
      });
    }

    if (autoTuneBtn) {
      autoTuneBtn.addEventListener('click', autoTuneToTarget);
    }

    if (auxBeaconBtn) {
      auxBeaconBtn.addEventListener('click', () => {
        if (distressBeacon && !distressBeacon.hidden) {
          hideBeacon();
        } else {
          revealBeacon('AUX button');
        }
      });
    }

    if (closeDistressBtn) {
      closeDistressBtn.addEventListener('click', hideBeacon);
    }

    if (secretScrew && calibrationDrawer) {
      secretScrew.addEventListener('click', () => {
        screwClicks += 1;
        secretScrew.style.transform = `rotate(${-56 + screwClicks * 110}deg)`;
        audio.playDialClick(true);
        if (screwClicks >= 3) {
          calibrationDrawer.hidden = !calibrationDrawer.hidden;
          if (!calibrationDrawer.hidden) {
            announce('Technician calibration panel unlocked behind loose corner screw.');
            calibrationDrawer.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
          }
        }
      });
    }

    if (closeCalibrationBtn && calibrationDrawer) {
      closeCalibrationBtn.addEventListener('click', () => {
        calibrationDrawer.hidden = true;
      });
    }

    if (guestbookForm && guestNoteInput) {
      guestbookForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const rawNote = guestNoteInput.value.trim();
        if (!rawNote) return;

        const rawHandle = guestHandleInput ? guestHandleInput.value.trim() : '';
        const cleanHandle = rawHandle.replace(/^@+/, '') || 'wanderer-404';
        const now = new Date();
        const hh = String(now.getUTCHours()).padStart(2, '0');
        const mm = String(now.getUTCMinutes()).padStart(2, '0');

        const entry = {
          handle: cleanHandle.slice(0, 20),
          path: signal.normalizedPath,
          freq: `${currentFreq.toFixed(1)} FM`,
          time: `${hh}:${mm} UTC`,
          note: rawNote.slice(0, 140)
        };

        const existing = readGuestbook();
        const updated = [entry, ...existing].slice(0, 12);
        writeStorageJson(GUESTBOOK_KEY, updated);
        renderGuestbookList(guestbookList, guestbookCount);

        guestNoteInput.value = '';
        audio.playDialClick(true);
        announce(`Note stamped into Wayfarer Distress Logbook by ${entry.handle}.`);
      });
    }

    if (audioToggleBtn) {
      audioToggleBtn.addEventListener('click', () => {
        const isNowOn = audio.toggle();
        const dict = I18N[currentLang] || I18N.en;
        audioToggleBtn.setAttribute('aria-pressed', String(isNowOn));
        if (audioToggleLabel) {
          audioToggleLabel.textContent = isNowOn ? dict.soundOn : dict.soundOff;
        }
        if (isNowOn) {
          const deltaTarget = Math.abs(currentFreq - signal.targetFreq);
          const deltaAux = Math.abs(currentFreq - AUX_FREQ);
          const activeDelta = Math.min(deltaTarget, deltaAux);
          audio.updateSignal(currentFreq, activeDelta, isLocked, signal.isDefault404 || deltaAux < deltaTarget);
        }
        announce(`Audio ${isNowOn ? 'enabled' : 'muted'}.`);
      });
    }

    if (copyCardBtn) {
      copyCardBtn.addEventListener('click', () => {
        if (!activeCopyPayload) return;
        copyTextSafely(activeCopyPayload).then((ok) => {
          copyCardBtn.textContent = ok ? '✓ Copied Transmission Card' : 'Copy Unavailable';
          announce(ok ? 'Transmission card copied to clipboard.' : 'Clipboard copy unavailable.');
          window.setTimeout(() => {
            copyCardBtn.textContent = 'Copy Transmission Card';
          }, 2200);
        });
      });
    }

    if (saveCardBtn) {
      saveCardBtn.addEventListener('click', () => {
        if (!lockedTxData) return;
        generateSignalCardPng(lockedTxData, signal.targetFreq, signal.normalizedPath, archiveState.sectors.length);
        saveCardBtn.textContent = '✓ Saved PNG Card';
        announce('Archival PNG signal card generated.');
        window.setTimeout(() => {
          saveCardBtn.textContent = 'Save Signal Card (.PNG)';
        }, 2200);
      });
    }

    if (copyDistressBtn) {
      copyDistressBtn.addEventListener('click', () => {
        const payload = [
          '● REC // CLASSIFIED DISTRESS BEACON 40.4',
          `ORIGIN: ${signal.normalizedPath}`,
          `${DISTRESS_BEACON.title} (${DISTRESS_BEACON.timestamp})`,
          DISTRESS_BEACON.text
        ].join('\n\n');

        copyTextSafely(payload).then((ok) => {
          copyDistressBtn.textContent = ok ? '✓ Distress Card Copied' : 'Copy Unavailable';
          announce(ok ? 'Distress beacon card copied to clipboard.' : 'Clipboard copy unavailable.');
          window.setTimeout(() => {
            copyDistressBtn.textContent = 'Copy Distress Beacon Card';
          }, 2200);
        });
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      const isTextField =
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLInputElement && target.type !== 'range') ||
        (target && target.isContentEditable);

      if (isTextField) return;

      const key = event.key.toLowerCase();
      if (key === 's') {
        event.preventDefault();
        if (distressBeacon && !distressBeacon.hidden) {
          hideBeacon();
        } else {
          revealBeacon('S keyboard shortcut');
        }
      } else if (key === 'a') {
        event.preventDefault();
        autoTuneToTarget();
      } else if (key === 'm' && audioToggleBtn) {
        event.preventDefault();
        audioToggleBtn.click();
      } else if (event.key === 'Escape') {
        hideBeacon();
        if (calibrationDrawer) calibrationDrawer.hidden = true;
      }
    });

    window.addEventListener('resize', () => {
      drawOscilloscopeFrame();
    });

    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', () => {
        if (prefersReducedMotion()) {
          drawOscilloscopeFrame();
        } else {
          startOscilloscopeLoop();
        }
      });
    }

    applyLanguage(currentLang);
    updateTunerUI(startFreq, true);
    if (prefersReducedMotion()) {
      drawOscilloscopeFrame();
    } else {
      startOscilloscopeLoop();
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap & Offline Service Worker Registration
     ------------------------------------------------------------------------ */

  document.addEventListener('DOMContentLoaded', () => {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const pageType = document.body ? document.body.getAttribute('data-page') : '';
    if (pageType === 'home') {
      initHomePage();
    } else if (pageType === '404') {
      init404Receiver();
    }
  });
})();
