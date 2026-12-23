// Nokia 6600 (NHL-10) PWA OS Engine — 176x208 TFT LCD + Real Browser Hardware Bridges
'use strict';

const W = 176, H = 208;
const canvas = document.getElementById('lcd');
const ctx = canvas.getContext('2d');
const camVideo = document.getElementById('camVideo');
const recPlayer = document.getElementById('recPlayer');
const fileInput = document.getElementById('fileInput');
const topStatus = document.getElementById('topStatus');

const S60_THEMES = {
  blue: {
    name: 'Nokia Blue', bgTop: '#dceaff', bgBot: '#91b8f0', header: '#1b4a8f', headerText: '#ffffff',
    accent: '#184b96', accentLight: '#d3e5ff', softBar: '#204f96', softText: '#ffffff',
    ink: '#10213a', muted: '#4e678a', card: '#f4f8ff', line: '#9eb8db'
  },
  emerald: {
    name: 'Forest', bgTop: '#dff5ea', bgBot: '#8bc9a8', header: '#16603e', headerText: '#ffffff',
    accent: '#145c3a', accentLight: '#cef0dc', softBar: '#1b6743', softText: '#ffffff',
    ink: '#0e2d1e', muted: '#406f58', card: '#f2fbf6', line: '#8ec0a6'
  },
  amber: {
    name: 'Sunset', bgTop: '#fff0d8', bgBot: '#f0b879', header: '#8f4715', headerText: '#ffffff',
    accent: '#8a3e0d', accentLight: '#ffe3bd', softBar: '#944a16', softText: '#ffffff',
    ink: '#3a1f0a', muted: '#785032', card: '#fffaf2', line: '#d9aa7c'
  }
};

const MENU_ITEMS = [
  { id: 'contacts', label: 'Contacts',  color: '#2b70c9', icon: 'person' },
  { id: 'messages', label: 'Messaging', color: '#e69b1e', icon: 'mail' },
  { id: 'calendar', label: 'Calendar',  color: '#cf3a3a', icon: 'cal' },
  { id: 'camera',   label: 'Camera',    color: '#3f4b5e', icon: 'cam' },
  { id: 'gallery',  label: 'Gallery',   color: '#209989', icon: 'pic' },
  { id: 'snake',    label: 'Snake EX',  color: '#278f3c', icon: 'snake' },
  { id: 'recorder', label: 'Recorder',  color: '#b83260', icon: 'mic' },
  { id: 'notes',    label: 'Notes',     color: '#c98e1e', icon: 'note' },
  { id: 'calc',     label: 'Calc',      color: '#5a50a8', icon: 'calc' },
  { id: 'clock',    label: 'Clock',     color: '#c95c26', icon: 'clock' },
  { id: 'files',    label: 'File Mgr',  color: '#386f99', icon: 'folder' },
  { id: 'settings', label: 'Settings',  color: '#5c6675', icon: 'gear' }
];

const state = {
  screen: 'boot',
  bootStart: performance.now(),
  shell: 'pearl',
  theme: 'blue',
  profile: 'General', // General | Silent | Vibrate
  grid: true,
  sound: true,
  menuIndex: 5,
  menuPage: 0,
  // Data (hydrated from IndexedDB)
  contacts: [],
  messages: [],
  notes: [],
  gallery: [],     // { id, time, zoom, dataUrl, source }
  recordings: [],  // { id, time, durSec, blobUrl, blob }
  packages: [],    // { id, name, type, size, addedAt }
  // App cursors
  contactIdx: 0,
  msgIdx: 0,
  msgOpen: false,
  noteIdx: 0,
  noteOpen: false,
  galleryIdx: 0,
  recIdx: 0,
  fileIdx: 0,
  settingsIdx: 0,
  calOffset: 0,
  // Dialer
  dialText: '',
  callStatus: '',
  // Calculator
  calcExpr: '0',
  calcAcc: null,
  calcOp: null,
  calcReset: false,
  // Clock
  alarmOn: true,
  alarmTime: '07:00',
  // Camera
  camStream: null,
  camLive: false,
  camFacing: 'environment',
  camZoom: 1,
  camFlash: 0,
  camStatus: 'Tap OK to shoot',
  // Recorder
  recStream: null,
  mediaRec: null,
  recChunks: [],
  isRecording: false,
  recStart: 0,
  recPlaying: false,
  // Snake EX
  snake: null,
  snakeHigh: 0,
  snakeSpeed: 140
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
  osc.connect(g);
  g.connect(ctxA.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function playClick() {
  if (state.profile === 'Vibrate' && navigator.vibrate) {
    try { navigator.vibrate(10); } catch {}
    return;
  }
  playTone(1240, 0.026, 'sine', 0.032);
}

function playBootChime() {
  const notes = [659, 587, 370, 415, 554, 494, 294, 330, 494, 440, 277, 330, 440];
  const durs  = [0.10,0.10,0.20,0.20,0.10,0.10,0.20,0.20,0.10,0.10,0.20,0.20,0.38];
  let t = 0.04;
  notes.forEach((f, i) => {
    playTone(f, durs[i] * 0.92, 'triangle', 0.045, t);
    t += durs[i] * 0.92;
  });
}

function playShutter() {
  playTone(500, 0.045, 'square', 0.04);
  playTone(220, 0.075, 'sawtooth', 0.035, 0.045);
}

// ---------- Persistence ----------
async function loadData() {
  try {
    await N6600Storage.seedIfEmpty();
    const rawShell = await N6600Storage.getKV('shell', 'pearl');
    const rawTheme = await N6600Storage.getKV('theme', 'blue');
    const rawProfile = await N6600Storage.getKV('profile', 'General');
    const rawGrid = await N6600Storage.getKV('grid', true);
    const rawSound = await N6600Storage.getKV('sound', true);
    const rawAlarm = await N6600Storage.getKV('alarmOn', true);
    const rawHigh = await N6600Storage.getKV('snakeHigh', 0);

    state.shell = (rawShell === 'pearl' || rawShell === 'graphite') ? rawShell : 'pearl';
    state.theme = S60_THEMES[rawTheme] ? rawTheme : 'blue';
    state.profile = ['General', 'Silent', 'Vibrate'].includes(rawProfile) ? rawProfile : 'General';
    state.grid = typeof rawGrid === 'boolean' ? rawGrid : true;
    state.sound = typeof rawSound === 'boolean' ? rawSound : true;
    state.alarmOn = typeof rawAlarm === 'boolean' ? rawAlarm : true;
    state.snakeHigh = Number.isFinite(Number(rawHigh)) ? Number(rawHigh) : 0;

    state.contacts = (await N6600Storage.getAll('contacts')).sort((a, b) => a.name.localeCompare(b.name));
    state.messages = (await N6600Storage.getAll('messages')).reverse();
    state.notes = (await N6600Storage.getAll('notes')).reverse();
    const gal = await N6600Storage.getAll('gallery');
    state.gallery = gal.reverse().map((p) => {
      const img = new Image();
      img.src = p.dataUrl;
      return { ...p, _img: img };
    });
    const recs = await N6600Storage.getAll('recordings');
    state.recordings = recs.reverse().map((r) => ({
      ...r,
      blobUrl: r.blob ? URL.createObjectURL(r.blob) : ''
    }));
    state.packages = (await N6600Storage.getAll('packages')).reverse();
  } catch (err) {
    console.warn('N6600 loadData fallback:', err);
  }

  applyShellUI();
  setTopStatus(`${state.profile} · ${state.packages.length} pkg`);
}

function applyShellUI() {
  const el = document.getElementById('nokiaShell');
  el.classList.toggle('shell-pearl', state.shell === 'pearl');
  el.classList.toggle('shell-graphite', state.shell === 'graphite');
  document.getElementById('lcdGrid').classList.toggle('active', state.grid);
}

function setTopStatus(txt) {
  if (topStatus) topStatus.textContent = txt;
}

// ---------- Camera Bridge (Real iPhone Lens) ----------
async function startCamera() {
  stopCamera();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    state.camLive = false;
    state.camStatus = 'Sim view (HTTPS needed)';
    return;
  }
  try {
    state.camStatus = 'Starting camera...';
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: state.camFacing, width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    state.camStream = stream;
    camVideo.srcObject = stream;
    await camVideo.play().catch(() => {});
    state.camLive = true;
    state.camStatus = state.camFacing === 'environment' ? 'REAR VGA' : 'FRONT VGA';
  } catch {
    state.camLive = false;
    state.camStatus = 'Sim viewfinder';
  }
}

function stopCamera() {
  if (state.camStream) {
    state.camStream.getTracks().forEach((t) => t.stop());
    state.camStream = null;
  }
  camVideo.srcObject = null;
  state.camLive = false;
}

async function capturePhoto() {
  playShutter();
  state.camFlash = 1.0;

  const snap = document.createElement('canvas');
  snap.width = 640;
  snap.height = 480;
  const sctx = snap.getContext('2d');

  if (state.camLive && camVideo.readyState >= 2) {
    const vw = camVideo.videoWidth || 640;
    const vh = camVideo.videoHeight || 480;
    const z = state.camZoom;
    const cw = vw / z, ch = vh / z;
    sctx.drawImage(camVideo, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, 640, 480);
  } else {
    // Save simulated retro landscape snapshot if no camera permission
    const g = sctx.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, '#1e3c72');
    g.addColorStop(0.55, '#5989b8');
    g.addColorStop(0.56, '#2d5a3c');
    g.addColorStop(1, '#183020');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 640, 480);
    sctx.fillStyle = 'rgba(255,244,190,0.92)';
    sctx.beginPath();
    sctx.arc(490, 140, 46, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = 'rgba(255,255,255,0.85)';
    sctx.font = 'bold 28px monospace';
    sctx.fillText('NOKIA 6600 VGA', 24, 452);
  }

  const dataUrl = snap.toDataURL('image/jpeg', 0.82);
  const now = new Date();
  const item = {
    id: 'p_' + Date.now(),
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    zoom: state.camZoom,
    source: state.camLive ? 'VGA' : 'SIM',
    dataUrl
  };
  await N6600Storage.put('gallery', item);
  const img = new Image();
  img.src = dataUrl;
  state.gallery.unshift({ ...item, _img: img });
  state.galleryIdx = 0;
  setTopStatus(`Saved photo (${state.gallery.length})`);
}

