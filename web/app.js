// Nokia 6600 (NHL-10) S60v2 Symbian 7.0s PWA Engine
// Renders at 3x HiDPI (528x624) in exact 176x208 logical coordinates for razor-sharp text & icons.
'use strict';

const W = 176, H = 208, SCALE = 3;
const canvas = document.getElementById('lcd');
const ctx = canvas.getContext('2d');
const camVideo = document.getElementById('camVideo');
const recPlayer = document.getElementById('recPlayer');
const fileInput = document.getElementById('fileInput');
const topStatus = document.getElementById('topStatus');

// Authentic Nokia 6600 (S60v2) Default "Nokia" White/Blue Classic Theme + 2 extras
const S60_THEMES = {
  classic: {
    name: 'Nokia',
    bgTop: '#ffffff', bgBot: '#edf4fc', wave: '#d4e6f8',
    headerTop: '#ffffff', headerBot: '#e3ecf6', headerLine: '#9ab2cb', headerText: '#111824',
    accent: '#2c6eb8', accentFillTop: '#d7ebff', accentFillBot: '#a9cef4',
    softTop: '#f5f8fc', softBot: '#dfe8f3', softLine: '#9ab2cb', softText: '#111824',
    ink: '#111824', muted: '#516278', card: '#f7faff', line: '#b5c8dc', sig: '#1f5fa8'
  },
  emerald: {
    name: 'Forest',
    bgTop: '#ffffff', bgBot: '#eaf6ef', wave: '#cdebd9',
    headerTop: '#ffffff', headerBot: '#def0e5', headerLine: '#8fbda2', headerText: '#0f291a',
    accent: '#1d7548', accentFillTop: '#d0f2de', accentFillBot: '#9fdcb8',
    softTop: '#f3fbf6', softBot: '#d9eee2', softLine: '#8fbda2', softText: '#0f291a',
    ink: '#0f291a', muted: '#466c56', card: '#f4fbf7', line: '#a7ceb7', sig: '#1d7548'
  },
  amber: {
    name: 'Warm',
    bgTop: '#ffffff', bgBot: '#fdf2e3', wave: '#f5dfc1',
    headerTop: '#ffffff', headerBot: '#f5e8d4', headerLine: '#c9ad85', headerText: '#331d0a',
    accent: '#a85a18', accentFillTop: '#ffe6c7', accentFillBot: '#f0c792',
    softTop: '#fcf7f0', softBot: '#f0e2cd', softLine: '#c9ad85', softText: '#331d0a',
    ink: '#331d0a', muted: '#755336', card: '#fffaf2', line: '#d9bf9c', sig: '#a85a18'
  }
};

// Exact Nokia 6600 (NHL-10) default Main Menu & Folders (from official User Guide)
const MAIN_MENU = [
  { id: 'contacts', label: 'Contacts',  icon: 'contacts', color: '#2b77c9' },
  { id: 'log',      label: 'Log',       icon: 'log',      color: '#3c9952' },
  { id: 'messages', label: 'Messaging', icon: 'mail',     color: '#d98f1a' },
  { id: 'camera',   label: 'Camera',    icon: 'cam',      color: '#465266' },
  { id: 'calendar', label: 'Calendar',  icon: 'cal',      color: '#c93838' },
  { id: 'gallery',  label: 'Gallery',   icon: 'gallery',  color: '#1b998b' },
  { id: 'folder_tools',  label: 'Tools',    icon: 'folder', color: '#2b70b8' },
  { id: 'folder_extras', label: 'Extras',   icon: 'folder', color: '#2b70b8' },
  { id: 'folder_conn',   label: 'Connect.', icon: 'folder', color: '#2b70b8' },
  { id: 'services', label: 'Services',  icon: 'globe',    color: '#1e6ec7' },
  { id: 'realone',  label: 'RealOne',   icon: 'play',     color: '#2259a8' },
  { id: 'appmgr',   label: 'App mgr.',  icon: 'appmgr',   color: '#5a50a8' }
];

const FOLDERS = {
  folder_tools: {
    title: 'Tools',
    items: [
      { id: 'settings', label: 'Settings',  icon: 'gear',     color: '#5b6575' },
      { id: 'files',    label: 'File mgr.', icon: 'files',    color: '#336c9c' },
      { id: 'appmgr',   label: 'App mgr.',  icon: 'appmgr',   color: '#5a50a8' },
      { id: 'profiles', label: 'Profiles',  icon: 'profile',  color: '#c97a26' },
      { id: 'themes',   label: 'Themes',    icon: 'theme',    color: '#a83c82' },
      { id: 'voice',    label: 'Voice cmd', icon: 'mic',      color: '#b83260' }
    ]
  },
  folder_extras: {
    title: 'Extras',
    items: [
      { id: 'calc',      label: 'Calc.',     icon: 'calc',   color: '#54509c' },
      { id: 'converter', label: 'Converter', icon: 'conv',   color: '#288296' },
      { id: 'notes',     label: 'Notes',     icon: 'note',   color: '#c9911a' },
      { id: 'clock',     label: 'Clock',     icon: 'clock',  color: '#bf5624' },
      { id: 'recorder',  label: 'Recorder',  icon: 'mic',    color: '#b83260' },
      { id: 'games',     label: 'Games',     icon: 'snake',  color: '#278f3c' },
      { id: 'memcard',   label: 'Mem. card', icon: 'mmc',    color: '#3d5878' },
      { id: 'wallet',    label: 'Wallet',    icon: 'wallet', color: '#7a5429' }
    ]
  },
  folder_conn: {
    title: 'Connect.',
    items: [
      { id: 'bt',       label: 'Bluetooth', icon: 'bt',    color: '#1b66c9' },
      { id: 'ir',       label: 'Infrared',  icon: 'ir',    color: '#5e6675' },
      { id: 'connmgr',  label: 'Conn. mgr', icon: 'globe', color: '#1d8a75' },
      { id: 'sync',     label: 'Sync',      icon: 'sync',  color: '#3d6ea8' }
    ]
  }
};

const state = {
  screen: 'boot',
  bootStart: performance.now(),
  shell: 'pearl',
  theme: 'classic',
  profile: 'General',
  grid: false,         // Crisp HiDPI off by default (no moire blur!)
  sound: true,
  menuView: 'grid',    // 'grid' | 'list' (just like real Nokia 6600!)
  menuIndex: 0,
  folderId: null,
  folderIdx: 0,
  // Data
  contacts: [],
  messages: [],
  notes: [],
  logs: [],
  gallery: [],
  recordings: [],
  packages: [],
  // Cursors
  contactIdx: 0,
  msgIdx: 0, msgOpen: false,
  noteIdx: 0, noteOpen: false,
  logIdx: 0,
  galleryIdx: 0,
  recIdx: 0,
  fileIdx: 0,
  appMgrIdx: 0,
  gameIdx: 0,
  settingsIdx: 0,
  calOffset: 0,
  // Dialer
  dialText: '', callStatus: '',
  // Calc
  calcExpr: '0', calcAcc: null, calcOp: null, calcReset: false,
  // Converter
  convMode: 0, convVal: '1',
  // Clock
  alarmOn: true, alarmTime: '07:00',
  // Camera
  camStream: null, camLive: false, camFacing: 'environment', camZoom: 1, camFlash: 0, camStatus: 'Camera',
  // Recorder
  recStream: null, mediaRec: null, recChunks: [], isRecording: false, recStart: 0, recPlaying: false,
  // Snake EX
  snake: null, snakeHigh: 0, snakeSpeed: 140
};

// ---------- Web Audio Synth ----------
let audioCtx = null;
function ensureAudio() {
  if (!state.sound || state.profile === 'Silent') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}
function playTone(freq, dur, type = 'triangle', peak = 0.055, delay = 0) {
  const ctxA = ensureAudio();
  if (!ctxA) return;
  const now = ctxA.currentTime + delay;
  const osc = ctxA.createOscillator();
  const g = ctxA.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(peak, now + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(g); g.connect(ctxA.destination);
  osc.start(now); osc.stop(now + dur + 0.02);
}
function playClick() {
  if (state.profile === 'Vibrate' && navigator.vibrate) { try { navigator.vibrate(10); } catch {} return; }
  playTone(1240, 0.025, 'sine', 0.032);
}
function playBootChime() {
  const notes = [659, 587, 370, 415, 554, 494, 294, 330, 494, 440, 277, 330, 440];
  const durs  = [0.10,0.10,0.20,0.20,0.10,0.10,0.20,0.20,0.10,0.10,0.20,0.20,0.38];
  let t = 0.04;
  notes.forEach((f, i) => { playTone(f, durs[i] * 0.92, 'triangle', 0.045, t); t += durs[i] * 0.92; });
}
function playShutter() { playTone(500, 0.045, 'square', 0.04); playTone(220, 0.075, 'sawtooth', 0.035, 0.045); }

// ---------- Helpers ----------
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
  return (b / (1024 * 1024)).toFixed(2) + ' MB';
}
function setTopStatus(txt) { if (topStatus) topStatus.textContent = txt; }

// ---------- Persistence ----------
async function loadData() {
  try {
    await N6600Storage.seedIfEmpty();
    const rawShell = await N6600Storage.getKV('shell', 'pearl');
    const rawTheme = await N6600Storage.getKV('theme', 'classic');
    const rawProfile = await N6600Storage.getKV('profile', 'General');
    const rawGrid = await N6600Storage.getKV('grid_v5', false);
    const rawSound = await N6600Storage.getKV('sound', true);
    const rawAlarm = await N6600Storage.getKV('alarmOn', true);
    const rawHigh = await N6600Storage.getKV('snakeHigh', 0);
    const rawView = await N6600Storage.getKV('menuView', 'grid');
    const rawLogs = await N6600Storage.getKV('callLogs', []);

    state.shell = (rawShell === 'pearl' || rawShell === 'graphite') ? rawShell : 'pearl';
    state.theme = S60_THEMES[rawTheme] ? rawTheme : 'classic';
    state.profile = ['General', 'Silent', 'Vibrate'].includes(rawProfile) ? rawProfile : 'General';
    state.grid = typeof rawGrid === 'boolean' ? rawGrid : false;
    state.sound = typeof rawSound === 'boolean' ? rawSound : true;
    state.alarmOn = typeof rawAlarm === 'boolean' ? rawAlarm : true;
    state.snakeHigh = Number.isFinite(Number(rawHigh)) ? Number(rawHigh) : 0;
    state.menuView = rawView === 'list' ? 'list' : 'grid';
    state.logs = Array.isArray(rawLogs) ? rawLogs : [
      { dir: 'in', name: 'Mom', num: '+91 98110 77231', time: '09:14' },
      { dir: 'out', name: 'Arjun Mehta', num: '+91 98201 44102', time: 'Yesterday' }
    ];

    state.contacts = (await N6600Storage.getAll('contacts')).sort((a, b) => a.name.localeCompare(b.name));
    state.messages = (await N6600Storage.getAll('messages')).reverse();
    state.notes = (await N6600Storage.getAll('notes')).reverse();
    const gal = await N6600Storage.getAll('gallery');
    state.gallery = gal.reverse().map((p) => {
      const img = new Image(); img.src = p.dataUrl;
      return { ...p, _img: img };
    });
    const recs = await N6600Storage.getAll('recordings');
    state.recordings = recs.reverse().map((r) => ({ ...r, blobUrl: r.blob ? URL.createObjectURL(r.blob) : '' }));
    state.packages = (await N6600Storage.getAll('packages')).reverse();
    for (const pkg of state.packages) {
      if (pkg.type === 'SIS' && pkg.blob && !pkg.compat?.includes('legacy SIS')) {
        Object.assign(pkg, await N6600PkgParser.parsePackage(pkg.blob));
        await N6600Storage.put('packages', pkg);
      }
    }
  } catch (err) {
    console.warn('N6600 loadData fallback:', err);
  }
  applyShellUI();
  setTopStatus(`${state.profile} · ${state.packages.length} imported`);
}

