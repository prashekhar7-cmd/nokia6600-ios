// IndexedDB-backed virtual filesystem for Nokia 6600 PWA (C:/ internal + E:/ MMC)
const N6600Storage = (() => {
  const DB_NAME = 'Nokia6600DB';
  const DB_VERSION = 1;
  let dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          ['kv', 'contacts', 'messages', 'notes', 'gallery', 'recordings', 'packages'].forEach((store) => {
            if (!db.objectStoreNames.contains(store)) {
              db.createObjectStore(store, store === 'kv' ? { keyPath: 'key' } : { keyPath: 'id' });
            }
          });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } catch (err) {
        reject(err);
      }
    });
    return dbPromise;
  }

  async function tx(store, mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(store, mode);
      const os = transaction.objectStore(store);
      let req;
      try {
        req = fn(os);
      } catch (err) {
        reject(err);
        return;
      }
      transaction.oncomplete = () => {
        if (req instanceof IDBRequest) {
          resolve(req.result);
        } else {
          resolve(req);
        }
      };
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('IDB transaction aborted'));
    });
  }

  async function getKV(key, fallback = null) {
    try {
      const row = await tx('kv', 'readonly', (os) => os.get(key));
      return (row && typeof row === 'object' && 'value' in row && row.value !== undefined)
        ? row.value
        : fallback;
    } catch {
      return fallback;
    }
  }

  async function setKV(key, value) {
    try {
      return await tx('kv', 'readwrite', (os) => os.put({ key, value }));
    } catch {
      return null;
    }
  }

  async function getAll(store) {
    try {
      const rows = await tx(store, 'readonly', (os) => os.getAll());
      return Array.isArray(rows) ? rows : [];
    } catch {
      return [];
    }
  }

  async function put(store, item) {
    try {
      return await tx(store, 'readwrite', (os) => os.put(item));
    } catch {
      return null;
    }
  }

  async function remove(store, id) {
    try {
      return await tx(store, 'readwrite', (os) => os.delete(id));
    } catch {
      return null;
    }
  }

  async function seedIfEmpty() {
    const seeded = await getKV('seeded_v1', false);
    if (seeded) return;

    const contacts = [
      { id: 'c1', name: 'Mom',          num: '+91 98110 77231' },
      { id: 'c2', name: 'Arjun Mehta',  num: '+91 98201 44102' },
      { id: 'c3', name: 'Priya Nair',   num: '+91 97400 88219' },
      { id: 'c4', name: 'Nokia Club',   num: '1800 103 6600' },
      { id: 'c5', name: 'Sam (Gaming)', num: '+91 99002 15384' }
    ];
    for (const c of contacts) await put('contacts', c);

    const messages = [
      { id: 'm1', from: 'Nokia',  time: '09:00', dir: 'in', body: 'Welcome to Nokia 6600 Web Edition! All data stays offline on your phone.' },
      { id: 'm2', from: 'Arjun',  time: '12:41', dir: 'in', body: 'Try Camera and Recorder in Menu — they use your real lens and mic!' },
      { id: 'm3', from: 'Sam',    time: 'Mon',   dir: 'in', body: 'You can import .JAR / .JAD / .SIS / .BLZ files inside File Mgr.' }
    ];
    for (const m of messages) await put('messages', m);

    const notes = [
      { id: 'n1', title: 'Tips', time: 'Today', body: 'In Safari: Share -> Add to Home Screen to run full-screen with zero expiry.' }
    ];
    for (const n of notes) await put('notes', n);

    await setKV('seeded_v1', true);
  }

  async function exportSummary() {
    return {
      exportedAt: new Date().toISOString(),
      contacts: await getAll('contacts'),
      messages: await getAll('messages'),
      notes: await getAll('notes'),
      galleryCount: (await getAll('gallery')).length,
      recordingsCount: (await getAll('recordings')).length,
      packages: (await getAll('packages')).map((p) => ({ name: p.name, type: p.type, size: p.size }))
    };
  }

  return { open, getKV, setKV, getAll, put, remove, seedIfEmpty, exportSummary };
})();