// ---------- Voice Recorder Bridge (Real Mic) ----------
async function toggleRecording() {
  if (state.isRecording) {
    state.mediaRec && state.mediaRec.stop();
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    setTopStatus('Mic unavailable');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.recStream = stream;
    state.recChunks = [];
    const mr = new MediaRecorder(stream);
    state.mediaRec = mr;
    state.recStart = Date.now();
    state.isRecording = true;
    mr.ondataavailable = (e) => { if (e.data.size > 0) state.recChunks.push(e.data); };
    mr.onstop = async () => {
      const durSec = Math.max(1, Math.round((Date.now() - state.recStart) / 1000));
      const blob = new Blob(state.recChunks, { type: mr.mimeType || 'audio/webm' });
      const item = {
        id: 'r_' + Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        durSec,
        blob
      };
      await N6600Storage.put('recordings', item);
      state.recordings.unshift({ ...item, blobUrl: URL.createObjectURL(blob) });
      state.recIdx = 0;
      state.isRecording = false;
      if (state.recStream) { state.recStream.getTracks().forEach((t) => t.stop()); state.recStream = null; }
      setTopStatus(`Saved clip (${durSec}s)`);
    };
    mr.start();
    setTopStatus('Recording...');
  } catch {
    state.isRecording = false;
    setTopStatus('Mic permission denied');
  }
}

function playSelectedRecording() {
  const rec = state.recordings[state.recIdx];
  if (!rec || !rec.blobUrl) return;
  recPlayer.src = rec.blobUrl;
  state.recPlaying = true;
  recPlayer.onended = () => { state.recPlaying = false; };
  recPlayer.play().catch(() => { state.recPlaying = false; });
}

// ---------- File Importer (.jar / .jad / .sis / .app / .blz / ROM) ----------
function openFilePicker() {
  fileInput.value = '';
  fileInput.click();
}

fileInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  for (const f of files) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    const type = ({ jar: 'J2ME', jad: 'J2ME', sis: 'SIS', app: 'APP', blz: 'N-GAGE', rom: 'ROM', rpkg: 'ROM', zip: 'ARCHIVE', '7z': 'ARCHIVE', bin: 'BIN' })[ext] || 'FILE';
    const item = {
      id: 'pkg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: f.name,
      type,
      size: f.size,
      addedAt: new Date().toISOString().slice(0, 10),
      blob: f
    };
    await N6600Storage.put('packages', item);
    state.packages.unshift(item);
  }
  state.fileIdx = 0;
  openApp('files');
  setTopStatus(`Imported ${files.length} file(s)`);
});

function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
  return (b / (1024 * 1024)).toFixed(2) + ' MB';
}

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
  for (let guard = 0; guard < 300; guard++) {
    const fx = Math.floor(Math.random() * sn.cols);
    const fy = Math.floor(Math.random() * sn.rows);
    if (!sn.body.some((s) => s.x === fx && s.y === fy)) { sn.food = { x: fx, y: fy }; return; }
  }
}

// ---------- App Navigation ----------
function openApp(id) {
  if (state.screen === 'camera' && id !== 'camera') stopCamera();
  if (state.screen === 'recorder' && id !== 'recorder' && state.isRecording) state.mediaRec && state.mediaRec.stop();

  state.screen = id;
  state.msgOpen = false;
  state.noteOpen = false;
  if (id === 'snake') initSnake();
  if (id === 'camera') startCamera();
  if (id === 'home') { state.dialText = ''; state.callStatus = ''; }
  setTopStatus(id === 'home' ? `${state.profile} · Offline` : id.toUpperCase());
}

// ---------- Native Modal Sheets (Easy iPhone Typing & File Actions) ----------
function openModal(html) {
  document.getElementById('modalCard').innerHTML = html;
  document.getElementById('modalBackdrop').classList.add('open');
}
function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
}