function applyShellUI() {
  const el = document.getElementById('nokiaShell');
  el.classList.toggle('shell-pearl', state.shell !== 'graphite');
  el.classList.toggle('shell-graphite', state.shell === 'graphite');
  document.getElementById('lcdGrid').classList.toggle('active', state.grid);
}

// ---------- Camera Bridge ----------
async function startCamera() {
  stopCamera();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    state.camLive = false; state.camStatus = 'Sim view'; return;
  }
  try {
    state.camStatus = 'Starting...';
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: state.camFacing, width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    state.camStream = stream; camVideo.srcObject = stream;
    await camVideo.play().catch(() => {});
    state.camLive = true;
    state.camStatus = state.camFacing === 'environment' ? 'VGA Rear' : 'VGA Front';
  } catch {
    state.camLive = false; state.camStatus = 'Sim view';
  }
}
function stopCamera() {
  if (state.camStream) { state.camStream.getTracks().forEach((t) => t.stop()); state.camStream = null; }
  camVideo.srcObject = null; state.camLive = false;
}
async function capturePhoto() {
  playShutter(); state.camFlash = 1.0;
  const snap = document.createElement('canvas'); snap.width = 640; snap.height = 480;
  const sctx = snap.getContext('2d');
  if (state.camLive && camVideo.readyState >= 2) {
    const vw = camVideo.videoWidth || 640, vh = camVideo.videoHeight || 480;
    const z = state.camZoom, cw = vw / z, ch = vh / z;
    sctx.drawImage(camVideo, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, 640, 480);
  } else {
    const g = sctx.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, '#1e3c72'); g.addColorStop(0.55, '#5989b8');
    g.addColorStop(0.56, '#2d5a3c'); g.addColorStop(1, '#183020');
    sctx.fillStyle = g; sctx.fillRect(0, 0, 640, 480);
    sctx.fillStyle = 'rgba(255,244,190,0.92)';
    sctx.beginPath(); sctx.arc(490, 140, 46, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = 'rgba(255,255,255,0.85)'; sctx.font = 'bold 28px monospace';
    sctx.fillText('NOKIA 6600 VGA', 24, 452);
  }
  const dataUrl = snap.toDataURL('image/jpeg', 0.84);
  const item = {
    id: 'p_' + Date.now(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    zoom: state.camZoom,
    source: state.camLive ? 'VGA' : 'SIM',
    dataUrl
  };
  await N6600Storage.put('gallery', item);
  const img = new Image(); img.src = dataUrl;
  state.gallery.unshift({ ...item, _img: img }); state.galleryIdx = 0;
  setTopStatus(`Photo saved (${state.gallery.length})`);
}

// ---------- Voice Recorder Bridge ----------
async function toggleRecording() {
  if (state.isRecording) { state.mediaRec && state.mediaRec.stop(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    setTopStatus('Mic unavailable'); return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.recStream = stream; state.recChunks = [];
    const mr = new MediaRecorder(stream); state.mediaRec = mr;
    state.recStart = Date.now(); state.isRecording = true;
    mr.ondataavailable = (e) => { if (e.data.size > 0) state.recChunks.push(e.data); };
    mr.onstop = async () => {
      const durSec = Math.max(1, Math.round((Date.now() - state.recStart) / 1000));
      const blob = new Blob(state.recChunks, { type: mr.mimeType || 'audio/webm' });
      const item = { id: 'r_' + Date.now(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), durSec, blob };
      await N6600Storage.put('recordings', item);
      state.recordings.unshift({ ...item, blobUrl: URL.createObjectURL(blob) });
      state.recIdx = 0; state.isRecording = false;
      if (state.recStream) { state.recStream.getTracks().forEach((t) => t.stop()); state.recStream = null; }
      setTopStatus(`Saved clip (${durSec}s)`);
    };
    mr.start(); setTopStatus('Recording...');
  } catch { state.isRecording = false; setTopStatus('Mic denied'); }
}
function playSelectedRecording() {
  const rec = state.recordings[state.recIdx];
  if (!rec || !rec.blobUrl) return;
  recPlayer.src = rec.blobUrl; state.recPlaying = true;
  recPlayer.onended = () => { state.recPlaying = false; };
  recPlayer.play().catch(() => { state.recPlaying = false; });
}

// ---------- Real JAR / JAD / SIS / BLZ Installer (via N6600PkgParser) ----------
function openFilePicker() { fileInput.value = ''; fileInput.click(); }
async function installPackageFiles(files) {
  if (!files || !files.length) return;
  setTopStatus('Parsing package...');
  for (const f of files) {
    const meta = (typeof N6600PkgParser !== 'undefined')
      ? await N6600PkgParser.parsePackage(f)
      : { title: f.name, vendor: 'Unknown', version: '1.0', compat: '', uid: '', type: 'FILE' };
    const item = {
      id: 'pkg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: f.name,
      title: meta.title,
      vendor: meta.vendor,
      version: meta.version,
      uid: meta.uid,
      compat: meta.compat,
      type: meta.type,
      size: f.size,
      addedAt: new Date().toISOString().slice(0, 10),
      blob: f
    };
    await N6600Storage.put('packages', item);
    if (meta.type === 'J2ME' && f.name.toLowerCase().endsWith('.jar') && typeof N6600Runtimes !== 'undefined') {
      await N6600Runtimes.saveJarForRunner(f.name, meta.title, meta.vendor, f);
    }
    state.packages.unshift(item);
  }
  state.appMgrIdx = 0; state.fileIdx = 0;
  openApp('appmgr');
  setTopStatus(`Imported ${files.length} pkg`);
  if (files.length === 1) openPackageInfoModal(state.packages[0]);
}

async function installSampleJar() {
  try {
    setTopStatus('Loading test JAR...');
    const resp = await fetch('./samples/N6600KeyTest.jar', { cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const blob = await resp.blob();
    const f = new File([blob], 'N6600KeyTest.jar', { type: 'application/java-archive' });
    await installPackageFiles([f]);
  } catch (err) {
    console.error('Sample JAR load failed:', err);
    setTopStatus('Sample load failed');
  }
}

fileInput.addEventListener('change', async (e) => {
  await installPackageFiles(Array.from(e.target.files || []));
});

// ---------- Snake EX ----------
function initSnake() {
  state.snake = {
    cols: 16, rows: 14,
    body: [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }],
    dir: { x: 1, y: 0 }, nextDir: { x: 1, y: 0 },
    food: { x: 11, y: 7 },
    score: 0, alive: true, paused: false,
    lastTick: performance.now(), speedMs: state.snakeSpeed
  };
}
function spawnFood(sn) {
  for (let i = 0; i < 300; i++) {
    const fx = Math.floor(Math.random() * sn.cols), fy = Math.floor(Math.random() * sn.rows);
    if (!sn.body.some((s) => s.x === fx && s.y === fy)) { sn.food = { x: fx, y: fy }; return; }
  }
}

// ---------- App Routing ----------
function openApp(id) {
  if (state.screen === 'camera' && id !== 'camera') stopCamera();
  if (state.screen === 'recorder' && id !== 'recorder' && state.isRecording) state.mediaRec && state.mediaRec.stop();

  if (FOLDERS[id]) {
    state.folderId = id;
    state.folderIdx = 0;
    state.screen = 'folder';
    setTopStatus(FOLDERS[id].title.toUpperCase());
    return;
  }

  state.screen = id;
  state.msgOpen = false;
  state.noteOpen = false;
  if (id === 'snake') initSnake();
  if (id === 'camera') startCamera();
  if (id === 'home') { state.dialText = ''; state.callStatus = ''; }
  setTopStatus(id === 'home' ? `${state.profile} · Ready` : id.toUpperCase());
}

// ---------- Native Modal Sheets ----------
function openModal(html) {
  document.getElementById('modalCard').innerHTML = html;
  document.getElementById('modalBackdrop').classList.add('open');
}
function closeModal() { document.getElementById('modalBackdrop').classList.remove('open'); }

function openQuickSheet() {
  openModal(`
    <h2>Nokia 6600 Options <button class="btn-secondary" style="padding:4px 10px;font-size:12px" onclick="closeModal()">Close</button></h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
      <button class="btn-secondary" onclick="closeModal();openApp('menu')">Main Menu</button>
      <button class="btn-secondary" onclick="closeModal();openApp('appmgr')">App mgr. (${state.packages.length})</button>
      <button class="btn-secondary" onclick="closeModal();openApp('snake')">Snake EX</button>
      <button class="btn-secondary" onclick="closeModal();openFilePicker()">+ Install JAR/SIS</button>
      <button class="btn-primary" onclick="closeModal();installSampleJar()">Try Test MIDlet</button>
      <button class="btn-secondary" onclick="tryLaunchSymbian()">Symbian S60v2</button>
      <button class="btn-secondary" onclick="toggleMenuView()">View: ${state.menuView === 'grid' ? 'Grid' : 'List'}</button>
      <button class="btn-secondary" onclick="toggleShell()">Shell: ${state.shell === 'pearl' ? 'Classic' : 'Graphite'}</button>
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn-secondary" style="flex:1" onclick="cycleTheme()">Theme: ${(S60_THEMES[state.theme]||S60_THEMES.classic).name}</button>
      <button class="btn-secondary" style="flex:1" onclick="toggleGridSetting()">LCD Grid: ${state.grid ? 'ON' : 'OFF'}</button>
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn-secondary" style="flex:1" onclick="exportBackup()">Backup JSON</button>
      <button class="btn-secondary" style="flex:1" onclick="closeModal();state.screen='boot';state.bootStart=performance.now();playBootChime()">Replay Boot</button>
    </div>
    <div class="hint-box"><strong>iPhone Install:</strong> Safari → <strong>Share</strong> → <strong>Add to Home Screen</strong>. Works offline with zero sideloading!</div>
  `);
}

async function toggleMenuView() {
  state.menuView = state.menuView === 'grid' ? 'list' : 'grid';
  await N6600Storage.setKV('menuView', state.menuView);
  openQuickSheet();
}
async function toggleShell() {
  state.shell = state.shell === 'pearl' ? 'graphite' : 'pearl';
  await N6600Storage.setKV('shell', state.shell);
  applyShellUI(); openQuickSheet();
}
async function toggleGridSetting() {
  state.grid = !state.grid;
  await N6600Storage.setKV('grid_v5', state.grid);
  applyShellUI(); openQuickSheet();
}
async function cycleTheme() {
  const keys = Object.keys(S60_THEMES);
  state.theme = keys[(keys.indexOf(state.theme) + 1) % keys.length];
  await N6600Storage.setKV('theme', state.theme);
  openQuickSheet();
}
async function exportBackup() {
  const data = await N6600Storage.exportSummary();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'nokia6600-backup.json'; a.click();
  setTopStatus('Backup saved');
}

function openAddContactModal() {
  openModal(`<h2>New Contact</h2>
    <input id="cName" class="modal-input" placeholder="Name" maxlength="24" />
    <input id="cNum" class="modal-input" type="tel" placeholder="Phone number" maxlength="20" />
    <div class="modal-actions"><button class="btn-secondary" onclick="closeModal()">Cancel</button><button class="btn-primary" onclick="saveNewContact()">Save</button></div>`);
}
async function saveNewContact() {
  const name = document.getElementById('cName').value.trim();
  const num = document.getElementById('cNum').value.trim();
  if (!name || !num) return;
  const item = { id: 'c_' + Date.now(), name, num };
  await N6600Storage.put('contacts', item);
  state.contacts.push(item); state.contacts.sort((a, b) => a.name.localeCompare(b.name));
  closeModal();
}

function openComposeSmsModal(prefillTo = '') {
  openModal(`<h2>New Message</h2>
    <input id="sTo" class="modal-input" placeholder="To (name or number)" value="${escHtml(prefillTo)}" />
    <textarea id="sBody" class="modal-textarea" placeholder="Write SMS..."></textarea>
    <div class="modal-actions"><button class="btn-secondary" onclick="closeModal()">Cancel</button><button class="btn-secondary" onclick="handoffNativeSMS()">iOS SMS</button><button class="btn-primary" onclick="saveNewSMS()">Send/Save</button></div>`);
}
async function saveNewSMS() {
  const to = document.getElementById('sTo').value.trim() || 'Draft';
  const body = document.getElementById('sBody').value.trim();
  if (!body) return;
  const item = { id: 'm_' + Date.now(), from: 'To: ' + to, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), dir: 'out', body };
  await N6600Storage.put('messages', item);
  state.messages.unshift(item); state.msgIdx = 0; closeModal();
}
function handoffNativeSMS() {
  window.location.href = `sms:${encodeURIComponent(document.getElementById('sTo').value.trim())}?&body=${encodeURIComponent(document.getElementById('sBody').value.trim())}`;
}

function openAddNoteModal() {
  openModal(`<h2>New Note</h2>
    <input id="nTitle" class="modal-input" placeholder="Title" maxlength="20" />
    <textarea id="nBody" class="modal-textarea" placeholder="Write note..."></textarea>
    <div class="modal-actions"><button class="btn-secondary" onclick="closeModal()">Cancel</button><button class="btn-primary" onclick="saveNewNote()">Save</button></div>`);
}
async function saveNewNote() {
  const title = document.getElementById('nTitle').value.trim() || 'Note';
  const body = document.getElementById('nBody').value.trim();
  if (!body) return;
  const item = { id: 'n_' + Date.now(), title, time: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }), body };
  await N6600Storage.put('notes', item);
  state.notes.unshift(item); state.noteIdx = 0; closeModal();
}

