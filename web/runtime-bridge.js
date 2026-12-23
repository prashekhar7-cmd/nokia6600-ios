// Bridge between Nokia 6600 PWA shell and embedded J2ME (MyHoldFast/j2me-web)
// and optional Symbian S60v2 WASM (zixing131/EKA2L1-WEB).
const N6600Runtimes = (() => {
  const J2ME_DB = 'j2me-local';
  const J2ME_STORE = 'jars';
  let active = null; // null | 'j2me' | 'symbian'
  let frameEl = null;

  function openJ2MEDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(J2ME_DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(J2ME_STORE)) {
          req.result.createObjectStore(J2ME_STORE, { keyPath: 'file' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveJarForRunner(fileName, title, vendor, blob) {
    try {
      const db = await openJ2MEDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(J2ME_STORE, 'readwrite');
        tx.objectStore(J2ME_STORE).put({
          file: fileName,
          name: title || fileName.replace(/\.jar$/i, ''),
          vendor: vendor || '',
          data: blob,
          icon: null
        });
        tx.oncomplete = () => { db.close(); resolve(true); };
        tx.onerror = () => { db.close(); reject(tx.error); };
      });
    } catch (err) {
      console.warn('Could not sync JAR to j2me-local:', err);
      return false;
    }
  }

  async function removeJarFromRunner(fileName) {
    try {
      const db = await openJ2MEDB();
      await new Promise((resolve) => {
        const tx = db.transaction(J2ME_STORE, 'readwrite');
        tx.objectStore(J2ME_STORE).delete(fileName);
        tx.oncomplete = tx.onerror = tx.onabort = () => { db.close(); resolve(); };
      });
    } catch {}
  }

  function ensureFrame() {
    if (!frameEl) frameEl = document.getElementById('runtimeFrame');
    return frameEl;
  }

  function isActive() { return active !== null; }
  function getActive() { return active; }

  function setRuntimeChrome(on) {
    document.body.classList.toggle('runtime-active', on);
    const stopBtn = document.getElementById('stopRuntimeBtn');
    const optBtn = document.getElementById('optionsBtn');
    if (stopBtn) stopBtn.hidden = !on;
    if (optBtn) optBtn.hidden = on;
  }

  function jarScreen(pkg) {
    const match = (pkg.name || '').match(/(?:^|[^0-9])([0-9]{2,3})[xX]([0-9]{2,3})(?![0-9])/);
    return match ? match[1] + 'x' + match[2] : 'auto';
  }

  async function launchJar(pkg) {
    if (pkg.blob) {
      await saveJarForRunner(pkg.name, pkg.title, pkg.vendor, pkg.blob);
    }
    const f = ensureFrame();
    if (!f) return false;
    const url = `./j2me/main.html?jar=local:${encodeURIComponent(pkg.name)}&screen=${jarScreen(pkg)}&keypad=0&platform=nokia&scale=99&embed=1`;
    f.src = url;
    f.hidden = false;
    active = 'j2me';
    setRuntimeChrome(true);
    return true;
  }

  function openJarFullscreen(pkg) {
    const go = () => {
      window.open(`./j2me/main.html?jar=local:${encodeURIComponent(pkg.name)}&screen=${jarScreen(pkg)}&platform=nokia`, '_blank', 'noopener');
    };
    if (pkg.blob) saveJarForRunner(pkg.name, pkg.title, pkg.vendor, pkg.blob).then(go, go);
    else go();
  }

  async function checkSymbianAvailable() {
    try {
      const r = await fetch('./symbian/index.html', { method: 'HEAD', cache: 'no-store' });
      return r.ok;
    } catch {
      return false;
    }
  }

  async function launchSymbian(pkgId) {
    const ok = await checkSymbianAvailable();
    if (!ok) return false;
    const f = ensureFrame();
    if (!f) return false;
    const hash = pkgId ? '#' + encodeURIComponent(pkgId) : '';
    f.src = './symbian/index.html?embed=1' + hash;
    f.hidden = false;
    active = 'symbian';
    setRuntimeChrome(true);
    return true;
  }

  function stop() {
    const f = ensureFrame();
    if (f) {
      f.src = 'about:blank';
      f.hidden = true;
    }
    active = null;
    setRuntimeChrome(false);
  }

  function sendKey(key, down, repeat) {
    if (!active) return;
    const f = ensureFrame();
    if (!f || !f.contentWindow) return;
    f.contentWindow.postMessage({ type: 'n6600-key', key, down: Boolean(down), repeat: Boolean(repeat) }, '*');
  }

  return {
    saveJarForRunner, removeJarFromRunner,
    launchJar, openJarFullscreen,
    checkSymbianAvailable, launchSymbian,
    stop, sendKey, isActive, getActive
  };
})();