function openQuickSheet() {
  openModal(`
    <h2>Nokia 6600 Options <button class="btn-secondary" style="padding:4px 10px;font-size:12px" onclick="closeModal()">Close</button></h2>
    <div class="hint-box">
      <strong>Install like a native app:</strong> In Safari tap <strong>Share</strong> → <strong>Add to Home Screen</strong>. Works offline forever — no Apple ID, no SideStore, no 7-day refresh.
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
      <button class="btn-secondary" onclick="closeModal();openApp('menu')">S60v2 Menu</button>
      <button class="btn-secondary" onclick="closeModal();openApp('snake')">Snake EX</button>
      <button class="btn-secondary" onclick="closeModal();openApp('camera')">Camera</button>
      <button class="btn-secondary" onclick="closeModal();openApp('recorder')">Recorder</button>
      <button class="btn-secondary" onclick="closeModal();openApp('files')">File Mgr (${state.packages.length})</button>
      <button class="btn-secondary" onclick="closeModal();openFilePicker()">+ Import File</button>
    </div>
    <div style="display:flex;gap:8px;margin-top:4px;">
      <button class="btn-secondary" style="flex:1" onclick="toggleShell()">Shell: ${state.shell === 'pearl' ? 'Pearl' : 'Graphite'}</button>
      <button class="btn-secondary" style="flex:1" onclick="cycleTheme()">Theme: ${S60_THEMES[state.theme].name}</button>
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn-secondary" style="flex:1" onclick="exportBackup()">Export Backup</button>
      <button class="btn-secondary" style="flex:1" onclick="closeModal();state.screen='boot';state.bootStart=performance.now();playBootChime()">Replay Boot</button>
    </div>
  `);
}

async function toggleShell() {
  state.shell = state.shell === 'pearl' ? 'graphite' : 'pearl';
  await N6600Storage.setKV('shell', state.shell);
  applyShellUI();
  openQuickSheet();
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
  a.href = URL.createObjectURL(blob);
  a.download = 'nokia6600-backup.json';
  a.click();
  setTopStatus('Backup downloaded');
}

function openAddContactModal() {
  openModal(`
    <h2>New Contact</h2>
    <input id="cName" class="modal-input" placeholder="Name" maxlength="24" />
    <input id="cNum" class="modal-input" type="tel" placeholder="Phone number" maxlength="20" />
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveNewContact()">Save</button>
    </div>
  `);
}
async function saveNewContact() {
  const name = document.getElementById('cName').value.trim();
  const num = document.getElementById('cNum').value.trim();
  if (!name || !num) return;
  const item = { id: 'c_' + Date.now(), name, num };
  await N6600Storage.put('contacts', item);
  state.contacts.push(item);
  state.contacts.sort((a, b) => a.name.localeCompare(b.name));
  closeModal();
}

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function openComposeSmsModal(prefillTo = '') {
  openModal(`
    <h2>New SMS</h2>
    <input id="sTo" class="modal-input" placeholder="To (name or number)" value="${escHtml(prefillTo)}" />
    <textarea id="sBody" class="modal-textarea" placeholder="Write message..."></textarea>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-secondary" onclick="handoffNativeSMS()">Open iOS SMS</button>
      <button class="btn-primary" onclick="saveNewSMS()">Save</button>
    </div>
  `);
}
async function saveNewSMS() {
  const to = document.getElementById('sTo').value.trim() || 'Draft';
  const body = document.getElementById('sBody').value.trim();
  if (!body) return;
  const item = {
    id: 'm_' + Date.now(),
    from: 'To: ' + to,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    dir: 'out',
    body
  };
  await N6600Storage.put('messages', item);
  state.messages.unshift(item);
  state.msgIdx = 0;
  closeModal();
}
function handoffNativeSMS() {
  const to = encodeURIComponent(document.getElementById('sTo').value.trim());
  const body = encodeURIComponent(document.getElementById('sBody').value.trim());
  window.location.href = `sms:${to}?&body=${body}`;
}

function openAddNoteModal() {
  openModal(`
    <h2>New Note</h2>
    <input id="nTitle" class="modal-input" placeholder="Title" maxlength="20" />
    <textarea id="nBody" class="modal-textarea" placeholder="Note text..."></textarea>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveNewNote()">Save</button>
    </div>
  `);
}
async function saveNewNote() {
  const title = document.getElementById('nTitle').value.trim() || 'Note';
  const body = document.getElementById('nBody').value.trim();
  if (!body) return;
  const item = {
    id: 'n_' + Date.now(),
    title,
    time: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
    body
  };
  await N6600Storage.put('notes', item);
  state.notes.unshift(item);
  state.noteIdx = 0;
  closeModal();
}

function openPackageInfoModal(pkg) {
  const note = pkg.type === 'J2ME'
    ? 'Stored offline in IndexedDB (E:\\Packages). Phase 2 embeds the live MIDP 2.0 WebAssembly runtime (j2me-web / freej2me-web) to launch .JAR games directly on this screen.'
    : 'Stored offline in IndexedDB (E:\\Packages). Native Symbian .SIS / .BLZ / ROM execution requires the experimental Phase 4 EKA2L1 Emscripten WASM build.';
  openModal(`
    <h2>${escHtml(pkg.name)}</h2>
    <div class="hint-box"><strong>Type:</strong> ${escHtml(pkg.type)} · <strong>Size:</strong> ${formatBytes(pkg.size)}<br/><strong>Added:</strong> ${escHtml(pkg.addedAt)}<br/><br/>${note}</div>
    <div class="modal-actions">
      <button class="btn-danger" onclick="deletePackageById('${escHtml(pkg.id)}')">Delete</button>
      <button class="btn-primary" onclick="closeModal()">OK</button>
    </div>
  `);
}
async function deletePackageById(id) {
  await N6600Storage.remove('packages', id);
  state.packages = state.packages.filter((p) => p.id !== id);
  state.fileIdx = Math.max(0, Math.min(state.fileIdx, state.packages.length - 1));
  closeModal();
}