function openPackageInfoModal(pkg) {
  const isJava = pkg.type === 'J2ME' && pkg.name.toLowerCase().endsWith('.jar');
  const isEka1 = pkg.type === 'SIS' && String(pkg.compat).includes('EKA1');
  const isSymbian = isEka1 || ['SISX', 'ROM'].includes(pkg.type);
  const note = isJava ? 'Choose Play to use the phone keypad or Fullscreen for a larger view.'
    : isEka1 ? 'Install on a compatible Symbian device in EKA2L1. Set up your own Nokia 6600 ROM first.'
    : pkg.type === 'SISX' ? 'Requires a newer Symbian device and matching firmware. Incompatible with the Nokia 6600.'
    : pkg.type === 'ROM' ? 'Open device setup to use this firmware file.'
    : pkg.type === 'J2ME' ? 'A JAD is a descriptor. Import the matching JAR to play.'
    : 'Stored locally. This file cannot be launched directly.';
  const actions = isJava
    ? `<button class="btn-secondary" onclick="openJarFullById('${escHtml(pkg.id)}')">Fullscreen</button>
       <button class="btn-primary" onclick="launchJarById('${escHtml(pkg.id)}')">▶ Play</button>`
    : isSymbian
      ? `<button class="btn-primary" onclick="openSymbianPackage('${escHtml(pkg.id)}')">Open in EKA2L1</button>`
      : `<button class="btn-primary" onclick="closeModal()">OK</button>`;
  openModal(`
    <h2>${escHtml(pkg.title || pkg.name)}</h2>
    <div class="hint-box">
      <strong>File:</strong> ${escHtml(pkg.name)}<br/>
      <strong>Type:</strong> ${escHtml(pkg.type)} · <strong>Size:</strong> ${formatBytes(pkg.size)}<br/>
      <strong>Compatibility:</strong> ${escHtml(pkg.compat || '—')}<br/>
      <strong>Info:</strong> ${escHtml(pkg.vendor || '—')} · ${escHtml(pkg.version || '—')}<br/>
      ${pkg.uid ? `<strong>Package UID:</strong> <code>${escHtml(pkg.uid)}</code><br/>` : ''}
      <br/>${note}
    </div>
    <div class="modal-actions">
      <button class="btn-danger" onclick="deletePackageById('${escHtml(pkg.id)}')">Remove</button>
      ${actions}
    </div>
  `);
}

async function launchJarById(id) {
  const pkg = state.packages.find((p) => p.id === id);
  if (!pkg || typeof N6600Runtimes === 'undefined') return;
  closeModal();
  setTopStatus(`Loading ${(pkg.title || pkg.name).slice(0, 14)}...`);
  await N6600Runtimes.launchJar(pkg);
  setTopStatus(`JAVA: ${(pkg.title || pkg.name).slice(0, 14)}`);
}

function openJarFullById(id) {
  const pkg = state.packages.find((p) => p.id === id);
  if (!pkg || typeof N6600Runtimes === 'undefined') return;
  closeModal();
  N6600Runtimes.openJarFullscreen(pkg);
}

function symbianHasDevice() {
  try { return localStorage.getItem('eka2l1_has_device') === '1'; } catch { return false; }
}

function openSymbianPackage(id) {
  if (!self.crossOriginIsolated) {
    tryLaunchSymbian();
    return;
  }
  const hash = '#' + encodeURIComponent(id);
  const ready = symbianHasDevice();
  const body = ready
    ? 'Tap <strong>In-Screen</strong> to install &amp; run inside the Nokia 6600 display with the phone keypad &amp; joystick, or <strong>Fullscreen</strong> for more space.'
    : '<strong>One-time setup:</strong> no Nokia 6600 ROM is installed in this browser yet. Tap <strong>Setup ROM (Fullscreen)</strong> to pick your local <code>.rom</code> once — it saves offline in IndexedDB. After that, use <strong>In-Screen</strong>.';
  openModal(`
    <h2>Open in EKA2L1</h2>
    <div class="hint-box">${body}</div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="${ready ? 'btn-secondary' : 'btn-primary'}" onclick="closeModal();window.open('./symbian/index.html${hash}','_blank','noopener')">${ready ? 'Fullscreen' : 'Setup ROM (Fullscreen)'}</button>
      <button class="${ready ? 'btn-primary' : 'btn-secondary'}" onclick="launchSymbianInScreen('${escHtml(id)}')">In-Screen</button>
    </div>
  `);
}

async function tryLaunchSymbian() {
  if (typeof N6600Runtimes === 'undefined') return;
  const ok = await N6600Runtimes.checkSymbianAvailable();
  if (!ok) {
    openModal(`
      <h2>EKA2L1 WASM Unavailable</h2>
      <div class="hint-box">Could not reach <code>./symbian/index.html</code>. Make sure you're online or cached offline.</div>
      <div class="modal-actions"><button class="btn-primary" onclick="closeModal()">Got it</button></div>
    `);
    return;
  }
  if (!self.crossOriginIsolated) {
    openModal(`
      <h2>Symbian S60v2 (EKA2L1 WASM)</h2>
      <div class="hint-box">
        The built <strong>EKA2L1-WEB</strong> Symbian core is ready! It needs <code>SharedArrayBuffer</code> (COOP/COEP headers injected by our Service Worker).<br/><br/>
        Tap <strong>Reload Once</strong> to activate isolation, then open <strong>Symbian S60v2</strong> again.
      </div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn-primary" onclick="location.reload()">Reload Once</button>
      </div>
    `);
    return;
  }
  const ready = symbianHasDevice();
  openModal(`
    <h2>Symbian S60v2 (EKA2L1 WASM)</h2>
    <div class="hint-box">
      <strong>Cross-Origin Isolated ✓</strong> — <code>SharedArrayBuffer</code> is active!<br/><br/>
      ${ready
        ? 'Your Symbian device is ready. Tap <strong>In-Screen</strong> to run apps inside the Nokia 6600 display with keypad &amp; joystick.'
        : 'Bring your own legally dumped Nokia 6600 (<code>NHL-10</code>) <code>.rom</code> once — use <strong>Setup ROM (Fullscreen)</strong> for a roomier picker, then run apps <strong>In-Screen</strong>.'}
    </div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="${ready ? 'btn-secondary' : 'btn-primary'}" onclick="closeModal();window.open('./symbian/index.html','_blank','noopener')">${ready ? 'Fullscreen' : 'Setup ROM (Fullscreen)'}</button>
      <button class="${ready ? 'btn-primary' : 'btn-secondary'}" onclick="launchSymbianInScreen()">In-Screen</button>
    </div>
  `);
}

async function launchSymbianInScreen(pkgId) {
  closeModal();
  const ok = await N6600Runtimes.launchSymbian(pkgId);
  if (ok) setTopStatus('Symbian EKA2L1');
}

function stopRuntime() {
  if (typeof N6600Runtimes !== 'undefined') N6600Runtimes.stop();
  setTopStatus(`${state.profile} · ${state.packages.length} imported`);
}

async function deletePackageById(id) {
  const pkg = state.packages.find((p) => p.id === id);
  if (pkg && typeof N6600Runtimes !== 'undefined') await N6600Runtimes.removeJarFromRunner(pkg.name);
  await N6600Storage.remove('packages', id);
  state.packages = state.packages.filter((p) => p.id !== id);
  state.appMgrIdx = Math.max(0, Math.min(state.appMgrIdx, state.packages.length - 1));
  state.fileIdx = state.appMgrIdx;
  closeModal();
}

function openPhotoModal(photo) {
  openModal(`
    <h2>Photo (${escHtml(photo.source)})</h2>
    <img src="${photo.dataUrl}" alt="Photo" style="width:100%;border-radius:10px" />
    <div class="hint-box">${escHtml(photo.time)} · Zoom ${photo.zoom.toFixed(1)}×</div>
    <div class="modal-actions">
      <button class="btn-danger" onclick="deletePhotoById('${escHtml(photo.id)}')">Delete</button>
      <a class="btn-secondary" style="text-decoration:none" href="${photo.dataUrl}" download="nokia6600_${photo.id}.jpg">Save</a>
      <button class="btn-primary" onclick="closeModal()">Close</button>
    </div>
  `);
}
async function deletePhotoById(id) {
  await N6600Storage.remove('gallery', id);
  state.gallery = state.gallery.filter((p) => p.id !== id);
  state.galleryIdx = Math.max(0, Math.min(state.galleryIdx, state.gallery.length - 1));
  closeModal();
}

