(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReducedMotion = () => reducedMotionQuery.matches;

  const I18N = {
    en: {
      title: '404 · File missing on inserted disk',
      desc: 'The requested address did not resolve on Volume A. Surviving system directories remain intact and ready below.',
      pathLabel: 'REQUESTED PATH:',
      didYouMean: 'Closest surviving route:',
      jumpSuggested: 'Jump to route',
      returnHome: 'Return Home (/)',
      openArchive: 'Archive (/archive)',
      openManual: 'Manual (/manual)',
      goBack: 'Back',
      goBackFresh: 'Back (fresh tab)',
      scanBtn: '[S] Scan Sectors',
      swapBtn: '[D] Swap Disk A/B',
      dirTitle: 'SURVIVING DIRECTORY',
      dirHint: 'Arrows + Enter',
      tabSalvage: 'Salvaged Fragment',
      tabGuest: 'Guestbook',
      tabRepair: 'Patch Utility',
    },
    hi: {
      title: '404 · डिस्क पर यह फ़ाइल नहीं मिली',
      desc: 'माँगा गया पता वॉल्यूम A पर नहीं मिला। सुरक्षित सिस्टम डायरेक्टरी नीचे उपलब्ध हैं — आप सुरक्षित रूप से घर लौट सकते हैं।',
      pathLabel: 'माँगा गया पथ:',
      didYouMean: 'सबसे करीबी सही पता:',
      jumpSuggested: 'इस पते पर जाएं',
      returnHome: 'होम लौटें (/)',
      openArchive: 'आर्काइव (/archive)',
      openManual: 'मैनुअल (/manual)',
      goBack: 'पीछे जाएं',
      goBackFresh: 'पीछे (नया टैब)',
      scanBtn: '[S] सेक्टर स्कैन',
      swapBtn: '[D] डिस्क बदलें',
      dirTitle: 'सुरक्षित डायरेक्टरी',
      dirHint: 'तीर + Enter',
      tabSalvage: 'बचा हुआ अंश',
      tabGuest: 'गेस्टबुक',
      tabRepair: 'पैच टूल',
    },
    es: {
      title: '404 · Archivo ausente en el disco',
      desc: 'La ruta solicitada no se encontró en el Volumen A. Los directorios del sistema siguen intactos abajo.',
      pathLabel: 'RUTA SOLICITADA:',
      didYouMean: 'Ruta válida más cercana:',
      jumpSuggested: 'Ir a la ruta',
      returnHome: 'Volver al Inicio (/)',
      openArchive: 'Archivo (/archive)',
      openManual: 'Manual (/manual)',
      goBack: 'Atrás',
      goBackFresh: 'Atrás (pestaña nueva)',
      scanBtn: '[S] Escanear',
      swapBtn: '[D] Cambiar Disco',
      dirTitle: 'DIRECTORIO ACTIVO',
      dirHint: 'Flechas + Enter',
      tabSalvage: 'Fragmento',
      tabGuest: 'Libro de visitas',
      tabRepair: 'Reparador',
    },
  };

  const ARTIFACTS = [
    {
      id: 'MEMO-1988-04',
      summary: 'Recovered operator sticky-note inside track header.',
      body: 'LOG 04:17 // Replaced amber CRT filter.\nNote for morning shift: if /routes fail to mount,\npoint visitors to /archive or /manual — never leave them stranded.',
    },
    {
      id: 'CALIB-0x194',
      summary: 'Partial modem handshake banner from Lab Terminal B.',
      body: 'ATDT 1988-404\nCONNECT 2400 / NO CARRIER ON REQUESTED TRACK\nCRC CHECK PASSED ON ROOT VOLUME A:\\',
    },
    {
      id: 'TAPE-SIDE-A',
      summary: 'Unindexed directory bookmark saved before power loss.',
      body: 'BOOKMARK INDEX:\n  [01] /          -> Root Workstation\n  [02] /archive   -> Surviving Field Notes\n  [03] /manual    -> Operator Guide',
    },
    {
      id: 'SPRITE-ROM',
      summary: '1-bit phosphor calibration pattern salvaged from cylinder 12.',
      body: '+--------------+\n|  ##  ##  ##  |\n|  ##  ##  ##  |\n|  ##########  |\n+--------------+  SECTOR OK AFTER PATCH',
    },
    {
      id: 'SHIFT-HANDOFF',
      summary: 'Night operator log saved 4 minutes before disk eject.',
      body: '23:56 // Track 88 carries a tiny diagnostic patch tool.\nClick any damaged red sector three times or run `repair`\nto seal the bad block.',
    },
  ];

  const SEED_GUESTBOOK = [
    { name: 'OP_1988', msg: 'Left a fresh boot sector on Drive A before midnight.', time: '1988-11-30' },
    { name: 'SYS_KRN', msg: 'Do not format Disk B — track 88 still plays clean.', time: '1993-04-04' },
    { name: 'HAX_OP', msg: 'True HTTP 404 verified. Safe travels back to /.', time: '2026-11-30' },
  ];

  const DISK_FILES = {
    A: ['BOOT.SYS', 'INDEX.HTM', 'ARCHIVE.DIR', 'MANUAL.TXT', 'STYLES.CSS', 'APP.JS', 'SW.JS', 'CONFIG.SYS'],
    B: ['NIGHT_LOG.MEM', 'TAPE_04.DAT', 'MODEM_24.CFG', 'OPERATOR.TXT', 'TRACK_88.BIN', 'CALIBR.DAT', 'RECOVERY.LOG', 'RELIC.HEX'],
  };

  const ROUTE_ALIASES = [
    { target: '/', keys: ['home', 'index', 'root', 'start', 'main', 'welcome'] },
    { target: '/archive', keys: ['archive', 'archives', 'files', 'logs', 'work', 'projects', 'gallery', 'blog', 'posts', 'notes'] },
    { target: '/manual', keys: ['manual', 'docs', 'doc', 'readme', 'about', 'help', 'guide', 'credits', 'contact', 'info'] },
  ];

  const $ = (id) => document.getElementById(id);

  const state = {
    lang: 'en',
    crtOn: true,
    soundOn: false,
    disk: 'A',
    selectedDir: 3,
    scanning: false,
    patched: false,
    badClickCount: 0,
    artifactOffset: 0,
    history: [],
    historyIdx: -1,
    konamiBuffer: [],
    guestbook: loadGuestbook(),
  };

  const currentPath = window.location.pathname || '/unknown';

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const pathHash = hashString(currentPath);

  function loadGuestbook() {
    try {
      const raw = localStorage.getItem('insert_disk_404_guestbook_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {
      // Fallback to seeded entries if storage is blocked
    }
    return [...SEED_GUESTBOOK];
  }

  function saveGuestbook() {
    try {
      localStorage.setItem('insert_disk_404_guestbook_v1', JSON.stringify(state.guestbook.slice(-30)));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  // ── Web Audio Synth (silent until clicked) ──
  let audioCtx = null;
  function getAudio() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function beep(freq, duration = 0.05, vol = 0.03, type = 'square') {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  function playKeyClick() {
    beep(740 + (Math.random() * 180), 0.025, 0.018, 'triangle');
  }

  function playDiskStepper(steps = 4) {
    const ctx = getAudio();
    if (!ctx) return;
    for (let i = 0; i < steps; i++) {
      window.setTimeout(() => {
        const len = 700;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let j = 0; j < len; j++) {
          ch[j] = (Math.random() * 2 - 1) * 0.035;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start();
      }, i * 55);
    }
  }

  function playChime() {
    [440, 554.37, 659.25].forEach((f, idx) => {
      window.setTimeout(() => beep(f, 0.14, 0.03, 'triangle'), idx * 95);
    });
  }

  // ── Smart Route Guesser ("It knows the way back") ──
  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }

  const STOPWORDS = new Set([
    'this', 'does', 'not', 'exist', 'missing', 'route', 'page', 'test', 'none', 'null', 'lost', 'found', 'deep', 'nested',
  ]);

  function findSuggestedRoute(pathname) {
    const tokens = pathname
      .toLowerCase()
      .replace(/[^a-z0-9/]+/g, ' ')
      .split(/[\/\s]+/)
      .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
    if (!tokens.length) return null;

    let bestTarget = null;
    let bestScore = Infinity;

    for (const token of tokens) {
      for (const route of ROUTE_ALIASES) {
        for (const key of route.keys) {
          if (key === token) return route.target;
          const dist = levenshtein(token, key);
          const maxLen = Math.max(token.length, key.length);
          const minLen = Math.min(token.length, key.length);
          const isPrefix = minLen >= 4 && (key.startsWith(token) || token.startsWith(key));
          const maxAllowedDist = minLen >= 5 ? 2 : 1;
          if ((dist <= maxAllowedDist && dist / maxLen <= 0.34) || isPrefix) {
            const score = dist + (isPrefix ? -0.75 : 0);
            if (score < bestScore) {
              bestScore = score;
              bestTarget = route.target;
            }
          }
        }
      }
    }
    return bestTarget;
  }

  // ── UI Elements ──
  const errorPathEl = $('errorPath');
  const lostDirNameEl = $('lostDirName');
  const sectorTagEl = $('sectorTag');
  const smartBannerEl = $('smartBanner');
  const smartPathLabelEl = $('smartPathLabel');
  const smartJumpLinkEl = $('smartJumpLink');
  const backBtn = $('backBtn');
  const crtToggle = $('crtToggle');
  const soundToggle = $('soundToggle');
  const langButtons = Array.from(document.querySelectorAll('.lang-btn'));

  const driveUnitEl = $('driveUnit');
  const driveHeaderEl = $('driveHeader');
  const diskLabelEl = $('diskLabel');
  const floppyBtn = $('floppyBtn');
  const fatGridEl = $('fatGrid');
  const fatReadoutEl = $('fatReadout');
  const scanBtn = $('scanBtn');
  const swapBtn = $('swapBtn');
  const rebootBtn = $('rebootBtn');
  const crtScreenEl = $('crtScreen');
  const monitorLedEl = $('monitorLed');
  const offlineBadgeEl = $('offlineBadge');

  const dirButtons = Array.from(document.querySelectorAll('.dir-btn'));
  const termLogEl = $('termLog');
  const termFormEl = $('termForm');
  const termInputEl = $('termInput');
  const chipButtons = Array.from(document.querySelectorAll('.chip-btn'));

  const drawerTabs = Array.from(document.querySelectorAll('.drawer-tab'));
  const drawerPanels = {
    salvage: $('panelSalvage'),
    guest: $('panelGuest'),
    repair: $('panelRepair'),
  };

  const salvageIdEl = $('salvageId');
  const salvageChecksumEl = $('salvageChecksum');
  const salvageSummaryEl = $('salvageSummary');
  const salvageQuoteEl = $('salvageQuote');
  const nextArtifactBtn = $('nextArtifactBtn');
  const copyCardBtn = $('copyCardBtn');

  const gbListEl = $('gbList');
  const gbFormEl = $('gbForm');
  const gbInputEl = $('gbInput');

  const gameCanvasEl = $('gameCanvas');
  const gameScoreEl = $('gameScore');
  const certBoxEl = $('certBox');
  const gameStartBtn = $('gameStartBtn');
  const gameLeftBtn = $('gameLeftBtn');
  const gameRightBtn = $('gameRightBtn');
  const autoPatchBtn = $('autoPatchBtn');

  // ── Populate Path & Suggestion ──
  if (errorPathEl) errorPathEl.textContent = currentPath;
  if (lostDirNameEl) {
    const trimmed = currentPath.length > 18 ? currentPath.slice(0, 15) + '...' : currentPath;
    lostDirNameEl.textContent = `04  LOST_SECTOR     ${trimmed}`;
  }

  const badPrimaryIndex = pathHash % 64;
  const badHex = '0x' + badPrimaryIndex.toString(16).toUpperCase().padStart(2, '0');
  if (sectorTagEl) sectorTagEl.textContent = `SECTOR ${badHex} · CRC ERR`;

  const suggested = findSuggestedRoute(currentPath);
  if (suggested && smartBannerEl && smartPathLabelEl && smartJumpLinkEl) {
    smartBannerEl.hidden = false;
    smartPathLabelEl.textContent = suggested;
    smartJumpLinkEl.setAttribute('href', suggested);
  }

  // Fresh-tab safe Back button
  function syncBackButton() {
    if (!backBtn) return;
    const hasHistory = window.history.length > 1;
    backBtn.disabled = !hasHistory;
    if (!hasHistory) {
      backBtn.textContent = I18N[state.lang].goBackFresh;
    } else {
      backBtn.textContent = I18N[state.lang].goBack;
    }
  }
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (window.history.length > 1) {
        window.history.back();
      }
    });
  }

  // ── Language Switcher (3 languages) ──
  function applyLanguage(lang) {
    if (!I18N[lang]) return;
    state.lang = lang;
    const dict = I18N[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    langButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
    syncBackButton();
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.lang);
      beep(620, 0.04, 0.02);
    });
  });

  // ── Hardware CRT & Sound Switches ──
  if (crtToggle) {
    crtToggle.addEventListener('click', () => {
      state.crtOn = !state.crtOn;
      document.body.classList.toggle('crt-on', state.crtOn);
      document.body.classList.toggle('crt-flat', !state.crtOn);
      crtToggle.setAttribute('aria-pressed', String(state.crtOn));
      crtToggle.textContent = state.crtOn ? 'CRT: ON' : 'CRT: FLAT';
      beep(520, 0.04, 0.02);
    });
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      soundToggle.setAttribute('aria-pressed', String(state.soundOn));
      soundToggle.textContent = state.soundOn ? 'SND: ON' : 'SND: OFF';
      if (state.soundOn) {
        getAudio();
        beep(680, 0.09, 0.03, 'triangle');
      }
    });
  }

  // ── FAT 8x8 Sector Grid ──
  let sectorButtons = [];
  let sectorData = [];

  function buildSectorData() {
    const files = DISK_FILES[state.disk];
    const items = [];
    for (let i = 0; i < 64; i++) {
      const seed = (pathHash ^ Math.imul(i + 17, 2654435761)) >>> 0;
      let status = 'free';
      if (i === badPrimaryIndex || (state.disk === 'A' && seed % 13 === 0) || (state.disk === 'B' && seed % 11 === 0)) {
        status = 'bad';
      } else if (seed % 3 !== 0) {
        status = 'ok';
      }
      const hex = '0x' + i.toString(16).toUpperCase().padStart(2, '0');
      const file = files[i % files.length];
      items.push({ index: i, hex, status, file });
    }
    // Guarantee at least one bad sector on primary coordinate
    items[badPrimaryIndex].status = 'bad';
    return items;
  }

  function renderFatGrid() {
    if (!fatGridEl) return;
    sectorData = buildSectorData();
    fatGridEl.innerHTML = '';
    sectorButtons = [];

    sectorData.forEach((sec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `fat-cell ${sec.status === 'ok' ? 'ok' : sec.status === 'bad' ? 'bad' : ''}`;
      if (sec.status === 'bad' && state.patched) {
        btn.classList.add('patched');
      }
      btn.textContent = sec.hex.slice(2);
      const statusLabel = sec.status === 'bad' ? (state.patched ? 'PATCHED' : 'BAD') : sec.status.toUpperCase();
      btn.setAttribute('aria-label', `Sector ${sec.hex}: ${statusLabel}${sec.status === 'ok' ? ' — ' + sec.file : ''}`);

      const inspectSector = () => {
        if (!fatReadoutEl) return;
        if (sec.status === 'bad' && !state.patched) {
          fatReadoutEl.textContent = `Sector ${sec.hex} · BAD SECTOR (CRC mismatch for ${currentPath}). Tap 3x or run repair.`;
        } else if (sec.status === 'bad' && state.patched) {
          fatReadoutEl.textContent = `Sector ${sec.hex} · PATCHED IN NVRAM · Route ${currentPath} sealed cleanly.`;
        } else if (sec.status === 'ok') {
          fatReadoutEl.textContent = `Sector ${sec.hex} · OK · File: ${sec.file} (Volume ${state.disk}:)`;
        } else {
          fatReadoutEl.textContent = `Sector ${sec.hex} · FREE BLOCK · Unallocated track`;
        }
      };

      btn.addEventListener('focus', inspectSector);
      btn.addEventListener('mouseenter', inspectSector);
      btn.addEventListener('click', () => {
        inspectSector();
        beep(sec.status === 'bad' ? 180 : 420 + sec.index * 5, 0.04, 0.02);
        if (sec.status === 'bad') {
          state.badClickCount += 1;
          if (state.badClickCount >= 3) {
            state.badClickCount = 0;
            openDrawer('repair');
            logTerm('Hidden diagnostic unlocked via bad sector probe.', 'is-ok');
          }
        }
      });

      fatGridEl.appendChild(btn);
      sectorButtons.push(btn);
    });
  }

  // ── Scan Sectors & Swap Disk ──
  async function runSectorScan() {
    if (state.scanning) return;
    state.scanning = true;
    if (driveUnitEl) driveUnitEl.classList.add('is-scanning');
    if (monitorLedEl) monitorLedEl.classList.add('is-seeking');
    playDiskStepper(5);
    logTerm(`Scanning Volume ${state.disk}: sectors 0x00–0x3F...`, 'is-echo');

    if (isReducedMotion()) {
      sectorButtons.forEach((b) => b.classList.remove('is-head'));
      if (sectorButtons[badPrimaryIndex]) sectorButtons[badPrimaryIndex].classList.add('is-head');
    } else {
      for (let i = 0; i < sectorButtons.length; i++) {
        if (i > 0) sectorButtons[i - 1].classList.remove('is-head');
        sectorButtons[i].classList.add('is-head');
        if (i % 8 === 0) beep(310 + i * 4, 0.025, 0.015);
        await new Promise((r) => window.setTimeout(r, 16));
      }
      sectorButtons.forEach((b) => b.classList.remove('is-head'));
      if (sectorButtons[badPrimaryIndex]) sectorButtons[badPrimaryIndex].classList.add('is-head');
    }

    if (driveUnitEl) driveUnitEl.classList.remove('is-scanning');
    if (monitorLedEl) monitorLedEl.classList.remove('is-seeking');
    state.scanning = false;

    state.artifactOffset += 1;
    renderSalvageArtifact();
    openDrawer('salvage');
    if (fatReadoutEl) {
      fatReadoutEl.textContent = `Scan complete on Volume ${state.disk}: — salvaged fragment from near Sector ${badHex}.`;
    }
    logTerm(`Scan complete: salvaged fragment ${ARTIFACTS[(pathHash + state.artifactOffset) % ARTIFACTS.length].id}.`, 'is-ok');
  }

  function swapDisk() {
    state.disk = state.disk === 'A' ? 'B' : 'A';
    if (floppyBtn) {
      floppyBtn.classList.add('is-ejecting');
      window.setTimeout(() => floppyBtn.classList.remove('is-ejecting'), 360);
    }
    playDiskStepper(3);
    const label = state.disk === 'A' ? 'DISK A: SYS_BOOT' : 'DISK B: LOST_VOL';
    if (driveHeaderEl) driveHeaderEl.textContent = state.disk === 'A' ? 'DRIVE A: SYS_BOOT' : 'DRIVE B: LOST_VOL';
    if (diskLabelEl) diskLabelEl.textContent = label;
    renderFatGrid();
    logTerm(`Mounted ${label}.`, 'is-ok');
  }

  function replayReboot() {
    if (!crtScreenEl) return;
    playDiskStepper(3);
    if (!isReducedMotion()) {
      crtScreenEl.classList.add('is-rebooting');
      window.setTimeout(() => crtScreenEl.classList.remove('is-rebooting'), 240);
    }
    if (termLogEl) termLogEl.innerHTML = '';
    logTerm('BIOS v4.04 — POST 640K OK', 'is-echo');
    logTerm(`Checking Volume ${state.disk}: ...`, 'is-echo');
    logTerm(`404: ${currentPath} did not resolve on cylinder ${badHex}.`, 'is-err');
    logTerm('Surviving directories restored cleanly.', 'is-ok');
  }

  if (scanBtn) scanBtn.addEventListener('click', runSectorScan);
  if (swapBtn) swapBtn.addEventListener('click', swapDisk);
  if (floppyBtn) floppyBtn.addEventListener('click', swapDisk);
  if (rebootBtn) rebootBtn.addEventListener('click', replayReboot);

  // ── Directory Selection & Keyboard Arrows ──
  function selectDirIndex(idx) {
    state.selectedDir = (idx + dirButtons.length) % dirButtons.length;
    dirButtons.forEach((btn, i) => {
      const active = i === state.selectedDir;
      btn.setAttribute('aria-selected', String(active));
      const cursor = btn.querySelector('.dir-cursor');
      if (cursor) cursor.textContent = active ? '\u2588' : '\u00a0';
    });
  }

  function activateDirButton(btn) {
    const action = btn.dataset.action;
    if (action === 'nav' && btn.dataset.href) {
      beep(680, 0.06, 0.025);
      window.location.href = btn.dataset.href;
    } else if (action === 'salvage') {
      openDrawer('salvage');
      logTerm(`Inspecting ${badHex} (${currentPath}).`, 'is-echo');
    } else if (action === 'guestbook') {
      openDrawer('guest');
      if (gbInputEl) gbInputEl.focus();
    } else if (action === 'repair') {
      openDrawer('repair');
    }
  }

  dirButtons.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      selectDirIndex(i);
      activateDirButton(btn);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (i + 1) % dirButtons.length;
        selectDirIndex(next);
        dirButtons[next].focus();
        playKeyClick();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = (i - 1 + dirButtons.length) % dirButtons.length;
        selectDirIndex(prev);
        dirButtons[prev].focus();
        playKeyClick();
      }
    });
  });

  // ── Drawer Switching ──
  function openDrawer(name) {
    Object.keys(drawerPanels).forEach((key) => {
      const panel = drawerPanels[key];
      if (panel) panel.hidden = key !== name;
    });
    drawerTabs.forEach((tab) => {
      const controls = tab.getAttribute('aria-controls');
      const isMatch = controls === 'panel' + name.charAt(0).toUpperCase() + name.slice(1);
      tab.setAttribute('aria-selected', String(isMatch));
    });
    if (name === 'repair') {
      drawRepairFrame();
    }
  }

  drawerTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.id.replace('tab', '').toLowerCase();
      openDrawer(id);
      beep(520, 0.04, 0.02);
    });
  });

  // ── Salvaged Fragment Renderer ──
  function renderSalvageArtifact() {
    const art = ARTIFACTS[(pathHash + state.artifactOffset) % ARTIFACTS.length];
    const crc = ((pathHash + state.artifactOffset * 409) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
    if (salvageIdEl) salvageIdEl.textContent = `${art.id} · SECTOR ${badHex}`;
    if (salvageChecksumEl) salvageChecksumEl.textContent = `CRC-16: ${crc}`;
    if (salvageSummaryEl) salvageSummaryEl.textContent = art.summary;
    if (salvageQuoteEl) salvageQuoteEl.textContent = art.body;
  }

  if (nextArtifactBtn) {
    nextArtifactBtn.addEventListener('click', () => {
      state.artifactOffset += 1;
      renderSalvageArtifact();
      beep(580, 0.04, 0.02);
    });
  }

  if (copyCardBtn) {
    copyCardBtn.addEventListener('click', async () => {
      const art = ARTIFACTS[(pathHash + state.artifactOffset) % ARTIFACTS.length];
      const cardText = [
        `INSERT DISK 404 // RECOVERY DIAGNOSTIC`,
        `PATH: ${currentPath} (${badHex})`,
        `ARTIFACT: ${art.id}`,
        art.body,
        `STATUS: ${state.patched ? 'SECTOR PATCHED' : 'HTTP 404'}`,
      ].join('\n');
      try {
        await navigator.clipboard.writeText(cardText);
        logTerm('Recovery diagnostic copied to clipboard.', 'is-ok');
        beep(720, 0.08, 0.025);
      } catch (_) {
        logTerm('Clipboard blocked — screenshot the CRT panel instead.', 'is-echo');
      }
    });
  }

  // ── Guestbook of the Lost ──
  function renderGuestbook() {
    if (!gbListEl) return;
    gbListEl.innerHTML = '';
    state.guestbook.slice(-15).forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'gb-item';
      const strong = document.createElement('strong');
      strong.textContent = entry.name || 'TRAVELER';
      const msgSpan = document.createElement('span');
      msgSpan.textContent = `: ${entry.msg} (${entry.time || 'now'})`;
      li.appendChild(strong);
      li.appendChild(msgSpan);
      gbListEl.appendChild(li);
    });
    gbListEl.scrollTop = gbListEl.scrollHeight;
  }

  if (gbFormEl && gbInputEl) {
    gbFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = gbInputEl.value.trim();
      if (!val) return;
      const dateStr = new Date().toISOString().slice(0, 10);
      state.guestbook.push({
        name: `LOST_${badHex.slice(2)}`,
        msg: val.slice(0, 120),
        time: dateStr,
      });
      saveGuestbook();
      gbInputEl.value = '';
      renderGuestbook();
      logTerm('Entry written to RECOVERY.LOG in local NVRAM.', 'is-ok');
      beep(660, 0.08, 0.025);
    });
  }

  // ── Terminal Command Processor ──
  function logTerm(text, cls = '') {
    if (!termLogEl) return;
    const div = document.createElement('div');
    div.className = 'term-line' + (cls ? ' ' + cls : '');
    div.textContent = text;
    termLogEl.appendChild(div);
    termLogEl.scrollTop = termLogEl.scrollHeight;
  }

  const COMMAND_LIST = [
    'help', 'dir', 'ls', 'scan', 'swap', 'eject', 'reboot',
    'home', 'archive', 'manual', 'chkdsk', 'type', 'guest',
    'repair', 'secret', 'ver', 'date', 'cat', 'ping', 'sudo', 'format', 'cls', 'clear',
  ];

  function executeCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    logTerm(`A:\\> ${trimmed}`, 'is-echo');

    state.history.push(trimmed);
    state.historyIdx = state.history.length;

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    switch (cmd) {
      case 'help':
        logTerm('Commands: home | archive | manual | dir | scan | swap | chkdsk | repair | guest | type readme.txt | lang <en|hi|es> | cls');
        break;
      case 'dir':
      case 'ls':
        playDiskStepper(2);
        logTerm(`Volume ${state.disk}: / (OK) · /archive (OK) · /manual (OK) · ${currentPath} (MISSING @ ${badHex})`, 'is-ok');
        break;
      case 'home':
        logTerm('Returning to / ...', 'is-ok');
        playChime();
        window.setTimeout(() => { window.location.href = '/'; }, 260);
        break;
      case 'archive':
        logTerm('Opening /archive ...', 'is-ok');
        window.setTimeout(() => { window.location.href = '/archive'; }, 220);
        break;
      case 'manual':
        logTerm('Opening /manual ...', 'is-ok');
        window.setTimeout(() => { window.location.href = '/manual'; }, 220);
        break;
      case 'scan':
        runSectorScan();
        break;
      case 'swap':
      case 'eject':
        swapDisk();
        break;
      case 'reboot':
        replayReboot();
        break;
      case 'chkdsk':
        playDiskStepper(3);
        logTerm(`CHKDSK Volume ${state.disk}: 1,457,664 bytes total · Sector ${badHex} CRC err · Safe routes: /, /archive, /manual.`);
        break;
      case 'type':
        if (arg === 'readme.txt' || arg === 'readme') {
          logTerm('README.TXT: Missing URLs respond with real HTTP 404. Use Return Home or type repair to patch Track 88.');
        } else if (arg === 'config.sys' || arg === 'config') {
          logTerm('CONFIG.SYS: DEVICE=CRT_AMBER.SYS / FILES=40 / HTTP_STATUS=404');
        } else {
          logTerm(`Specify file: try "type readme.txt" or "type config.sys".`);
        }
        break;
      case 'guest':
        openDrawer('guest');
        if (gbInputEl) gbInputEl.focus();
        logTerm('Opened RECOVERY.LOG guestbook.', 'is-ok');
        break;
      case 'repair':
      case 'secret':
        openDrawer('repair');
        startRepairGame();
        logTerm('TRACK_88 Patch Utility armed — catch 5 bits with Left/Right or tap Auto-Patch.', 'is-ok');
        break;
      case 'lang':
        if (I18N[arg]) {
          applyLanguage(arg);
          logTerm(`Language switched to ${arg.toUpperCase()}.`, 'is-ok');
        } else {
          logTerm('Usage: lang en | lang hi | lang es');
        }
        break;
      case 'ver':
        logTerm('INSERT DISK 404 · REV 88.4 · Zero-dependency vanilla HTML/CSS/JS.');
        break;
      case 'date':
        logTerm(`System clock: ${new Date().toLocaleString()}`);
        break;
      case 'cat':
        logTerm(' /\\_/\\  ( o.o )  Even the monitor cat says check /archive.', 'is-ok');
        break;
      case 'ping':
        logTerm(`Pinging ${arg || 'home'}... 0ms via local cable. Type "home" to visit.`);
        break;
      case 'sudo':
        logTerm('No root password needed here — you already own this floppy.', 'is-echo');
        break;
      case 'format':
        beep(130, 0.18, 0.04);
        logTerm('FORMAT ABORTED: Write-protect notch engaged on recovery disk.', 'is-err');
        break;
      case 'cls':
      case 'clear':
        if (termLogEl) termLogEl.innerHTML = '';
        break;
      default:
        beep(150, 0.12, 0.03);
        logTerm(`Unknown command "${cmd}". Type "help" or click a shortcut chip above.`, 'is-err');
    }
  }

  if (termFormEl && termInputEl) {
    termFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      executeCommand(termInputEl.value);
      termInputEl.value = '';
    });

    termInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (state.history.length > 0 && state.historyIdx > 0) {
          state.historyIdx -= 1;
          termInputEl.value = state.history[state.historyIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (state.historyIdx < state.history.length - 1) {
          state.historyIdx += 1;
          termInputEl.value = state.history[state.historyIdx];
        } else {
          state.historyIdx = state.history.length;
          termInputEl.value = '';
        }
      } else if (e.key === 'Tab' && termInputEl.value.trim()) {
        const prefix = termInputEl.value.trim().toLowerCase();
        const match = COMMAND_LIST.find((c) => c.startsWith(prefix));
        if (match) {
          e.preventDefault();
          termInputEl.value = match;
        }
      } else if (e.key.length === 1) {
        playKeyClick();
      }
    });
  }

  chipButtons.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.dataset.cmd;
      if (cmd) executeCommand(cmd);
    });
  });

  // ── Playable 1-Bit Sector Patch Utility (TRACK_88.BIN) ──
  const game = {
    running: false,
    rafId: null,
    paddleX: 155,
    paddleW: 70,
    score: 0,
    target: 5,
    bitX: 190,
    bitY: 14,
    bitVy: 1.9,
    bitChar: '1',
  };

  function resetRepairState() {
    game.score = 0;
    game.paddleX = 155;
    game.bitX = 40 + Math.floor(Math.random() * 300);
    game.bitY = 14;
    if (gameScoreEl) gameScoreEl.textContent = `BITS PATCHED: 0 / ${game.target}`;
    if (certBoxEl) certBoxEl.hidden = !state.patched;
  }

  function completePatch() {
    game.running = false;
    if (game.rafId) window.cancelAnimationFrame(game.rafId);
    state.patched = true;
    if (gameScoreEl) gameScoreEl.textContent = `BITS PATCHED: ${game.target} / ${game.target} (SEALED)`;
    if (certBoxEl) certBoxEl.hidden = false;
    if (monitorLedEl) monitorLedEl.classList.add('is-healthy');
    renderFatGrid();
    playChime();
    logTerm(`TRACK_88 sealed sector ${badHex}! Recovery certificate issued.`, 'is-ok');
    drawRepairFrame();
  }

  function drawRepairFrame() {
    if (!gameCanvasEl) return;
    const ctx = gameCanvasEl.getContext('2d');
    if (!ctx) return;
    const w = gameCanvasEl.width;
    const h = gameCanvasEl.height;

    ctx.fillStyle = '#12120e';
    ctx.fillRect(0, 0, w, h);

    // Subtle track grid lines
    ctx.strokeStyle = '#2d2b24';
    ctx.lineWidth = 1;
    for (let x = 38; x < w; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Collector Paddle
    ctx.fillStyle = state.patched ? '#9dff7a' : '#ffcf7b';
    ctx.fillRect(game.paddleX, h - 18, game.paddleW, 8);

    // Falling Bit
    if (game.running) {
      ctx.fillStyle = '#9dff7a';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(game.bitChar, game.bitX - 5, game.bitY);
    } else if (!state.patched) {
      ctx.fillStyle = '#d1ae72';
      ctx.font = '13px monospace';
      ctx.fillText('PRESS START OR CATCH 5 BITS TO PATCH SECTOR', 24, 68);
    } else {
      ctx.fillStyle = '#9dff7a';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('SECTOR 0x' + badHex.slice(2) + ' SEALED CLEANLY // 404 OK', 42, 68);
    }
  }

  function tickRepair() {
    if (!game.running) return;
    const w = gameCanvasEl.width;
    const h = gameCanvasEl.height;

    game.bitY += game.bitVy;

    // Catch check
    if (game.bitY >= h - 22 && game.bitY <= h - 6 &&
        game.bitX >= game.paddleX - 8 && game.bitX <= game.paddleX + game.paddleW + 8) {
      game.score += 1;
      beep(540 + game.score * 70, 0.07, 0.03);
      if (gameScoreEl) gameScoreEl.textContent = `BITS PATCHED: ${game.score} / ${game.target}`;
      if (game.score >= game.target) {
        completePatch();
        return;
      }
      game.bitX = 28 + Math.floor(Math.random() * (w - 56));
      game.bitY = 12;
      game.bitChar = game.bitChar === '1' ? '0' : '1';
    } else if (game.bitY > h) {
      beep(160, 0.05, 0.02);
      game.bitX = 28 + Math.floor(Math.random() * (w - 56));
      game.bitY = 12;
    }

    drawRepairFrame();
    game.rafId = window.requestAnimationFrame(tickRepair);
  }

  function startRepairGame() {
    if (isReducedMotion()) {
      completePatch();
      return;
    }
    if (game.rafId) window.cancelAnimationFrame(game.rafId);
    resetRepairState();
    game.running = true;
    tickRepair();
  }

  function movePaddle(dx) {
    game.paddleX = Math.max(4, Math.min(gameCanvasEl.width - game.paddleW - 4, game.paddleX + dx));
    drawRepairFrame();
  }

  if (gameStartBtn) gameStartBtn.addEventListener('click', startRepairGame);
  if (gameLeftBtn) gameLeftBtn.addEventListener('click', () => movePaddle(-32));
  if (gameRightBtn) gameRightBtn.addEventListener('click', () => movePaddle(32));
  if (autoPatchBtn) autoPatchBtn.addEventListener('click', completePatch);

  // Global keyboard shortcuts (when not typing inside an input)
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  document.addEventListener('keydown', (e) => {
    const keyLower = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    state.konamiBuffer.push(keyLower);
    if (state.konamiBuffer.length > KONAMI.length) state.konamiBuffer.shift();
    if (state.konamiBuffer.length === KONAMI.length && state.konamiBuffer.every((k, idx) => k === KONAMI[idx])) {
      state.konamiBuffer = [];
      openDrawer('repair');
      startRepairGame();
      logTerm('KONAMI CODE ACCEPTED // TRACK_88 unlocked.', 'is-ok');
      return;
    }

    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    const typing = activeTag === 'INPUT' || activeTag === 'TEXTAREA';

    if (game.running && !typing) {
      if (e.key === 'ArrowLeft' || keyLower === 'a') {
        e.preventDefault();
        movePaddle(-28);
        return;
      }
      if (e.key === 'ArrowRight' || keyLower === 'd') {
        e.preventDefault();
        movePaddle(28);
        return;
      }
    }

    if (typing) return;
    if (keyLower === 's') {
      runSectorScan();
    } else if (keyLower === 'd') {
      swapDisk();
    } else if (keyLower === 'r') {
      replayReboot();
    }
  });

  // ── Network status & Service Worker registration ──
  function syncOnlineBadge() {
    if (!offlineBadgeEl) return;
    offlineBadgeEl.textContent = navigator.onLine ? 'NET: ONLINE' : 'NET: OFFLINE (CACHED 404)';
  }
  window.addEventListener('online', syncOnlineBadge);
  window.addEventListener('offline', syncOnlineBadge);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // ── Boot Initialization ──
  applyLanguage('en');
  renderFatGrid();
  renderSalvageArtifact();
  renderGuestbook();
  syncOnlineBadge();
  drawRepairFrame();
})();