function openPhotoModal(photo) {
  openModal(`
    <h2>Photo (${photo.source})</h2>
    <img src="${photo.dataUrl}" alt="Captured photo" style="width:100%;border-radius:10px;border:1px solid rgba(255,255,255,0.2)" />
    <div class="hint-box">${photo.time} · Zoom ${photo.zoom.toFixed(1)}×</div>
    <div class="modal-actions">
      <button class="btn-danger" onclick="deletePhotoById('${photo.id}')">Delete</button>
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
    else if (key === 'CALL') openApp('dialer');
    else if (digitMap[key]) { state.dialText = digitMap[key]; state.callStatus = ''; state.screen = 'dialer'; }
    return;
  }

  // DIALER
  if (state.screen === 'dialer') {
    if (digitMap[key] && state.dialText.length < 16) state.dialText += digitMap[key];
    else if (key === 'CLEAR') state.dialText = state.dialText.slice(0, -1);
    else if (key === 'CALL' || key === 'OK') {
      if (state.dialText) {
        state.callStatus = 'Dialing via iOS...';
        window.location.href = `tel:${encodeURIComponent(state.dialText)}`;
      }
    } else if (key === 'SOFT2') openApp('home');
    return;
  }

  // MENU (12 apps, 3x3 visible grid with scrolling!)
  if (state.screen === 'menu') {
    const n = MENU_ITEMS.length;
    if (key === 'LEFT') state.menuIndex = (state.menuIndex + n - 1) % n;
    else if (key === 'RIGHT') state.menuIndex = (state.menuIndex + 1) % n;
    else if (key === 'UP') state.menuIndex = (state.menuIndex + n - 3) % n;
    else if (key === 'DOWN') state.menuIndex = (state.menuIndex + 3) % n;
    else if (key === 'OK' || key === 'SOFT1') openApp(MENU_ITEMS[state.menuIndex].id);
    else if (key === 'SOFT2' || key === 'CLEAR') openApp('home');
    else if (key >= '1' && key <= '9') {
      state.menuIndex = Number(key) - 1;
      openApp(MENU_ITEMS[state.menuIndex].id);
    }
    state.menuPage = Math.floor(state.menuIndex / 9);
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
        state.dialText = c.num;
        state.callStatus = `Calling ${c.name}`;
        state.screen = 'dialer';
      } else if (key === 'CLEAR') {
        const c = state.contacts[state.contactIdx];
        await N6600Storage.remove('contacts', c.id);
        state.contacts.splice(state.contactIdx, 1);
        state.contactIdx = Math.max(0, state.contactIdx - 1);
      }
    }
    if (key === 'SOFT2') openApp('menu');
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
          const m = state.messages[state.msgIdx];
          await N6600Storage.remove('messages', m.id);
          state.messages.splice(state.msgIdx, 1);
          state.msgIdx = Math.max(0, state.msgIdx - 1);
        }
      } else if (key === 'SOFT1') openComposeSmsModal();
      if (key === 'SOFT2') openApp('menu');
    } else {
      if (key === 'SOFT1' || key === 'EDIT') {
        const m = state.messages[state.msgIdx];
        openComposeSmsModal(m ? m.from.replace(/^To:\s*/, '') : '');
      } else if (key === 'SOFT2' || key === 'CLEAR' || key === 'OK') state.msgOpen = false;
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
          const n = state.notes[state.noteIdx];
          await N6600Storage.remove('notes', n.id);
          state.notes.splice(state.noteIdx, 1);
          state.noteIdx = Math.max(0, state.noteIdx - 1);
        }
      } else if (key === 'SOFT1') openAddNoteModal();
      if (key === 'SOFT2') openApp('menu');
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
    else if (key === 'LEFT') {
      state.camFacing = state.camFacing === 'environment' ? 'user' : 'environment';
      startCamera();
    }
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

  // RECORDER
  if (state.screen === 'recorder') {
    if (key === 'SOFT1' || key === '5') toggleRecording();
    else if (key === 'OK') {
      if (state.isRecording) toggleRecording();
      else playSelectedRecording();
    } else if (state.recordings.length && !state.isRecording) {
      if (key === 'UP') state.recIdx = (state.recIdx + state.recordings.length - 1) % state.recordings.length;
      else if (key === 'DOWN') state.recIdx = (state.recIdx + 1) % state.recordings.length;
      else if (key === 'CLEAR') {
        const r = state.recordings[state.recIdx];
        await N6600Storage.remove('recordings', r.id);
        state.recordings.splice(state.recIdx, 1);
        state.recIdx = Math.max(0, state.recIdx - 1);
      }
    }
    if (key === 'SOFT2') openApp('menu');
    return;
  }

  // FILE MGR
  if (state.screen === 'files') {
    if (key === 'SOFT1' || key === 'EDIT') { openFilePicker(); return; }
    if (state.packages.length) {
      if (key === 'UP') state.fileIdx = (state.fileIdx + state.packages.length - 1) % state.packages.length;
      else if (key === 'DOWN') state.fileIdx = (state.fileIdx + 1) % state.packages.length;
      else if (key === 'OK') openPackageInfoModal(state.packages[state.fileIdx]);
      else if (key === 'CLEAR') deletePackageById(state.packages[state.fileIdx].id);
    }
    if (key === 'SOFT2') openApp('menu');
    return;
  }

  // SNAKE EX
  if (state.screen === 'snake') {
    const sn = state.snake;
    if (key === 'SOFT2' || key === 'CLEAR') { openApp('menu'); return; }
    if (!sn.alive) {
      if (key === 'OK' || key === 'SOFT1' || key === '5') initSnake();
      return;
    }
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
    if (key === 'SOFT2') { openApp('menu'); return; }
    if (key === 'CLEAR') { state.calcExpr = '0'; state.calcAcc = null; state.calcOp = null; return; }
    if (key >= '0' && key <= '9') {
      if (state.calcExpr === '0' || state.calcReset) { state.calcExpr = key; state.calcReset = false; }
      else if (state.calcExpr.length < 10) state.calcExpr += key;
    } else if (key === 'STAR') {
      if (!state.calcExpr.includes('.')) state.calcExpr += '.';
    } else if (['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(key)) {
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

  // CLOCK
  if (state.screen === 'clock') {
    if (key === 'OK' || key === 'SOFT1') {
      state.alarmOn = !state.alarmOn;
      await N6600Storage.setKV('alarmOn', state.alarmOn);
    } else if (key === 'SOFT2' || key === 'CLEAR') openApp('menu');
    return;
  }

  // SETTINGS
  if (state.screen === 'settings') {
    if (key === 'UP') state.settingsIdx = (state.settingsIdx + 4) % 5;
    else if (key === 'DOWN') state.settingsIdx = (state.settingsIdx + 1) % 5;
    else if (key === 'OK' || key === 'SOFT1' || key === 'LEFT' || key === 'RIGHT') {
      if (state.settingsIdx === 0) {
        state.shell = state.shell === 'pearl' ? 'graphite' : 'pearl';
        await N6600Storage.setKV('shell', state.shell);
        applyShellUI();
      } else if (state.settingsIdx === 1) {
        const keys = Object.keys(S60_THEMES);
        state.theme = keys[(keys.indexOf(state.theme) + 1) % keys.length];
        await N6600Storage.setKV('theme', state.theme);
      } else if (state.settingsIdx === 2) {
        const profs = ['General', 'Silent', 'Vibrate'];
        state.profile = profs[(profs.indexOf(state.profile) + 1) % profs.length];
        await N6600Storage.setKV('profile', state.profile);
      } else if (state.settingsIdx === 3) {
        state.grid = !state.grid;
        await N6600Storage.setKV('grid', state.grid);
        applyShellUI();
      } else if (state.settingsIdx === 4) {
        state.sound = !state.sound;
        await N6600Storage.setKV('sound', state.sound);
      }
    } else if (key === 'SOFT2' || key === 'CLEAR') openApp('menu');
  }
}

// ---------- Bind Hardware Buttons, Joystick, Keyboard & Gamepad ----------
document.querySelectorAll('[data-key]').forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.classList.add('pressed');
    handleKey(btn.dataset.key);
  });
  const rel = () => btn.classList.remove('pressed');
  btn.addEventListener('pointerup', rel);
  btn.addEventListener('pointerleave', rel);
  btn.addEventListener('pointercancel', rel);
});

const joy = document.getElementById('joystick');
const joyCap = document.getElementById('joyCap');
let joyActive = false, joyLastDir = null, joyMoved = false;

function joyFromEvent(e) {
  const r = joy.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  const dist = Math.hypot(dx, dy);
  const clamp = dist > 15 ? 15 / dist : 1;
  joyCap.style.transform = `translate(${dx * clamp}px, ${dy * clamp}px)`;
  if (dist > 11) {
    joyMoved = true;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'RIGHT' : 'LEFT') : (dy > 0 ? 'DOWN' : 'UP');
    if (dir !== joyLastDir) { joyLastDir = dir; handleKey(dir); }
  }
}
joy.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  joy.setPointerCapture(e.pointerId);
  joyActive = true; joyLastDir = null; joyMoved = false;
  joyFromEvent(e);
});
joy.addEventListener('pointermove', (e) => { if (joyActive) joyFromEvent(e); });
const joyRelease = () => {
  if (!joyActive) return;
  joyActive = false;
  joyCap.style.transform = 'translate(0,0)';
  if (!joyMoved) handleKey('OK');
  joyLastDir = null;
};
joy.addEventListener('pointerup', joyRelease);
joy.addEventListener('pointercancel', joyRelease);

window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  const map = {
    ArrowUp:'UP', ArrowDown:'DOWN', ArrowLeft:'LEFT', ArrowRight:'RIGHT',
    Enter:'OK', ' ':'OK', Escape:'END', Backspace:'CLEAR',
    m:'MENU', M:'MENU', '[':'SOFT1', ']':'SOFT2', '*':'STAR', '#':'HASH'
  };
  if (map[e.key]) { e.preventDefault(); handleKey(map[e.key]); }
  else if (/^[0-9]$/.test(e.key)) { e.preventDefault(); handleKey(e.key); }
});

// Web Gamepad API polling
let padPrev = {};
function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads[0];
  if (gp) {
    const map = [
      [12, 'UP'], [13, 'DOWN'], [14, 'LEFT'], [15, 'RIGHT'],
      [0, 'OK'], [1, 'SOFT2'], [2, 'SOFT1'], [3, 'MENU']
    ];
    for (const [idx, key] of map) {
      const pressed = Boolean(gp.buttons[idx]?.pressed);
      if (pressed && !padPrev[idx]) handleKey(key);
      padPrev[idx] = pressed;
    }
  }
}

// ---------- Drawing Primitives ----------
function drawBg(th) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, th.bgTop);
  g.addColorStop(1, th.bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawStatusBar(th, title) {
  ctx.fillStyle = th.header;
  ctx.fillRect(0, 0, W, 22);
  for (let i = 0; i < 4; i++) {
    const bh = 3 + i * 2;
    ctx.fillStyle = '#fff';
    ctx.fillRect(5 + i * 4, 16 - bh, 3, bh);
  }
  ctx.fillStyle = th.headerText;
  ctx.font = 'bold 9.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, 11);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
  ctx.strokeRect(W - 21, 7, 14, 8);
  ctx.fillStyle = '#fff';
  ctx.fillRect(W - 7, 9, 2, 4);
  ctx.fillRect(W - 19, 9, 10, 4);
}

function drawSoftBar(th, left, right) {
  ctx.fillStyle = th.softBar;
  ctx.fillRect(0, H - 19, W, 19);
  ctx.fillStyle = th.softText;
  ctx.font = 'bold 9.5px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.fillText(left, 6, H - 9);
  ctx.textAlign = 'right'; ctx.fillText(right, W - 6, H - 9);
}

function drawIcon(type, cx, cy, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-14, -14, 28, 28, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-12, -12, 24, 9);
  ctx.fillStyle = '#fff';

  if (type === 'person') {
    ctx.beginPath(); ctx.arc(0, -4, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 8, 7, Math.PI, 0); ctx.fill();
  } else if (type === 'mail') {
    ctx.strokeRect(-8, -5, 16, 10);
    ctx.beginPath(); ctx.moveTo(-8, -5); ctx.lineTo(0, 1); ctx.lineTo(8, -5); ctx.stroke();
  } else if (type === 'cal') {
    ctx.fillRect(-7, -6, 14, 13);
    ctx.fillStyle = color; ctx.fillRect(-5, -2, 10, 7);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(new Date().getDate()), 0, 2);
  } else if (type === 'cam') {
    ctx.fillRect(-8, -4, 16, 10);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 1, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'pic') {
    ctx.strokeRect(-8, -6, 16, 12);
    ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(-1, -1); ctx.lineTo(3, 2); ctx.lineTo(6, -2); ctx.lineTo(6, 4); ctx.closePath(); ctx.fill();
  } else if (type === 'snake') {
    ctx.fillRect(-7, -5, 10, 3); ctx.fillRect(0, -5, 3, 8); ctx.fillRect(-4, 0, 7, 3); ctx.fillRect(-4, 0, 3, 6);
    ctx.fillStyle = '#ffe066'; ctx.fillRect(5, 4, 3, 3);
  } else if (type === 'mic') {
    ctx.beginPath(); ctx.roundRect(-3.5, -8, 7, 11, 3.5); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 1, 6, 0, Math.PI); ctx.stroke();
    ctx.fillRect(-1, 7, 2, 3);
  } else if (type === 'note') {
    ctx.fillRect(-6, -7, 12, 14);
    ctx.fillStyle = color; ctx.fillRect(-4, -3, 8, 1.5); ctx.fillRect(-4, 0, 8, 1.5); ctx.fillRect(-4, 3, 5, 1.5);
  } else if (type === 'calc') {
    ctx.strokeRect(-6, -8, 12, 16);
    ctx.fillRect(-4, -6, 8, 4);
    ctx.fillRect(-4, 0, 3, 2); ctx.fillRect(1, 0, 3, 2); ctx.fillRect(-4, 4, 3, 2); ctx.fillRect(1, 4, 3, 2);
  } else if (type === 'clock') {
    ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -4.5); ctx.moveTo(0, 0); ctx.lineTo(3.5, 1); ctx.stroke();
  } else if (type === 'folder') {
    ctx.fillRect(-8, -5, 7, 3); ctx.fillRect(-8, -3, 16, 10);
  } else if (type === 'gear') {
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.stroke();
    for (let a = 0; a < 8; a++) { ctx.save(); ctx.rotate(a * Math.PI / 4); ctx.fillRect(-1.5, -8.5, 3, 3); ctx.restore(); }
  }
  ctx.restore();
}

function wrapText(text, x, y, maxW, lh, maxLines = 8) {
  const words = String(text).split(' ');
  let line = '', lineCount = 0;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line.trim(), x, y);
      line = w + ' '; y += lh; lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else line = test;
  }
  ctx.fillText(line.trim(), x, y);
}

// ---------- Main Render Loop ----------
function render(now) {
  try {
    pollGamepad();
    const th = S60_THEMES[state.theme] || S60_THEMES.blue;
    ctx.clearRect(0, 0, W, H);

  if (state.screen === 'boot') {
    const t = (now - state.bootStart) / 1000;
    ctx.fillStyle = '#0c162b'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, t * 2);
    ctx.fillStyle = '#7bb4ff'; ctx.fillRect(36 + Math.max(0, (1 - t) * -28), 84, 44, 6);
    ctx.fillStyle = '#d7e8ff'; ctx.fillRect(96 - Math.max(0, (1 - t) * -28), 84, 44, 6);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NOKIA 6600', W / 2, 112);
    ctx.font = '9px monospace'; ctx.fillStyle = '#8db4e8';
    ctx.fillText('PWA · Offline S60v2', W / 2, 128);
    ctx.strokeStyle = '#4e78b0'; ctx.strokeRect(48, 144, 80, 6);
    ctx.fillStyle = '#7bb4ff'; ctx.fillRect(50, 146, Math.min(76, t * 44), 2);
    ctx.globalAlpha = 1;
    if (t > 1.8) openApp('home');
  }

  else if (state.screen === 'home') {
    const d = new Date();
    drawBg(th);
    drawStatusBar(th, state.profile);
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.beginPath(); ctx.ellipse(W / 2, 138, 118, 62, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.ink; ctx.font = 'bold 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NOKIA 6600 · READY', W / 2, 44);
    ctx.fillStyle = th.accent; ctx.font = 'bold 34px monospace';
    ctx.fillText(d.toTimeString().slice(0, 5), W / 2, 84);
    ctx.fillStyle = th.muted; ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.fillText(d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }), W / 2, 108);
    ctx.fillStyle = th.card; ctx.strokeStyle = th.line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(14, 124, 148, 48, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = th.ink; ctx.font = '8.5px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('▲ Camera    ▶ Calendar', 22, 140);
    ctx.fillText('◀ Inbox     ▼ Contacts', 22, 154);
    ctx.fillStyle = th.muted; ctx.font = '8px monospace';
    ctx.fillText(`Photos:${state.gallery.length}  Files:${state.packages.length}`, 22, 166);
    drawSoftBar(th, 'Menu', 'Names');
  }

  else if (state.screen === 'menu') {
    drawBg(th);
    const start = state.menuPage * 9;
    const pageItems = MENU_ITEMS.slice(start, start + 9);
    drawStatusBar(th, `Menu (${state.menuPage + 1}/2)`);
    pageItems.forEach((it, localIdx) => {
      const idx = start + localIdx;
      const col = localIdx % 3, row = Math.floor(localIdx / 3);
      const x = 10 + col * 52, y = 30 + row * 50;
      const sel = idx === state.menuIndex;
      if (sel) {
        ctx.fillStyle = th.accentLight; ctx.strokeStyle = th.accent; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(x + 2, y, 48, 47, 6); ctx.fill(); ctx.stroke();
      }
      drawIcon(it.icon, x + 26, y + 19, it.color);
      ctx.fillStyle = sel ? th.accent : th.ink;
      ctx.font = sel ? 'bold 8px system-ui, sans-serif' : '7.5px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.label, x + 26, y + 40);
    });
    drawSoftBar(th, 'Open', 'Back');
  }

  else if (state.screen === 'dialer') {
    drawBg(th); drawStatusBar(th, 'Telephone');
    ctx.fillStyle = th.card; ctx.strokeStyle = th.accent;
    ctx.fillRect(10, 44, W - 20, 44); ctx.strokeRect(10, 44, W - 20, 44);
    ctx.fillStyle = th.ink; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'right';
    ctx.fillText(state.dialText || '_', W - 16, 70);
    ctx.fillStyle = th.muted; ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.callStatus || 'Press Call to open iOS dialer', W / 2, 118);
    drawSoftBar(th, 'Call', 'Back');
  }

  else if (state.screen === 'contacts') {
    drawBg(th); drawStatusBar(th, `Contacts (${state.contacts.length})`);
    const visStart = Math.max(0, state.contactIdx - 4);
    state.contacts.slice(visStart, visStart + 5).forEach((c, i) => {
      const idx = visStart + i, y = 27 + i * 30, sel = idx === state.contactIdx;
      if (sel) { ctx.fillStyle = th.accent; ctx.fillRect(4, y, W - 8, 27); }
      ctx.fillStyle = sel ? '#fff' : th.ink; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(c.name.slice(0, 20), 10, y + 10);
      ctx.fillStyle = sel ? '#dceaff' : th.muted; ctx.font = '8px monospace';
      ctx.fillText(c.num, 10, y + 21);
    });
    if (!state.contacts.length) {
      ctx.fillStyle = th.muted; ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Empty. Press Add.', W / 2, 100);
    }
    drawSoftBar(th, 'Add', 'Back');
  }

  else if (state.screen === 'messages') {
    drawBg(th);
    if (!state.msgOpen) {
      drawStatusBar(th, `Inbox (${state.messages.length})`);
      const visStart = Math.max(0, state.msgIdx - 2);
      state.messages.slice(visStart, visStart + 3).forEach((m, i) => {
        const idx = visStart + i, y = 29 + i * 48, sel = idx === state.msgIdx;
        ctx.fillStyle = sel ? th.accent : th.card;
        ctx.fillRect(6, y, W - 12, 42); ctx.strokeStyle = th.line; ctx.strokeRect(6, y, W - 12, 42);
        ctx.fillStyle = sel ? '#fff' : th.ink; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(m.from.slice(0, 16), 12, y + 12);
        ctx.textAlign = 'right'; ctx.font = '8px monospace'; ctx.fillText(m.time, W - 12, y + 12);
        ctx.textAlign = 'left'; ctx.font = '8.5px system-ui, sans-serif';
        ctx.fillStyle = sel ? '#e3efff' : th.muted;
        ctx.fillText(m.body.slice(0, 26) + (m.body.length > 26 ? '…' : ''), 12, y + 29);
      });
      drawSoftBar(th, state.messages.length ? 'Open' : 'New', 'Back');
    } else {
      const m = state.messages[state.msgIdx];
      drawStatusBar(th, m ? m.from.slice(0, 16) : 'SMS');
      ctx.fillStyle = th.card; ctx.fillRect(8, 28, W - 16, 152);
      ctx.fillStyle = th.ink; ctx.font = '9.5px system-ui, sans-serif'; ctx.textAlign = 'left';
      if (m) wrapText(m.body, 14, 46, W - 28, 14, 9);
      drawSoftBar(th, 'Reply', 'Back');
    }
  }

  else if (state.screen === 'notes') {
    drawBg(th);
    if (!state.noteOpen) {
      drawStatusBar(th, `Notes (${state.notes.length})`);
      const visStart = Math.max(0, state.noteIdx - 3);
      state.notes.slice(visStart, visStart + 4).forEach((n, i) => {
        const idx = visStart + i, y = 29 + i * 36, sel = idx === state.noteIdx;
        ctx.fillStyle = sel ? th.accent : th.card;
        ctx.fillRect(6, y, W - 12, 31); ctx.strokeStyle = th.line; ctx.strokeRect(6, y, W - 12, 31);
        ctx.fillStyle = sel ? '#fff' : th.ink; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(n.title.slice(0, 18), 12, y + 12);
        ctx.fillStyle = sel ? '#dceaff' : th.muted; ctx.font = '8px monospace';
        ctx.fillText(n.time, 12, y + 23);
      });
      if (!state.notes.length) {
        ctx.fillStyle = th.muted; ctx.font = '9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Press Edit/New to add note', W / 2, 100);
      }
      drawSoftBar(th, state.notes.length ? 'Open' : 'New', 'Back');
    } else {
      const n = state.notes[state.noteIdx];
      drawStatusBar(th, n ? n.title.slice(0, 16) : 'Note');
      ctx.fillStyle = th.card; ctx.fillRect(8, 28, W - 16, 152);
      ctx.fillStyle = th.ink; ctx.font = '9.5px system-ui, sans-serif'; ctx.textAlign = 'left';
      if (n) wrapText(n.body, 14, 46, W - 28, 14, 9);
      drawSoftBar(th, 'New', 'Back');
    }
  }

  else if (state.screen === 'calendar') {
    const base = new Date();
    const view = new Date(base.getFullYear(), base.getMonth() + state.calOffset, 1);
    const firstDay = view.getDay();
    const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    drawBg(th);
    drawStatusBar(th, view.toLocaleString('en-GB', { month: 'short', year: 'numeric' }));
    ctx.fillStyle = th.muted; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ['S','M','T','W','T','F','S'].forEach((d, i) => ctx.fillText(d, 16 + i * 24, 34));
    for (let d = 1; d <= days; d++) {
      const slot = firstDay + d - 1, col = slot % 7, row = Math.floor(slot / 7);
      const x = 16 + col * 24, y = 52 + row * 22;
      const isToday = state.calOffset === 0 && d === base.getDate();
      if (isToday) { ctx.fillStyle = th.accent; ctx.fillRect(x - 9, y - 9, 18, 16); ctx.fillStyle = '#fff'; }
      else ctx.fillStyle = th.ink;
      ctx.font = isToday ? 'bold 9.5px monospace' : '9px monospace';
      ctx.fillText(String(d), x, y);
    }
    drawSoftBar(th, 'Today', 'Back');
  }

  else if (state.screen === 'camera') {
    if (state.camLive && camVideo.readyState >= 2) {
      const vw = camVideo.videoWidth || 640, vh = camVideo.videoHeight || 480;
      const z = state.camZoom;
      const cw = vw / z, ch = vh / z;
      ctx.drawImage(camVideo, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 22, W, H - 41);
    } else {
      const sec = now / 1000;
      const g = ctx.createLinearGradient(0, 22, 0, H - 19);
      g.addColorStop(0, '#1e3c72'); g.addColorStop(0.55, '#5989b8');
      g.addColorStop(0.56, '#2d5a3c'); g.addColorStop(1, '#1a3524');
      ctx.fillStyle = g; ctx.fillRect(0, 22, W, H - 41);
      ctx.fillStyle = 'rgba(255,244,190,0.9)';
      ctx.beginPath(); ctx.arc(132, 62, 10 + state.camZoom * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(((sec * 18) % 210) - 30, 48, 36, 10);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1;
    ctx.strokeRect(56, 80, 64, 48);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 22, W, 15);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'left';
    ctx.fillText(`${state.camZoom.toFixed(1)}×  ◀Flip`, 5, 32);
    ctx.textAlign = 'right'; ctx.fillText(`IMG:${state.gallery.length}`, W - 5, 32);
    if (state.camFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${state.camFlash})`;
      ctx.fillRect(0, 0, W, H);
      state.camFlash = Math.max(0, state.camFlash - 0.1);
    }
    drawStatusBar(th, state.camStatus);
    drawSoftBar(th, 'Shoot', 'Back');
  }

  else if (state.screen === 'gallery') {
    drawBg(th); drawStatusBar(th, `Gallery (${state.gallery.length})`);
    if (!state.gallery.length) {
      ctx.fillStyle = th.muted; ctx.font = '9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('No photos yet.', W / 2, 92);
      ctx.fillText('Open Camera & shoot!', W / 2, 108);
    } else {
      const p = state.gallery[state.galleryIdx];
      if (p._img && p._img.complete && p._img.naturalWidth > 0) {
        ctx.drawImage(p._img, 8, 30, W - 16, 120);
      } else {
        ctx.fillStyle = '#314968'; ctx.fillRect(8, 30, W - 16, 120);
      }
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(8, 30, W - 16, 120);
      ctx.fillStyle = th.ink; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`◄ ${state.galleryIdx + 1}/${state.gallery.length} · ${p.source} ►`, W / 2, 162);
      ctx.fillStyle = th.muted; ctx.font = '8px monospace';
      ctx.fillText('OK: Full View · C: Del', W / 2, 175);
    }
    drawSoftBar(th, 'Camera', 'Back');
  }

  else if (state.screen === 'recorder') {
    drawBg(th); drawStatusBar(th, state.isRecording ? '● REC' : 'Recorder');
    ctx.fillStyle = th.card; ctx.strokeStyle = state.isRecording ? '#cb3434' : th.line;
    ctx.fillRect(10, 30, W - 20, 44); ctx.strokeRect(10, 30, W - 20, 44);
    ctx.fillStyle = state.isRecording ? '#cb3434' : th.ink;
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    if (state.isRecording) {
      const sec = Math.floor((Date.now() - state.recStart) / 1000);
      ctx.fillText(`RECORDING ${sec}s`, W / 2, 54);
    } else {
      ctx.fillText(state.recPlaying ? 'PLAYING CLIP' : `CLIPS: ${state.recordings.length}`, W / 2, 54);
    }
    const visStart = Math.max(0, state.recIdx - 2);
    state.recordings.slice(visStart, visStart + 3).forEach((r, i) => {
      const idx = visStart + i, y = 84 + i * 28, sel = idx === state.recIdx;
      if (sel) { ctx.fillStyle = th.accent; ctx.fillRect(8, y, W - 16, 24); }
      ctx.fillStyle = sel ? '#fff' : th.ink; ctx.font = '9px monospace'; ctx.textAlign = 'left';
      ctx.fillText(`Clip ${idx + 1} (${r.time})`, 14, y + 14);
      ctx.textAlign = 'right'; ctx.fillText(`${r.durSec}s`, W - 14, y + 14);
    });
    drawSoftBar(th, state.isRecording ? 'Stop' : 'Record', 'Back');
  }

  else if (state.screen === 'files') {
    drawBg(th); drawStatusBar(th, `MMC E:\\ (${state.packages.length})`);
    if (!state.packages.length) {
      ctx.fillStyle = th.muted; ctx.font = '9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('No packages imported.', W / 2, 82);
      ctx.fillText('Tap Import for .JAR', W / 2, 98);
      ctx.fillText('.JAD .SIS .BLZ .ROM', W / 2, 114);
    } else {
      const visStart = Math.max(0, state.fileIdx - 4);
      state.packages.slice(visStart, visStart + 5).forEach((p, i) => {
        const idx = visStart + i, y = 27 + i * 30, sel = idx === state.fileIdx;
        if (sel) { ctx.fillStyle = th.accent; ctx.fillRect(4, y, W - 8, 27); }
        ctx.fillStyle = sel ? '#fff' : th.ink; ctx.font = 'bold 9px system-ui, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(p.name.slice(0, 22), 10, y + 10);
        ctx.fillStyle = sel ? '#dceaff' : th.muted; ctx.font = '8px monospace';
        ctx.fillText(`${p.type} · ${formatBytes(p.size)}`, 10, y + 21);
      });
    }
    drawSoftBar(th, 'Import', 'Back');
  }

  else if (state.screen === 'snake') {
    const sn = state.snake;
    ctx.fillStyle = '#14331d'; ctx.fillRect(0, 0, W, H);
    if (sn.alive && !sn.paused && now - sn.lastTick >= sn.speedMs) {
      sn.lastTick = now; sn.dir = sn.nextDir;
      const head = {
        x: (sn.body[0].x + sn.dir.x + sn.cols) % sn.cols,
        y: (sn.body[0].y + sn.dir.y + sn.rows) % sn.rows
      };
      if (sn.body.some((s) => s.x === head.x && s.y === head.y)) {
        sn.alive = false;
        playTone(150, 0.28, 'sawtooth', 0.06);
      } else {
        sn.body.unshift(head);
        if (head.x === sn.food.x && head.y === sn.food.y) {
          sn.score += 10;
          sn.speedMs = Math.max(65, sn.speedMs - 4);
          if (sn.score > state.snakeHigh) {
            state.snakeHigh = sn.score;
            N6600Storage.setKV('snakeHigh', state.snakeHigh);
          }
          playTone(880, 0.065, 'square', 0.045);
          spawnFood(sn);
        } else sn.body.pop();
      }
    }
    const ox = 8, oy = 32, cs = 10;
    ctx.fillStyle = '#9ec47c'; ctx.fillRect(ox, oy, sn.cols * cs, sn.rows * cs);
    ctx.strokeStyle = '#53733c'; ctx.lineWidth = 2; ctx.strokeRect(ox - 1, oy - 1, sn.cols * cs + 2, sn.rows * cs + 2);
    ctx.fillStyle = '#a81c1c'; ctx.fillRect(ox + sn.food.x * cs + 2, oy + sn.food.y * cs + 2, cs - 4, cs - 4);
    sn.body.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#0d2612' : '#1e4d23';
      ctx.fillRect(ox + seg.x * cs + 1, oy + seg.y * cs + 1, cs - 2, cs - 2);
    });
    drawStatusBar({ header: '#0c2413', headerText: '#d4ffb8' }, `SNAKE ${sn.score}  HI:${state.snakeHigh}`);
    if (!sn.alive) {
      ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(22, 74, W - 44, 54);
      ctx.fillStyle = '#ffe066'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', W / 2, 95);
      ctx.fillStyle = '#fff'; ctx.font = '9px monospace'; ctx.fillText('Press OK to Retry', W / 2, 114);
    } else if (sn.paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(38, 86, W - 76, 30);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, 102);
    }
    drawSoftBar({ softBar: '#0c2413', softText: '#d4ffb8' }, sn.alive ? (sn.paused ? 'Resume' : 'Pause') : 'Retry', 'Exit');
  }

  else if (state.screen === 'calc') {
    drawBg(th); drawStatusBar(th, 'Calculator');
    ctx.fillStyle = th.card; ctx.strokeStyle = th.accent;
    ctx.fillRect(10, 34, W - 20, 42); ctx.strokeRect(10, 34, W - 20, 42);
    ctx.fillStyle = th.muted; ctx.font = '9px monospace'; ctx.textAlign = 'left';
    ctx.fillText(state.calcAcc !== null ? `${state.calcAcc} ${state.calcOp}` : '', 16, 46);
    ctx.fillStyle = th.ink; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'right';
    ctx.fillText(state.calcExpr, W - 16, 66);
    ctx.fillStyle = th.muted; ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Joystick Operators:', W / 2, 98);
    ctx.fillStyle = th.ink; ctx.font = 'bold 11px monospace';
    ctx.fillText('▲ +   ▼ -', W / 2, 116);
    ctx.fillText('◀ ×   ▶ ÷', W / 2, 134);
    ctx.fillText('● =   * .   C clr', W / 2, 152);
    drawSoftBar(th, '=', 'Back');
  }

  else if (state.screen === 'clock') {
    const d = new Date();
    drawBg(th); drawStatusBar(th, 'Clock');
    const cx = W / 2, cy = 84, r = 42;
    ctx.fillStyle = th.card; ctx.strokeStyle = th.accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const sec = d.getSeconds(), min = d.getMinutes(), hr = d.getHours() % 12;
    const hand = (a, l, c, w) => {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); ctx.stroke();
    };
    hand(((hr + min / 60) / 12) * Math.PI * 2 - Math.PI / 2, 22, th.ink, 3);
    hand((min / 60) * Math.PI * 2 - Math.PI / 2, 32, th.ink, 2);
    hand((sec / 60) * Math.PI * 2 - Math.PI / 2, 36, '#cf3a3a', 1.2);
    ctx.fillStyle = th.accent; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
    ctx.fillText(d.toTimeString().slice(0, 8), W / 2, 146);
    ctx.fillStyle = state.alarmOn ? '#146b38' : th.muted; ctx.font = 'bold 9.5px system-ui, sans-serif';
    ctx.fillText(`Alarm ${state.alarmTime} · ${state.alarmOn ? 'ON' : 'OFF'}`, W / 2, 166);
    drawSoftBar(th, state.alarmOn ? 'Alarm Off' : 'Alarm On', 'Back');
  }

  else if (state.screen === 'settings') {
    drawBg(th); drawStatusBar(th, 'Settings');
    const rows = [
      ['Shell', state.shell === 'pearl' ? 'Pearl' : 'Graphite'],
      ['Theme', S60_THEMES[state.theme].name],
      ['Profile', state.profile],
      ['LCD Grid', state.grid ? 'ON' : 'OFF'],
      ['Sound', state.sound ? 'ON' : 'OFF']
    ];
    rows.forEach(([k, v], i) => {
      const y = 28 + i * 29, sel = i === state.settingsIdx;
      if (sel) { ctx.fillStyle = th.accent; ctx.fillRect(6, y, W - 12, 25); }
      ctx.fillStyle = sel ? '#fff' : th.ink; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(k, 12, y + 14);
      ctx.textAlign = 'right'; ctx.font = '9px monospace'; ctx.fillText(v, W - 12, y + 14);
    });
    drawSoftBar(th, 'Change', 'Back');
  }
  } catch (err) {
    console.error('N6600 render error:', err);
  }

  requestAnimationFrame(render);
}

applyShellUI();
requestAnimationFrame(render);
loadData();