// ---------- Key Handler ----------
async function handleKey(key) {
  if (document.getElementById('modalBackdrop').classList.contains('open')) return;
  playClick();

  if (state.screen === 'boot') { playBootChime(); openApp('home'); return; }
  if (key === 'END') { openApp('home'); return; }
  if (key === 'MENU') { openApp('menu'); return; }
  if (key === 'CAM') { openApp('camera'); return; }

  const digitMap = { '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9', STAR:'*', HASH:'#' };

  // HOME
  if (state.screen === 'home') {
    if (key === 'SOFT1' || key === 'OK') openApp('menu');
    else if (key === 'SOFT2') openApp('contacts');
    else if (key === 'UP') openApp('camera');
    else if (key === 'DOWN') openApp('contacts');
    else if (key === 'RIGHT') openApp('calendar');
    else if (key === 'LEFT') openApp('messages');
    else if (key === 'CALL') openApp('log');
    else if (digitMap[key]) { state.dialText = digitMap[key]; state.callStatus = ''; state.screen = 'dialer'; }
    return;
  }

  // DIALER
  if (state.screen === 'dialer') {
    if (digitMap[key] && state.dialText.length < 16) state.dialText += digitMap[key];
    else if (key === 'CLEAR') state.dialText = state.dialText.slice(0, -1);
    else if (key === 'CALL' || key === 'OK') {
      if (state.dialText) {
        state.logs.unshift({ dir: 'out', name: state.dialText, num: state.dialText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
        state.logs = state.logs.slice(0, 20);
        await N6600Storage.setKV('callLogs', state.logs);
        state.callStatus = 'Opening iOS Dialer...';
        window.location.href = `tel:${encodeURIComponent(state.dialText)}`;
      }
    } else if (key === 'SOFT2') openApp('home');
    return;
  }

  // MAIN MENU
  if (state.screen === 'menu') {
    const n = MAIN_MENU.length;
    if (state.menuView === 'list') {
      if (key === 'UP') state.menuIndex = (state.menuIndex + n - 1) % n;
      else if (key === 'DOWN') state.menuIndex = (state.menuIndex + 1) % n;
    } else {
      if (key === 'LEFT') state.menuIndex = (state.menuIndex + n - 1) % n;
      else if (key === 'RIGHT') state.menuIndex = (state.menuIndex + 1) % n;
      else if (key === 'UP') state.menuIndex = (state.menuIndex + n - 3) % n;
      else if (key === 'DOWN') state.menuIndex = (state.menuIndex + 3) % n;
    }
    if (key === 'OK') openApp(MAIN_MENU[state.menuIndex].id);
    else if (key === 'SOFT1') openQuickSheet();
    else if (key === 'SOFT2' || key === 'CLEAR') openApp('home');
    else if (key >= '1' && key <= '9') { state.menuIndex = Number(key) - 1; openApp(MAIN_MENU[state.menuIndex].id); }
    return;
  }

  // FOLDER (Tools / Extras / Connect.)
  if (state.screen === 'folder') {
    const items = FOLDERS[state.folderId].items;
    const n = items.length;
    if (key === 'LEFT') state.folderIdx = (state.folderIdx + n - 1) % n;
    else if (key === 'RIGHT') state.folderIdx = (state.folderIdx + 1) % n;
    else if (key === 'UP') state.folderIdx = (state.folderIdx + n - 3) % n;
    else if (key === 'DOWN') state.folderIdx = (state.folderIdx + 3) % n;
    else if (key === 'OK' || key === 'SOFT1') openApp(items[state.folderIdx].id);
    else if (key === 'SOFT2' || key === 'CLEAR') openApp('menu');
    return;
  }

  // CONTACTS
  if (state.screen === 'contacts') {
    if (key === 'EDIT' || key === 'SOFT1') { openAddContactModal(); return; }
    if (state.contacts.length) {
      if (key === 'UP') state.contactIdx = (state.contactIdx + state.contacts.length - 1) % state.contacts.length;
      else if (key === 'DOWN') state.contactIdx = (state.contactIdx + 1) % state.contacts.length;
      else if (key === 'CALL' || key === 'OK') {
        const c = state.contacts[state.contactIdx];
        state.dialText = c.num; state.callStatus = `Calling ${c.name}`; state.screen = 'dialer';
      } else if (key === 'CLEAR') {
        const c = state.contacts[state.contactIdx];
        await N6600Storage.remove('contacts', c.id);
        state.contacts.splice(state.contactIdx, 1); state.contactIdx = Math.max(0, state.contactIdx - 1);
      }
    }
    if (key === 'SOFT2') openApp('menu');
    return;
  }

  // LOG
  if (state.screen === 'log') {
    if (state.logs.length) {
      if (key === 'UP') state.logIdx = (state.logIdx + state.logs.length - 1) % state.logs.length;
      else if (key === 'DOWN') state.logIdx = (state.logIdx + 1) % state.logs.length;
      else if (key === 'CALL' || key === 'OK' || key === 'SOFT1') {
        state.dialText = state.logs[state.logIdx].num; state.screen = 'dialer';
      }
    }
    if (key === 'SOFT2' || key === 'CLEAR') openApp('menu');
    return;
  }

  // MESSAGES
  if (state.screen === 'messages') {
    if (!state.msgOpen) {
      if (key === 'EDIT') { openComposeSmsModal(); return; }
      if (state.messages.length) {
        if (key === 'UP') state.msgIdx = (state.msgIdx + state.messages.length - 1) % state.messages.length;
        else if (key === 'DOWN') state.msgIdx = (state.msgIdx + 1) % state.messages.length;
        else if (key === 'OK' || key === 'SOFT1') state.msgOpen = true;
        else if (key === 'CLEAR') {
          await N6600Storage.remove('messages', state.messages[state.msgIdx].id);
          state.messages.splice(state.msgIdx, 1); state.msgIdx = Math.max(0, state.msgIdx - 1);
        }
      } else if (key === 'SOFT1') openComposeSmsModal();
      if (key === 'SOFT2') openApp('menu');
    } else {
      if (key === 'SOFT1' || key === 'EDIT') openComposeSmsModal(state.messages[state.msgIdx]?.from.replace(/^To:\s*/, '') || '');
      else if (key === 'SOFT2' || key === 'CLEAR' || key === 'OK') state.msgOpen = false;
    }
    return;
  }

  // NOTES
  if (state.screen === 'notes') {
    if (!state.noteOpen) {
      if (key === 'EDIT') { openAddNoteModal(); return; }
      if (state.notes.length) {
        if (key === 'UP') state.noteIdx = (state.noteIdx + state.notes.length - 1) % state.notes.length;
        else if (key === 'DOWN') state.noteIdx = (state.noteIdx + 1) % state.notes.length;
        else if (key === 'OK' || key === 'SOFT1') state.noteOpen = true;
        else if (key === 'CLEAR') {
          await N6600Storage.remove('notes', state.notes[state.noteIdx].id);
          state.notes.splice(state.noteIdx, 1); state.noteIdx = Math.max(0, state.noteIdx - 1);
        }
      } else if (key === 'SOFT1') openAddNoteModal();
      if (key === 'SOFT2') openApp('folder_extras');
    } else {
      if (key === 'SOFT2' || key === 'CLEAR' || key === 'OK') state.noteOpen = false;
      else if (key === 'SOFT1') openAddNoteModal();
    }
    return;
  }

  // CALENDAR
  if (state.screen === 'calendar') {
    if (key === 'LEFT') state.calOffset -= 1;
    else if (key === 'RIGHT') state.calOffset += 1;
    else if (key === 'SOFT1' || key === 'OK') state.calOffset = 0;
    else if (key === 'SOFT2' || key === 'CLEAR') openApp('menu');
    return;
  }

  // CAMERA
  if (state.screen === 'camera') {
    if (key === 'UP' || key === '2') state.camZoom = Math.min(3, +(state.camZoom + 0.5).toFixed(1));
    else if (key === 'DOWN' || key === '8') state.camZoom = Math.max(1, +(state.camZoom - 0.5).toFixed(1));
    else if (key === 'LEFT') { state.camFacing = state.camFacing === 'environment' ? 'user' : 'environment'; startCamera(); }
    else if (key === 'RIGHT') openApp('gallery');
    else if (key === 'OK' || key === 'SOFT1' || key === '5' || key === 'CAM') capturePhoto();
    else if (key === 'SOFT2' || key === 'CLEAR') openApp('menu');
    return;
  }

  // GALLERY
  if (state.screen === 'gallery') {
    if (state.gallery.length) {
      if (key === 'LEFT' || key === 'UP') state.galleryIdx = (state.galleryIdx + state.gallery.length - 1) % state.gallery.length;
      else if (key === 'RIGHT' || key === 'DOWN') state.galleryIdx = (state.galleryIdx + 1) % state.gallery.length;
      else if (key === 'OK') openPhotoModal(state.gallery[state.galleryIdx]);
      else if (key === 'CLEAR') deletePhotoById(state.gallery[state.galleryIdx].id);
    }
    if (key === 'SOFT1') openApp('camera');
    else if (key === 'SOFT2') openApp('menu');
    return;
  }

  // RECORDER / REALONE
  if (state.screen === 'recorder' || state.screen === 'realone') {
    if (key === 'SOFT1' && state.screen === 'recorder') toggleRecording();
    else if (key === 'OK') { if (state.isRecording) toggleRecording(); else playSelectedRecording(); }
    else if (state.recordings.length && !state.isRecording) {
      if (key === 'UP') state.recIdx = (state.recIdx + state.recordings.length - 1) % state.recordings.length;
      else if (key === 'DOWN') state.recIdx = (state.recIdx + 1) % state.recordings.length;
      else if (key === 'CLEAR') {
        await N6600Storage.remove('recordings', state.recordings[state.recIdx].id);
        state.recordings.splice(state.recIdx, 1); state.recIdx = Math.max(0, state.recIdx - 1);
      }
    }
    if (key === 'SOFT2') openApp(state.screen === 'recorder' ? 'folder_extras' : 'menu');
    return;
  }

  // APP MGR / FILE MGR
  if (state.screen === 'appmgr' || state.screen === 'files') {
    if (key === 'SOFT1' || key === 'EDIT') { openFilePicker(); return; }
    if (state.packages.length) {
      const idxKey = state.screen === 'appmgr' ? 'appMgrIdx' : 'fileIdx';
      if (key === 'UP') state[idxKey] = (state[idxKey] + state.packages.length - 1) % state.packages.length;
      else if (key === 'DOWN') state[idxKey] = (state[idxKey] + 1) % state.packages.length;
      else if (key === 'OK') openPackageInfoModal(state.packages[state[idxKey]]);
      else if (key === 'CLEAR') deletePackageById(state.packages[state[idxKey]].id);
    }
    if (key === 'SOFT2') openApp(state.screen === 'files' ? 'folder_tools' : 'menu');
    return;
  }

  // GAMES (Snake EX + installed Java .JAR games!)
  if (state.screen === 'games') {
    const javaGames = state.packages.filter((p) => p.type === 'J2ME');
    const total = 1 + javaGames.length;
    if (key === 'UP') state.gameIdx = (state.gameIdx + total - 1) % total;
    else if (key === 'DOWN') state.gameIdx = (state.gameIdx + 1) % total;
    else if (key === 'OK' || key === 'SOFT1') {
      if (state.gameIdx === 0) openApp('snake');
      else openPackageInfoModal(javaGames[state.gameIdx - 1]);
    } else if (key === 'EDIT') openFilePicker();
    else if (key === 'SOFT2' || key === 'CLEAR') openApp('folder_extras');
    return;
  }

  // SNAKE EX
  if (state.screen === 'snake') {
    const sn = state.snake;
    if (key === 'SOFT2' || key === 'CLEAR') { openApp('games'); return; }
    if (!sn.alive) { if (key === 'OK' || key === 'SOFT1' || key === '5') initSnake(); return; }
    if (key === 'SOFT1') { sn.paused = !sn.paused; return; }
    const want = (dx, dy) => { if (sn.dir.x !== -dx && sn.dir.y !== -dy) sn.nextDir = { x: dx, y: dy }; };
    if (key === 'UP' || key === '2') want(0, -1);
    else if (key === 'DOWN' || key === '8') want(0, 1);
    else if (key === 'LEFT' || key === '4') want(-1, 0);
    else if (key === 'RIGHT' || key === '6') want(1, 0);
    return;
  }

  // CALCULATOR
  if (state.screen === 'calc') {
    if (key === 'SOFT2') { openApp('folder_extras'); return; }
    if (key === 'CLEAR') { state.calcExpr = '0'; state.calcAcc = null; state.calcOp = null; return; }
    if (key >= '0' && key <= '9') {
      if (state.calcExpr === '0' || state.calcReset) { state.calcExpr = key; state.calcReset = false; }
      else if (state.calcExpr.length < 10) state.calcExpr += key;
    } else if (key === 'STAR') { if (!state.calcExpr.includes('.')) state.calcExpr += '.'; }
    else if (['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(key)) {
      state.calcAcc = parseFloat(state.calcExpr);
      state.calcOp = { UP: '+', DOWN: '-', LEFT: '×', RIGHT: '÷' }[key];
      state.calcReset = true;
    } else if (key === 'OK' || key === 'SOFT1' || key === 'HASH') {
      if (state.calcOp && state.calcAcc !== null) {
        const b = parseFloat(state.calcExpr);
        let res = b;
        if (state.calcOp === '+') res = state.calcAcc + b;
        else if (state.calcOp === '-') res = state.calcAcc - b;
        else if (state.calcOp === '×') res = state.calcAcc * b;
        else if (state.calcOp === '÷') res = b === 0 ? 0 : state.calcAcc / b;
        state.calcExpr = String(Number(res.toFixed(6))).slice(0, 10);
        state.calcOp = null; state.calcAcc = null; state.calcReset = true;
      }
    }
    return;
  }

  // CONVERTER
  if (state.screen === 'converter') {
    if (key === 'LEFT' || key === 'RIGHT' || key === 'OK') state.convMode = (state.convMode + 1) % 3;
    else if (key >= '0' && key <= '9' && state.convVal.length < 7) state.convVal = state.convVal === '0' ? key : state.convVal + key;
    else if (key === 'CLEAR') state.convVal = state.convVal.slice(0, -1) || '0';
    else if (key === 'SOFT2') openApp('folder_extras');
    return;
  }

  // CLOCK
  if (state.screen === 'clock') {
    if (key === 'OK' || key === 'SOFT1') { state.alarmOn = !state.alarmOn; await N6600Storage.setKV('alarmOn', state.alarmOn); }
    else if (key === 'SOFT2' || key === 'CLEAR') openApp('folder_extras');
    return;
  }

  // SETTINGS / THEMES / PROFILES
  if (state.screen === 'settings' || state.screen === 'themes' || state.screen === 'profiles') {
    if (state.screen === 'profiles') {
      const profs = ['General', 'Silent', 'Vibrate'];
      if (key === 'OK' || key === 'SOFT1' || key === 'LEFT' || key === 'RIGHT') {
        state.profile = profs[(profs.indexOf(state.profile) + 1) % profs.length];
        await N6600Storage.setKV('profile', state.profile);
      } else if (key === 'SOFT2' || key === 'CLEAR') openApp('folder_tools');
      return;
    }
    if (state.screen === 'themes') {
      const keys = Object.keys(S60_THEMES);
      if (key === 'OK' || key === 'SOFT1' || key === 'LEFT' || key === 'RIGHT') {
        state.theme = keys[(keys.indexOf(state.theme) + 1) % keys.length];
        await N6600Storage.setKV('theme', state.theme);
      } else if (key === 'SOFT2' || key === 'CLEAR') openApp('folder_tools');
      return;
    }
    if (key === 'UP') state.settingsIdx = (state.settingsIdx + 5) % 6;
    else if (key === 'DOWN') state.settingsIdx = (state.settingsIdx + 1) % 6;
    else if (key === 'OK' || key === 'SOFT1' || key === 'LEFT' || key === 'RIGHT') {
      if (state.settingsIdx === 0) { state.shell = state.shell === 'pearl' ? 'graphite' : 'pearl'; await N6600Storage.setKV('shell', state.shell); applyShellUI(); }
      else if (state.settingsIdx === 1) { const k = Object.keys(S60_THEMES); state.theme = k[(k.indexOf(state.theme) + 1) % k.length]; await N6600Storage.setKV('theme', state.theme); }
      else if (state.settingsIdx === 2) { const p = ['General', 'Silent', 'Vibrate']; state.profile = p[(p.indexOf(state.profile) + 1) % p.length]; await N6600Storage.setKV('profile', state.profile); }
      else if (state.settingsIdx === 3) { state.menuView = state.menuView === 'grid' ? 'list' : 'grid'; await N6600Storage.setKV('menuView', state.menuView); }
      else if (state.settingsIdx === 4) { state.grid = !state.grid; await N6600Storage.setKV('grid_v5', state.grid); applyShellUI(); }
      else if (state.settingsIdx === 5) { state.sound = !state.sound; await N6600Storage.setKV('sound', state.sound); }
    } else if (key === 'SOFT2' || key === 'CLEAR') openApp('folder_tools');
    return;
  }

  // Informational classic screens (Mem card, Wallet, BT, IR, Conn mgr, Sync, Services, Voice)
  if (key === 'SOFT2' || key === 'CLEAR' || key === 'OK') {
    if (['memcard', 'wallet'].includes(state.screen)) openApp('folder_extras');
    else if (['bt', 'ir', 'connmgr', 'sync'].includes(state.screen)) openApp('folder_conn');
    else if (state.screen === 'voice') openApp('folder_tools');
    else openApp('menu');
  }
}

// ---------- Event Binding ----------
function runtimeActive() {
  return typeof N6600Runtimes !== 'undefined' && N6600Runtimes.isActive();
}

document.querySelectorAll('[data-key]').forEach((btn) => {
  const key = btn.dataset.key;
  let active = false;
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    active = true;
    btn.classList.add('pressed');
    if (runtimeActive()) {
      playClick();
      N6600Runtimes.sendKey(key, true);
    } else {
      handleKey(key);
    }
  });
  const rel = () => {
    if (!active) return;
    active = false;
    btn.classList.remove('pressed');
    if (runtimeActive()) N6600Runtimes.sendKey(key, false);
  };
  btn.addEventListener('pointerup', rel);
  btn.addEventListener('pointerleave', rel);
  btn.addEventListener('pointercancel', rel);
});

const joy = document.getElementById('joystick');
const joyCap = document.getElementById('joyCap');
let joyActive = false, joyLastDir = null, joyMoved = false;
function joyFromEvent(e) {
  const r = joy.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const dist = Math.hypot(dx, dy), clamp = dist > 12 ? 12 / dist : 1;
  joyCap.style.transform = `translate(${dx * clamp}px, ${dy * clamp}px)`;
  if (dist > 9) {
    joyMoved = true;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'RIGHT' : 'LEFT') : (dy > 0 ? 'DOWN' : 'UP');
    if (dir !== joyLastDir) {
      if (runtimeActive() && joyLastDir) N6600Runtimes.sendKey(joyLastDir, false);
      joyLastDir = dir;
      if (runtimeActive()) { playClick(); N6600Runtimes.sendKey(dir, true); }
      else handleKey(dir);
    }
  }
}
joy.addEventListener('pointerdown', (e) => { e.preventDefault(); joy.setPointerCapture(e.pointerId); joyActive = true; joyLastDir = null; joyMoved = false; joyFromEvent(e); });
joy.addEventListener('pointermove', (e) => { if (joyActive) joyFromEvent(e); });
const joyRelease = () => {
  if (!joyActive) return;
  joyActive = false;
  joyCap.style.transform = 'translate(0,0)';
  if (runtimeActive()) {
    if (joyLastDir) N6600Runtimes.sendKey(joyLastDir, false);
    else if (!joyMoved) {
      playClick();
      N6600Runtimes.sendKey('OK', true);
      setTimeout(() => N6600Runtimes.sendKey('OK', false), 80);
    }
  } else if (!joyMoved) {
    handleKey('OK');
  }
  joyLastDir = null;
};
joy.addEventListener('pointerup', joyRelease); joy.addEventListener('pointercancel', joyRelease);

const KB_MAP = { ArrowUp:'UP', ArrowDown:'DOWN', ArrowLeft:'LEFT', ArrowRight:'RIGHT', Enter:'OK', ' ':'OK', Escape:'END', Backspace:'CLEAR', m:'MENU', M:'MENU', '[':'SOFT1', ']':'SOFT2', '*':'STAR', '#':'HASH' };
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  const k = KB_MAP[e.key] || (/^[0-9]$/.test(e.key) ? e.key : null);
  if (!k) return;
  e.preventDefault();
  if (runtimeActive()) N6600Runtimes.sendKey(k, true, e.repeat);
  else handleKey(k);
});
window.addEventListener('keyup', (e) => {
  if (!runtimeActive()) return;
  const k = KB_MAP[e.key] || (/^[0-9]$/.test(e.key) ? e.key : null);
  if (k) N6600Runtimes.sendKey(k, false);
});

let padPrev = {};
function pollGamepad() {
  const gp = navigator.getGamepads ? navigator.getGamepads()[0] : null;
  if (!gp) return;
  [[12,'UP'],[13,'DOWN'],[14,'LEFT'],[15,'RIGHT'],[0,'OK'],[1,'SOFT2'],[2,'SOFT1'],[3,'MENU']].forEach(([i, k]) => {
    const p = Boolean(gp.buttons[i]?.pressed);
    if (p && !padPrev[i]) {
      if (runtimeActive()) N6600Runtimes.sendKey(k, true);
      else handleKey(k);
    } else if (!p && padPrev[i] && runtimeActive()) {
      N6600Runtimes.sendKey(k, false);
    }
    padPrev[i] = p;
  });
}

// ---------- Authentic S60v2 HiDPI Drawing ----------
function drawBg(th) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, th.bgTop); g.addColorStop(1, th.bgBot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Subtle signature Nokia S60v2 bottom wave
  ctx.fillStyle = th.wave;
  ctx.beginPath();
  ctx.moveTo(0, 142);
  ctx.quadraticCurveTo(88, 124, 176, 152);
  ctx.lineTo(176, H); ctx.lineTo(0, H); ctx.closePath();
  ctx.fill();
}

function drawStatusBar(th, title, isStandby = false) {
  const hg = ctx.createLinearGradient(0, 0, 0, 26);
  hg.addColorStop(0, th.headerTop); hg.addColorStop(1, th.headerBot);
  ctx.fillStyle = hg; ctx.fillRect(0, 0, W, 26);
  ctx.strokeStyle = th.headerLine; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(W, 26); ctx.stroke();

  // Left vertical Nokia S60v2 antenna + signal bars
  ctx.fillStyle = th.sig;
  ctx.fillRect(4, 4, 1.5, 17);
  ctx.beginPath(); ctx.moveTo(2, 4); ctx.lineTo(7.5, 4); ctx.lineTo(4.75, 8); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const bw = 2 + i * 1.1;
    ctx.fillRect(7, 20 - i * 2.8, bw, 1.7);
  }

  // Right vertical Nokia S60v2 battery bars
  ctx.fillStyle = th.sig;
  ctx.fillRect(W - 6, 4, 1.5, 17);
  ctx.fillRect(W - 10, 4, 4, 1.6);
  for (let i = 0; i < 6; i++) {
    const bw = 2 + i * 1.1;
    ctx.fillRect(W - 7 - bw, 20 - i * 2.8, bw, 1.7);
  }

  ctx.textBaseline = 'middle';
  if (isStandby) {
    // Classic 6600 standby: Profile + live clock top right inside white pane
    ctx.fillStyle = th.ink;
    ctx.font = 'bold 10.5px -apple-system, Helvetica Neue, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, W / 2, 13);
  } else {
    ctx.fillStyle = th.headerText;
    ctx.font = 'bold 11px -apple-system, Helvetica Neue, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, W / 2, 13);
  }
}

function drawSoftBar(th, left, right) {
  const sg = ctx.createLinearGradient(0, H - 19, 0, H);
  sg.addColorStop(0, th.softTop); sg.addColorStop(1, th.softBot);
  ctx.fillStyle = sg; ctx.fillRect(0, H - 19, W, 19);
  ctx.strokeStyle = th.softLine; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(0, H - 19); ctx.lineTo(W, H - 19); ctx.stroke();

  ctx.fillStyle = th.softText;
  ctx.font = 'bold 9.5px -apple-system, Helvetica Neue, Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.fillText(left, 6, H - 9);
  ctx.textAlign = 'right'; ctx.fillText(right, W - 6, H - 9);
}

// Authentic crisp vector S60v2 icons
function drawS60Icon(type, cx, cy, color) {
  ctx.save();
  ctx.translate(cx, cy);

  if (type === 'folder') {
    // Iconic Nokia 6600 steel-blue glossy folder!
    const fg = ctx.createLinearGradient(-13, -10, 13, 12);
    fg.addColorStop(0, '#6aa9eb'); fg.addColorStop(0.55, '#3b7bc4'); fg.addColorStop(1, '#23518a');
    ctx.fillStyle = fg;
    ctx.strokeStyle = '#183a66'; ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-13, -8); ctx.lineTo(-4, -8); ctx.lineTo(-1, -5);
    ctx.lineTo(13, -5); ctx.lineTo(13, 10); ctx.lineTo(-13, 10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fillRect(-11, -3, 22, 4);
    ctx.restore();
    return;
  }

  // Glossy S60v2 rounded badge
  const bg = ctx.createLinearGradient(-12, -12, 12, 12);
  bg.addColorStop(0, color);
  bg.addColorStop(1, '#1d2b44');
  ctx.fillStyle = bg;
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.roundRect(-12.5, -12.5, 25, 25, 5.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  ctx.beginPath(); ctx.roundRect(-11, -11, 22, 8, 3); ctx.fill();

  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4;
  if (type === 'contacts') {
    ctx.beginPath(); ctx.arc(0, -3.5, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 7.5, 6.2, Math.PI, 0); ctx.fill();
  } else if (type === 'log') {
    ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.moveTo(-6, 0.5); ctx.lineTo(6, 0.5); ctx.moveTo(-6, 5); ctx.lineTo(3, 5); ctx.stroke();
  } else if (type === 'mail') {
    ctx.strokeRect(-7.5, -4.5, 15, 9.5);
    ctx.beginPath(); ctx.moveTo(-7.5, -4.5); ctx.lineTo(0, 1); ctx.lineTo(7.5, -4.5); ctx.stroke();
  } else if (type === 'cam') {
    ctx.fillRect(-7.5, -3.5, 15, 9);
    ctx.fillRect(-3.5, -6, 7, 2.5);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 1, 3, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'cal') {
    ctx.fillRect(-6.5, -5.5, 13, 12);
    ctx.fillStyle = color; ctx.fillRect(-5, -1.5, 10, 6.5);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 6.5px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(new Date().getDate()), 0, 2);
  } else if (type === 'gallery') {
    ctx.strokeRect(-7.5, -5.5, 15, 11);
    ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(-1, -1.5); ctx.lineTo(3, 2); ctx.lineTo(5.5, -1); ctx.lineTo(5.5, 4); ctx.closePath(); ctx.fill();
  } else if (type === 'globe') {
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 3.2, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
  } else if (type === 'play') {
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(6.5, 0); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill();
  } else if (type === 'appmgr') {
    ctx.fillRect(-6.5, -6.5, 5.5, 5.5); ctx.fillRect(1, -6.5, 5.5, 5.5);
    ctx.fillRect(-6.5, 1, 5.5, 5.5); ctx.strokeRect(1, 1, 5.5, 5.5);
  } else if (type === 'gear') {
    ctx.beginPath(); ctx.arc(0, 0, 4.8, 0, Math.PI * 2); ctx.stroke();
    for (let a = 0; a < 8; a++) { ctx.save(); ctx.rotate(a * Math.PI / 4); ctx.fillRect(-1.3, -8, 2.6, 2.6); ctx.restore(); }
  } else if (type === 'files' || type === 'mmc') {
    ctx.fillRect(-6, -6.5, 9, 13); ctx.fillRect(3, -3.5, 3, 10);
  } else if (type === 'profile') {
    ctx.beginPath(); ctx.arc(0, -1, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillRect(-1.5, 4, 3, 4);
  } else if (type === 'theme') {
    ctx.beginPath(); ctx.arc(-2, -1, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(3.5, 3.5, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'mic') {
    ctx.beginPath(); ctx.roundRect(-3, -7.5, 6, 10, 3); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, Math.PI); ctx.stroke();
    ctx.fillRect(-0.8, 6.5, 1.6, 2.5);
  } else if (type === 'calc') {
    ctx.strokeRect(-5.5, -7.5, 11, 15);
    ctx.fillRect(-4, -5.5, 8, 3.5);
    ctx.fillRect(-3.5, 0, 2.5, 2); ctx.fillRect(1, 0, 2.5, 2);
    ctx.fillRect(-3.5, 3.5, 2.5, 2); ctx.fillRect(1, 3.5, 2.5, 2);
  } else if (type === 'conv') {
    ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(5, -3); ctx.lineTo(2, -6); ctx.moveTo(6, 3); ctx.lineTo(-5, 3); ctx.lineTo(-2, 6); ctx.stroke();
  } else if (type === 'note') {
    ctx.fillRect(-5.5, -7, 11, 14);
    ctx.fillStyle = color; ctx.fillRect(-3.5, -3, 7, 1.3); ctx.fillRect(-3.5, 0, 7, 1.3); ctx.fillRect(-3.5, 3, 5, 1.3);
  } else if (type === 'clock') {
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -4); ctx.moveTo(0, 0); ctx.lineTo(3, 1); ctx.stroke();
  } else if (type === 'snake') {
    ctx.fillRect(-6.5, -5, 9.5, 2.8); ctx.fillRect(0.2, -5, 2.8, 7.5); ctx.fillRect(-3.5, 0, 6.5, 2.8); ctx.fillRect(-3.5, 0, 2.8, 5.5);
    ctx.fillStyle = '#ffe066'; ctx.fillRect(4.5, 4, 2.8, 2.8);
  } else if (type === 'wallet') {
    ctx.strokeRect(-7, -5, 14, 10); ctx.fillRect(1.5, -1.5, 5.5, 3);
  } else if (type === 'bt') {
    ctx.beginPath(); ctx.moveTo(-2.5, -7); ctx.lineTo(3.5, -2.5); ctx.lineTo(-3.5, 2.5); ctx.moveTo(-2.5, -7); ctx.lineTo(-2.5, 7); ctx.lineTo(3.5, 2.5); ctx.lineTo(-3.5, -2.5); ctx.stroke();
  } else if (type === 'ir') {
    ctx.beginPath(); ctx.arc(-4, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-4, 0, 6, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, 0, 9.5, -0.7, 0.7); ctx.stroke();
  } else if (type === 'sync') {
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0.3, Math.PI * 1.6); ctx.stroke();
  }
  ctx.restore();
}

function drawGridView(th, items, selectedIdx, title, leftSoft = 'Options', rightSoft = 'Exit') {
  drawBg(th);
  drawStatusBar(th, title);
  const page = Math.floor(selectedIdx / 9);
  const start = page * 9;
  const pageItems = items.slice(start, start + 9);

  pageItems.forEach((it, localIdx) => {
    const idx = start + localIdx;
    const col = localIdx % 3, row = Math.floor(localIdx / 3);
    const x = 6 + col * 55, y = 31 + row * 51;
    const sel = idx === selectedIdx;

    if (sel) {
      const sg = ctx.createLinearGradient(x, y, x, y + 48);
      sg.addColorStop(0, th.accentFillTop); sg.addColorStop(1, th.accentFillBot);
      ctx.fillStyle = sg; ctx.strokeStyle = th.accent; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.roundRect(x + 1, y, 52, 48, 5); ctx.fill(); ctx.stroke();
    }
    drawS60Icon(it.icon, x + 27, y + 18, it.color);
    ctx.fillStyle = sel ? '#0c2340' : th.ink;
    ctx.font = `${sel ? 'bold' : '600'} 8.4px -apple-system, Helvetica Neue, Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(it.label, x + 27, y + 40);
  });

  // Subtle scroll indicator bar on far right if > 9 items
  if (items.length > 9) {
    ctx.fillStyle = '#c8d6e6'; ctx.fillRect(W - 3.5, 32, 2, 148);
    ctx.fillStyle = th.accent; ctx.fillRect(W - 3.5, 32 + page * 74, 2, 74);
  }

  drawSoftBar(th, leftSoft, rightSoft);
}

function drawListView(th, items, selectedIdx, title, leftSoft = 'Options', rightSoft = 'Exit') {
  drawBg(th);
  drawStatusBar(th, title);
  const visStart = Math.max(0, selectedIdx - 5);
  items.slice(visStart, visStart + 6).forEach((it, i) => {
    const idx = visStart + i, y = 29 + i * 26, sel = idx === selectedIdx;
    if (sel) {
      const sg = ctx.createLinearGradient(4, y, 4, y + 24);
      sg.addColorStop(0, th.accentFillTop); sg.addColorStop(1, th.accentFillBot);
      ctx.fillStyle = sg; ctx.strokeStyle = th.accent; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.roundRect(4, y, W - 10, 24, 3); ctx.fill(); ctx.stroke();
    }
    ctx.save(); ctx.translate(18, y + 12); ctx.scale(0.68, 0.68);
    drawS60Icon(it.icon, 0, 0, it.color);
    ctx.restore();
    ctx.fillStyle = sel ? '#0c2340' : th.ink;
    ctx.font = `${sel ? 'bold' : '500'} 10px -apple-system, Helvetica Neue, Arial, sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(it.label, 34, y + 12);
  });
  drawSoftBar(th, leftSoft, rightSoft);
}

function wrapText(text, x, y, maxW, lh, maxLines = 9) {
  const words = String(text).split(' ');
  let line = '', count = 0;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line.trim(), x, y); line = w + ' '; y += lh; count++;
      if (count >= maxLines - 1) break;
    } else line = test;
  }
  ctx.fillText(line.trim(), x, y);
}

function drawInfoCard(th, title, lines, rightSoft = 'Back') {
  drawBg(th); drawStatusBar(th, title);
  ctx.fillStyle = th.card; ctx.strokeStyle = th.line; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.roundRect(8, 34, W - 16, 146, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = th.ink; ctx.font = '9px -apple-system, Helvetica Neue, Arial, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  lines.forEach((ln, i) => ctx.fillText(ln, 14, 44 + i * 16));
  drawSoftBar(th, 'OK', rightSoft);
}

// ---------- Render Loop (3x HiDPI transform!) ----------
function render(now) {
  try {
    pollGamepad();
    const th = S60_THEMES[state.theme] || S60_THEMES.classic;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (state.screen === 'boot') {
      const t = (now - state.bootStart) / 1000;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.fillStyle = '#14448f'; ctx.font = 'bold 17px Helvetica Neue, Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('NOKIA', W / 2, 114);
      ctx.fillStyle = '#4e76ad'; ctx.fillRect(42 + Math.max(0, (1 - t) * -28), 80, 40, 5);
      ctx.fillStyle = '#14448f'; ctx.fillRect(94 - Math.max(0, (1 - t) * -28), 80, 40, 5);
      ctx.fillStyle = '#5a6e88'; ctx.font = '8px -apple-system, sans-serif';
      ctx.fillText('Symbian OS 7.0s · Series 60', W / 2, 132);
      ctx.globalAlpha = 1;
      if (t > 1.7) openApp('home');
    }

    else if (state.screen === 'home') {
      const d = new Date();
      drawBg(th);
      drawStatusBar(th, state.profile, true);
      // Authentic Nokia 6600 Standby: operator logo left, digital clock + date right
      ctx.fillStyle = th.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.font = 'bold 12px -apple-system, Helvetica Neue, Arial, sans-serif';
      ctx.fillText('NOKIA 6600', 14, 34);
      ctx.fillStyle = th.muted; ctx.font = '8.5px -apple-system, sans-serif';
      ctx.fillText('S60 2nd Edition · Ready', 14, 50);

      ctx.textAlign = 'right';
      ctx.fillStyle = th.accent; ctx.font = 'bold 28px -apple-system, Helvetica Neue, Arial, sans-serif';
      ctx.fillText(d.toTimeString().slice(0, 5), W - 12, 68);
      ctx.fillStyle = th.ink; ctx.font = '600 10px -apple-system, sans-serif';
      ctx.fillText(d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }), W - 12, 98);

      // Subtle active-standby shortcut strip (like S60v2)
      ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.strokeStyle = th.line; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.roundRect(10, 122, W - 20, 56, 5); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = th.ink; ctx.font = '8.5px -apple-system, sans-serif';
      ctx.fillText('▲ Camera       ▶ Calendar', 18, 132);
      ctx.fillText('◀ Messaging    ▼ Contacts', 18, 147);
      ctx.fillStyle = th.accent; ctx.font = 'bold 8px -apple-system, sans-serif';
      ctx.fillText(`Imported: ${state.packages.length} pkg · Photos: ${state.gallery.length}`, 18, 162);
      drawSoftBar(th, 'Menu', 'Names');
    }

    else if (state.screen === 'menu') {
      if (state.menuView === 'list') drawListView(th, MAIN_MENU, state.menuIndex, 'Menu', 'Options', 'Exit');
      else drawGridView(th, MAIN_MENU, state.menuIndex, 'Menu', 'Options', 'Exit');
    }

    else if (state.screen === 'folder') {
      const f = FOLDERS[state.folderId];
      if (state.menuView === 'list') drawListView(th, f.items, state.folderIdx, f.title, 'Open', 'Back');
      else drawGridView(th, f.items, state.folderIdx, f.title, 'Open', 'Back');
    }

    else if (state.screen === 'dialer') {
      drawBg(th); drawStatusBar(th, 'Telephone');
      ctx.fillStyle = '#fff'; ctx.strokeStyle = th.accent; ctx.lineWidth = 1.2;
      ctx.fillRect(10, 46, W - 20, 46); ctx.strokeRect(10, 46, W - 20, 46);
      ctx.fillStyle = th.ink; ctx.font = 'bold 16px -apple-system, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(state.dialText || '_', W - 16, 70);
      ctx.fillStyle = th.muted; ctx.font = '9px -apple-system, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(state.callStatus || 'Press Call to dial via iOS', W / 2, 118);
      drawSoftBar(th, 'Call', 'Back');
    }

    else if (state.screen === 'contacts') {
      drawBg(th); drawStatusBar(th, `Contacts (${state.contacts.length})`);
      const vis = Math.max(0, state.contactIdx - 4);
      state.contacts.slice(vis, vis + 5).forEach((c, i) => {
        const idx = vis + i, y = 29 + i * 30, sel = idx === state.contactIdx;
        if (sel) {
          const sg = ctx.createLinearGradient(4, y, 4, y + 27);
          sg.addColorStop(0, th.accentFillTop); sg.addColorStop(1, th.accentFillBot);
          ctx.fillStyle = sg; ctx.strokeStyle = th.accent; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.roundRect(4, y, W - 8, 27, 3); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = th.ink; ctx.font = 'bold 9.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(c.name.slice(0, 22), 10, y + 4);
        ctx.fillStyle = th.muted; ctx.font = '8px -apple-system, sans-serif';
        ctx.fillText(c.num, 10, y + 16);
      });
      drawSoftBar(th, 'Add', 'Back');
    }

    else if (state.screen === 'log') {
      drawBg(th); drawStatusBar(th, 'Log');
      state.logs.slice(0, 5).forEach((l, i) => {
        const y = 29 + i * 30, sel = i === state.logIdx;
        if (sel) { ctx.fillStyle = th.accentFillTop; ctx.strokeStyle = th.accent; ctx.lineWidth = 0.8; ctx.fillRect(4, y, W - 8, 27); ctx.strokeRect(4, y, W - 8, 27); }
        ctx.fillStyle = l.dir === 'in' ? '#1f7a3d' : th.accent;
        ctx.font = 'bold 9px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(`${l.dir === 'in' ? '↙' : '↗'} ${l.name.slice(0, 18)}`, 10, y + 4);
        ctx.fillStyle = th.muted; ctx.font = '8px -apple-system, sans-serif';
        ctx.fillText(l.time, 10, y + 16);
      });
      drawSoftBar(th, 'Call', 'Back');
    }

    else if (state.screen === 'messages') {
      drawBg(th);
      if (!state.msgOpen) {
        drawStatusBar(th, `Inbox (${state.messages.length})`);
        const vis = Math.max(0, state.msgIdx - 2);
        state.messages.slice(vis, vis + 3).forEach((m, i) => {
          const idx = vis + i, y = 30 + i * 48, sel = idx === state.msgIdx;
          ctx.fillStyle = sel ? th.accentFillTop : th.card; ctx.strokeStyle = sel ? th.accent : th.line; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.roundRect(6, y, W - 12, 42, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = th.ink; ctx.font = 'bold 9.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          ctx.fillText(m.from.slice(0, 16), 12, y + 5);
          ctx.textAlign = 'right'; ctx.font = '8px -apple-system, sans-serif'; ctx.fillStyle = th.muted; ctx.fillText(m.time, W - 12, y + 6);
          ctx.textAlign = 'left'; ctx.font = '8.5px -apple-system, sans-serif';
          ctx.fillText(m.body.slice(0, 26) + (m.body.length > 26 ? '…' : ''), 12, y + 22);
        });
        drawSoftBar(th, state.messages.length ? 'Open' : 'New', 'Back');
      } else {
        const m = state.messages[state.msgIdx];
        drawStatusBar(th, m ? m.from.slice(0, 16) : 'SMS');
        ctx.fillStyle = '#fff'; ctx.strokeStyle = th.line; ctx.fillRect(8, 32, W - 16, 148); ctx.strokeRect(8, 32, W - 16, 148);
        ctx.fillStyle = th.ink; ctx.font = '9.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        if (m) wrapText(m.body, 14, 42, W - 28, 14, 9);
        drawSoftBar(th, 'Reply', 'Back');
      }
    }

    else if (state.screen === 'notes') {
      drawBg(th);
      if (!state.noteOpen) {
        drawStatusBar(th, `Notes (${state.notes.length})`);
        state.notes.slice(0, 4).forEach((n, i) => {
          const y = 30 + i * 36, sel = i === state.noteIdx;
          ctx.fillStyle = sel ? th.accentFillTop : th.card; ctx.strokeStyle = sel ? th.accent : th.line; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.roundRect(6, y, W - 12, 31, 3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = th.ink; ctx.font = 'bold 9.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          ctx.fillText(n.title.slice(0, 18), 12, y + 5);
          ctx.fillStyle = th.muted; ctx.font = '8px -apple-system, sans-serif'; ctx.fillText(n.time, 12, y + 18);
        });
        drawSoftBar(th, state.notes.length ? 'Open' : 'New', 'Back');
      } else {
        const n = state.notes[state.noteIdx];
        drawStatusBar(th, n ? n.title.slice(0, 16) : 'Note');
        ctx.fillStyle = '#fff'; ctx.strokeStyle = th.line; ctx.fillRect(8, 32, W - 16, 148); ctx.strokeRect(8, 32, W - 16, 148);
        ctx.fillStyle = th.ink; ctx.font = '9.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        if (n) wrapText(n.body, 14, 42, W - 28, 14, 9);
        drawSoftBar(th, 'New', 'Back');
      }
    }

    else if (state.screen === 'calendar') {
      const base = new Date();
      const view = new Date(base.getFullYear(), base.getMonth() + state.calOffset, 1);
      const firstDay = view.getDay(), days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      drawBg(th); drawStatusBar(th, view.toLocaleString('en-GB', { month: 'short', year: 'numeric' }));
      ctx.fillStyle = th.muted; ctx.font = 'bold 8px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ['S','M','T','W','T','F','S'].forEach((d, i) => ctx.fillText(d, 16 + i * 24, 38));
      for (let d = 1; d <= days; d++) {
        const slot = firstDay + d - 1, col = slot % 7, row = Math.floor(slot / 7);
        const x = 16 + col * 24, y = 56 + row * 22;
        const isToday = state.calOffset === 0 && d === base.getDate();
        if (isToday) { ctx.fillStyle = th.accent; ctx.beginPath(); ctx.roundRect(x - 9, y - 9, 18, 17, 3); ctx.fill(); ctx.fillStyle = '#fff'; }
        else ctx.fillStyle = th.ink;
        ctx.font = `${isToday ? 'bold' : '500'} 9.5px -apple-system, sans-serif`;
        ctx.fillText(String(d), x, y);
      }
      drawSoftBar(th, 'Today', 'Back');
    }

    else if (state.screen === 'camera') {
      if (state.camLive && camVideo.readyState >= 2) {
        const vw = camVideo.videoWidth || 640, vh = camVideo.videoHeight || 480;
        const z = state.camZoom, cw = vw / z, ch = vh / z;
        ctx.drawImage(camVideo, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 26, W, H - 45);
      } else {
        const sec = now / 1000;
        const g = ctx.createLinearGradient(0, 26, 0, H - 19);
        g.addColorStop(0, '#1e3c72'); g.addColorStop(0.55, '#5989b8');
        g.addColorStop(0.56, '#2d5a3c'); g.addColorStop(1, '#1a3524');
        ctx.fillStyle = g; ctx.fillRect(0, 26, W, H - 45);
        ctx.fillStyle = 'rgba(255,244,190,0.9)'; ctx.beginPath(); ctx.arc(132, 66, 10 + state.camZoom * 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(((sec * 18) % 210) - 30, 50, 36, 10);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; ctx.strokeRect(56, 82, 64, 48);
      ctx.fillStyle = 'rgba(0,0,0,0.48)'; ctx.fillRect(0, 26, W, 15);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 8px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(`${state.camZoom.toFixed(1)}× · ◀Flip`, 5, 33.5);
      ctx.textAlign = 'right'; ctx.fillText(`IMG:${state.gallery.length}`, W - 5, 33.5);
      if (state.camFlash > 0) { ctx.fillStyle = `rgba(255,255,255,${state.camFlash})`; ctx.fillRect(0, 0, W, H); state.camFlash = Math.max(0, state.camFlash - 0.1); }
      drawStatusBar(th, state.camStatus);
      drawSoftBar(th, 'Capture', 'Back');
    }

    else if (state.screen === 'gallery') {
      drawBg(th); drawStatusBar(th, `Gallery (${state.gallery.length})`);
      if (!state.gallery.length) {
        ctx.fillStyle = th.muted; ctx.font = '9.5px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('No photos yet.', W / 2, 96); ctx.fillText('Open Camera & capture!', W / 2, 112);
      } else {
        const p = state.gallery[state.galleryIdx];
        if (p._img && p._img.complete && p._img.naturalWidth > 0) ctx.drawImage(p._img, 8, 34, W - 16, 118);
        ctx.strokeStyle = th.accent; ctx.lineWidth = 1.1; ctx.strokeRect(8, 34, W - 16, 118);
        ctx.fillStyle = th.ink; ctx.font = 'bold 9px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`◄ ${state.galleryIdx + 1}/${state.gallery.length} (${p.source}) ►`, W / 2, 165);
        ctx.fillStyle = th.muted; ctx.font = '8px -apple-system, sans-serif'; ctx.fillText('OK: View/Save · C: Delete', W / 2, 178);
      }
      drawSoftBar(th, 'Camera', 'Back');
    }

    else if (state.screen === 'recorder' || state.screen === 'realone') {
      drawBg(th); drawStatusBar(th, state.screen === 'realone' ? 'RealOne Player' : (state.isRecording ? '● Recording' : 'Recorder'));
      ctx.fillStyle = '#fff'; ctx.strokeStyle = state.isRecording ? '#cb3434' : th.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(10, 34, W - 20, 42, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = state.isRecording ? '#cb3434' : th.accent; ctx.font = 'bold 11.5px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(state.isRecording ? `REC ${Math.floor((Date.now() - state.recStart) / 1000)}s` : (state.recPlaying ? 'Playing Clip...' : `Clips: ${state.recordings.length}`), W / 2, 55);
      state.recordings.slice(0, 3).forEach((r, i) => {
        const y = 86 + i * 28, sel = i === state.recIdx;
        if (sel) { ctx.fillStyle = th.accentFillTop; ctx.strokeStyle = th.accent; ctx.fillRect(8, y, W - 16, 24); ctx.strokeRect(8, y, W - 16, 24); }
        ctx.fillStyle = th.ink; ctx.font = '9px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`Clip ${i + 1} · ${r.time}`, 14, y + 12);
        ctx.textAlign = 'right'; ctx.fillText(`${r.durSec}s`, W - 14, y + 12);
      });
      drawSoftBar(th, state.screen === 'recorder' ? (state.isRecording ? 'Stop' : 'Record') : 'Play', 'Back');
    }

    else if (state.screen === 'appmgr' || state.screen === 'files') {
      const idx = state.screen === 'appmgr' ? state.appMgrIdx : state.fileIdx;
      drawBg(th); drawStatusBar(th, state.screen === 'appmgr' ? `App mgr. (${state.packages.length})` : `File mgr. (${state.packages.length})`);
      if (!state.packages.length) {
        ctx.fillStyle = th.muted; ctx.font = '9px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('No packages imported.', W / 2, 78);
        ctx.fillText('Press Install to add:', W / 2, 98);
        ctx.fillStyle = th.accent; ctx.font = 'bold 9.5px -apple-system, sans-serif';
        ctx.fillText('.JAR · .JAD · .SIS · .BLZ', W / 2, 114);
        ctx.fillStyle = th.muted; ctx.font = '8px -apple-system, sans-serif';
        ctx.fillText('Reads real manifest & UID!', W / 2, 134);
      } else {
        const vis = Math.max(0, idx - 4);
        state.packages.slice(vis, vis + 5).forEach((p, i) => {
          const k = vis + i, y = 29 + i * 30, sel = k === idx;
          if (sel) {
            const sg = ctx.createLinearGradient(4, y, 4, y + 27);
            sg.addColorStop(0, th.accentFillTop); sg.addColorStop(1, th.accentFillBot);
            ctx.fillStyle = sg; ctx.strokeStyle = th.accent; ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.roundRect(4, y, W - 8, 27, 3); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = th.ink; ctx.font = 'bold 9px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          ctx.fillText((p.title || p.name).slice(0, 22), 10, y + 4);
          ctx.fillStyle = p.type === 'J2ME' ? '#a65c08' : (String(p.compat).includes('EKA1') ? '#1c783c' : th.muted);
          ctx.font = '7.6px -apple-system, sans-serif';
          ctx.fillText(`${p.type} · ${formatBytes(p.size)} · ${(p.compat || '').slice(0, 14)}`, 10, y + 16);
        });
      }
      drawSoftBar(th, 'Install', 'Back');
    }

    else if (state.screen === 'games') {
      const javaGames = state.packages.filter((p) => p.type === 'J2ME');
      const list = [{ title: 'Snake EX', sub: `Built-in · High ${state.snakeHigh}` }, ...javaGames.map((p) => ({ title: p.title || p.name, sub: `Java ${p.compat || 'MIDP'}`, pkg: p }))];
      drawBg(th); drawStatusBar(th, `Games (${list.length})`);
      list.slice(0, 5).forEach((g, i) => {
        const y = 29 + i * 30, sel = i === state.gameIdx;
        if (sel) { ctx.fillStyle = th.accentFillTop; ctx.strokeStyle = th.accent; ctx.lineWidth = 0.9; ctx.fillRect(4, y, W - 8, 27); ctx.strokeRect(4, y, W - 8, 27); }
        ctx.fillStyle = th.ink; ctx.font = 'bold 9.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(g.title.slice(0, 22), 10, y + 4);
        ctx.fillStyle = th.muted; ctx.font = '8px -apple-system, sans-serif';
        ctx.fillText(g.sub, 10, y + 16);
      });
      drawSoftBar(th, 'Open', 'Back');
    }

    else if (state.screen === 'snake') {
      const sn = state.snake;
      ctx.fillStyle = '#14331d'; ctx.fillRect(0, 0, W, H);
      if (sn.alive && !sn.paused && now - sn.lastTick >= sn.speedMs) {
        sn.lastTick = now; sn.dir = sn.nextDir;
        const head = { x: (sn.body[0].x + sn.dir.x + sn.cols) % sn.cols, y: (sn.body[0].y + sn.dir.y + sn.rows) % sn.rows };
        if (sn.body.some((s) => s.x === head.x && s.y === head.y)) { sn.alive = false; playTone(150, 0.28, 'sawtooth', 0.06); }
        else {
          sn.body.unshift(head);
          if (head.x === sn.food.x && head.y === sn.food.y) {
            sn.score += 10; sn.speedMs = Math.max(65, sn.speedMs - 4);
            if (sn.score > state.snakeHigh) { state.snakeHigh = sn.score; N6600Storage.setKV('snakeHigh', state.snakeHigh); }
            playTone(880, 0.065, 'square', 0.045); spawnFood(sn);
          } else sn.body.pop();
        }
      }
      const ox = 8, oy = 32, cs = 10;
      ctx.fillStyle = '#a4cc80'; ctx.fillRect(ox, oy, sn.cols * cs, sn.rows * cs);
      ctx.strokeStyle = '#53733c'; ctx.lineWidth = 1.6; ctx.strokeRect(ox - 1, oy - 1, sn.cols * cs + 2, sn.rows * cs + 2);
      ctx.fillStyle = '#a81c1c'; ctx.fillRect(ox + sn.food.x * cs + 2, oy + sn.food.y * cs + 2, cs - 4, cs - 4);
      sn.body.forEach((seg, idx) => { ctx.fillStyle = idx === 0 ? '#0d2612' : '#1e4d23'; ctx.fillRect(ox + seg.x * cs + 1, oy + seg.y * cs + 1, cs - 2, cs - 2); });
      ctx.fillStyle = '#0c2413'; ctx.fillRect(0, 0, W, 24);
      ctx.fillStyle = '#d4ffb8'; ctx.font = 'bold 9.5px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`SNAKE ${sn.score}   HI: ${state.snakeHigh}`, W / 2, 12);
      if (!sn.alive) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(22, 74, W - 44, 54);
        ctx.fillStyle = '#ffe066'; ctx.font = 'bold 12px -apple-system, sans-serif'; ctx.fillText('GAME OVER', W / 2, 95);
        ctx.fillStyle = '#fff'; ctx.font = '9px -apple-system, sans-serif'; ctx.fillText('Press OK to Retry', W / 2, 114);
      } else if (sn.paused) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(38, 86, W - 76, 30);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px -apple-system, sans-serif'; ctx.fillText('PAUSED', W / 2, 101);
      }
      ctx.fillStyle = '#0c2413'; ctx.fillRect(0, H - 19, W, 19);
      ctx.fillStyle = '#d4ffb8'; ctx.font = 'bold 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(sn.alive ? (sn.paused ? 'Resume' : 'Pause') : 'Retry', 6, H - 9);
      ctx.textAlign = 'right'; ctx.fillText('Exit', W - 6, H - 9);
    }

    else if (state.screen === 'calc') {
      drawBg(th); drawStatusBar(th, 'Calculator');
      ctx.fillStyle = '#fff'; ctx.strokeStyle = th.accent; ctx.lineWidth = 1.1;
      ctx.fillRect(10, 36, W - 20, 44); ctx.strokeRect(10, 36, W - 20, 44);
      ctx.fillStyle = th.muted; ctx.font = '8.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(state.calcAcc !== null ? `${state.calcAcc} ${state.calcOp}` : '', 16, 42);
      ctx.fillStyle = th.ink; ctx.font = 'bold 18px -apple-system, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(state.calcExpr, W - 16, 56);
      ctx.fillStyle = th.muted; ctx.font = '8.5px -apple-system, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▲ +   ▼ -   ◀ ×   ▶ ÷', W / 2, 108);
      ctx.fillText('● =   * .   C Clear', W / 2, 126);
      drawSoftBar(th, '=', 'Back');
    }

    else if (state.screen === 'converter') {
      const val = parseFloat(state.convVal) || 0;
      const modes = [
        ['Currency (USD→INR)', `${val} USD = ${(val * 84.5).toFixed(2)} INR`],
        ['Length (cm→in)', `${val} cm = ${(val / 2.54).toFixed(2)} in`],
        ['Temp (°C→°F)', `${val} °C = ${(val * 1.8 + 32).toFixed(1)} °F`]
      ];
      const [label, out] = modes[state.convMode];
      drawInfoCard(th, 'Converter', [label, '', `Input: ${state.convVal}`, `Result: ${out}`, '', '◀ ▶ Switch mode', '0–9 Type · C Erase']);
    }

    else if (state.screen === 'clock') {
      const d = new Date();
      drawBg(th); drawStatusBar(th, 'Clock');
      const cx = W / 2, cy = 84, r = 42;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = th.accent; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const sec = d.getSeconds(), min = d.getMinutes(), hr = d.getHours() % 12;
      const hand = (a, l, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); ctx.stroke(); };
      hand(((hr + min / 60) / 12) * Math.PI * 2 - Math.PI / 2, 22, th.ink, 2.6);
      hand((min / 60) * Math.PI * 2 - Math.PI / 2, 32, th.ink, 1.8);
      hand((sec / 60) * Math.PI * 2 - Math.PI / 2, 36, '#cf3a3a', 1.1);
      ctx.fillStyle = th.accent; ctx.font = 'bold 17px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d.toTimeString().slice(0, 8), W / 2, 146);
      ctx.fillStyle = state.alarmOn ? '#146b38' : th.muted; ctx.font = 'bold 9.5px -apple-system, sans-serif';
      ctx.fillText(`Alarm ${state.alarmTime} · ${state.alarmOn ? 'ON' : 'OFF'}`, W / 2, 166);
      drawSoftBar(th, state.alarmOn ? 'Alarm Off' : 'Alarm On', 'Back');
    }

    else if (state.screen === 'settings') {
      drawBg(th); drawStatusBar(th, 'Settings');
      const rows = [
        ['Shell', state.shell === 'pearl' ? 'Classic' : 'Graphite'],
        ['Theme', th.name],
        ['Profile', state.profile],
        ['Menu View', state.menuView === 'grid' ? 'Grid' : 'List'],
        ['LCD Grid', state.grid ? 'ON' : 'OFF'],
        ['Sound', state.sound ? 'ON' : 'OFF']
      ];
      rows.forEach(([k, v], i) => {
        const y = 29 + i * 25, sel = i === state.settingsIdx;
        if (sel) {
          const sg = ctx.createLinearGradient(4, y, 4, y + 23);
          sg.addColorStop(0, th.accentFillTop); sg.addColorStop(1, th.accentFillBot);
          ctx.fillStyle = sg; ctx.strokeStyle = th.accent; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.roundRect(4, y, W - 8, 23, 3); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = th.ink; ctx.font = 'bold 9.5px -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(k, 10, y + 11.5);
        ctx.textAlign = 'right'; ctx.fillStyle = th.accent; ctx.font = '600 9px -apple-system, sans-serif'; ctx.fillText(v, W - 10, y + 11.5);
      });
      drawSoftBar(th, 'Change', 'Back');
    }

    else if (state.screen === 'themes') {
      drawInfoCard(th, 'Themes', [`Active: ${th.name}`, '', 'Nokia (Classic White)', 'Forest (Emerald)', 'Warm (Amber)', '', 'Press OK to cycle theme']);
    } else if (state.screen === 'profiles') {
      drawInfoCard(th, 'Profiles', [`Active: ${state.profile}`, '', 'General (Sound + Click)', 'Silent (Muted)', 'Vibrate (Haptic only)', '', 'Press OK to switch']);
    } else if (state.screen === 'memcard') {
      const totalPkg = state.packages.reduce((a, b) => a + (b.size || 0), 0);
      drawInfoCard(th, 'Memory card', ['Drive E: (IndexedDB)', '', `Packages: ${state.packages.length}`, `Size: ${formatBytes(totalPkg)}`, `Photos: ${state.gallery.length}`, `Voice clips: ${state.recordings.length}`, 'Offline PWA storage']);
    } else if (state.screen === 'wallet') {
      drawInfoCard(th, 'Wallet', ['Nokia Wallet (Local)', '', 'Stored offline only.', 'Do not save real cards', 'inside retro web apps.']);
    } else if (state.screen === 'bt') {
      drawInfoCard(th, 'Bluetooth', ['iOS Web limits Classic', 'BT (OBEX / RFCOMM).', '', 'Use Gamepad API for', 'Bluetooth controllers!']);
    } else if (state.screen === 'ir') {
      drawInfoCard(th, 'Infrared', ['IrDA hardware is not', 'available on modern', 'iPhones or Macs.']);
    } else if (state.screen === 'connmgr') {
      drawInfoCard(th, 'Conn. mgr.', [`Status: ${navigator.onLine ? 'Online' : 'Offline'}`, 'SW Cache: v14 (COI)', `Isolated: ${self.crossOriginIsolated ? 'YES' : 'Reload'}`]);
    } else if (state.screen === 'sync') {
      drawInfoCard(th, 'Sync', ['Local offline backup', 'available in Options →', 'Backup JSON.']);
    } else if (state.screen === 'services') {
      drawInfoCard(th, 'Services', ['Browser Mode (PWA)', '', 'Add to Home Screen in', 'Safari for full-screen', 'offline Nokia 6600.']);
    } else if (state.screen === 'voice') {
      drawInfoCard(th, 'Voice cmd.', ['Real microphone is', 'active in Extras →', 'Recorder.']);
    }
  } catch (err) {
    console.error('N6600 render error:', err);
  }
  requestAnimationFrame(render);
}

applyShellUI();
requestAnimationFrame(render);
loadData();
