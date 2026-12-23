// Zero-dependency browser parser for J2ME (.jar / .jad) and Symbian (.sis / .sisx) packages.
// Reads real META-INF/MANIFEST.MF from .jar archives (using Web DecompressionStream)
// and real Symbian EPOC UID/version headers from .sis files.
const N6600PkgParser = (() => {
  const dec = new TextDecoder('utf-8', { fatal: false });

  function parseManifestText(text) {
    const out = {};
    const unfolded = text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
    for (const line of unfolded.split(/\r?\n/)) {
      const idx = line.indexOf(':');
      if (idx <= 0) continue;
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim();
      if (k) out[k] = v;
    }
    return out;
  }

  async function inflateRaw(u8) {
    if (typeof DecompressionStream === 'undefined') return null;
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(u8);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function readZipEntry(arrayBuffer, targetNameLower) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    let offset = 0;

    while (offset + 30 <= bytes.length) {
      const sig = view.getUint32(offset, true);
      if (sig !== 0x04034b50) break; // Local file header signature
      const method = view.getUint16(offset + 8, true);
      const compSize = view.getUint32(offset + 18, true);
      const nameLen = view.getUint16(offset + 26, true);
      const extraLen = view.getUint16(offset + 28, true);
      const nameStart = offset + 30;
      const nameEnd = nameStart + nameLen;
      const dataStart = nameEnd + extraLen;
      const fileName = dec.decode(bytes.subarray(nameStart, nameEnd));

      if (fileName.toLowerCase() === targetNameLower) {
        if (compSize === 0 && (view.getUint16(offset + 6, true) & 0x08)) {
          // Data descriptor present: local header has compSize=0, fall back to Central Directory
          break;
        }
        const comp = bytes.subarray(dataStart, dataStart + compSize);
        if (method === 0) return comp;
        if (method === 8) return await inflateRaw(comp);
        return null;
      }

      if (compSize === 0 && (view.getUint16(offset + 6, true) & 0x08)) {
        // Data descriptor fallback: bail gracefully
        break;
      }
      offset = dataStart + compSize;
    }
    return null;
  }

  // Also scan ZIP Central Directory when local headers have data descriptors (common in JARs!)
  async function readZipEntryViaCD(arrayBuffer, targetNameLower) {
    try {
      const direct = await readZipEntry(arrayBuffer, targetNameLower);
      if (direct) return direct;
    } catch {}

    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    let eocd = -1;
    const minOff = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return null;

    const cdCount = view.getUint16(eocd + 10, true);
    let ptr = view.getUint32(eocd + 16, true);
    for (let i = 0; i < cdCount && ptr + 46 <= bytes.length; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const method = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localOff = view.getUint32(ptr + 42, true);
      const name = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));

      if (name.toLowerCase() === targetNameLower && localOff + 30 <= bytes.length) {
        const lNameLen = view.getUint16(localOff + 26, true);
        const lExtraLen = view.getUint16(localOff + 28, true);
        const dataStart = localOff + 30 + lNameLen + lExtraLen;
        const comp = bytes.subarray(dataStart, dataStart + compSize);
        if (method === 0) return comp;
        if (method === 8) return await inflateRaw(comp);
        return null;
      }
      ptr += 46 + nameLen + extraLen + commentLen;
    }
    return null;
  }

  async function parsePackage(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const baseName = file.name.replace(/\.[^.]+$/, '');
    const meta = {
      title: baseName,
      vendor: 'Unknown',
      version: '1.0',
      profile: '',
      uid: '',
      compat: '',
      type: ({ jar: 'J2ME', jad: 'J2ME', sis: 'SIS', sisx: 'SISX', app: 'APP', blz: 'N-GAGE', rom: 'ROM', rpkg: 'ROM', zip: 'ARCHIVE', '7z': 'ARCHIVE', bin: 'BIN' })[ext] || 'FILE'
    };

    try {
      if (!['jar','jad','sis','sisx'].includes(ext)) return meta;
      const buf = await file.arrayBuffer();
      if (ext === 'jar') {
        const manifestBytes = await readZipEntryViaCD(buf, 'meta-inf/manifest.mf');
        if (manifestBytes) {
          const mf = parseManifestText(dec.decode(manifestBytes));
          if (mf['MIDlet-Name']) meta.title = mf['MIDlet-Name'];
          if (mf['MIDlet-Vendor']) meta.vendor = mf['MIDlet-Vendor'];
          if (mf['MIDlet-Version']) meta.version = mf['MIDlet-Version'];
          if (mf['MicroEdition-Profile']) meta.profile = mf['MicroEdition-Profile'];
          if (mf['MIDlet-1']) {
            const parts = mf['MIDlet-1'].split(',');
            if (parts[0] && !mf['MIDlet-Name']) meta.title = parts[0].trim();
          }
          meta.compat = meta.profile || 'MIDP 2.0';
        } else {
          meta.compat = 'MIDP (no manifest)';
        }
      } else if (ext === 'jad') {
        const mf = parseManifestText(dec.decode(new Uint8Array(buf)));
        if (mf['MIDlet-Name']) meta.title = mf['MIDlet-Name'];
        if (mf['MIDlet-Vendor']) meta.vendor = mf['MIDlet-Vendor'];
        if (mf['MIDlet-Version']) meta.version = mf['MIDlet-Version'];
        if (mf['MicroEdition-Profile']) meta.profile = mf['MicroEdition-Profile'];
        meta.compat = 'JAD Descriptor';
      } else if (ext === 'sis' || ext === 'sisx') {
        const view = new DataView(buf);
        meta.compat = 'Unknown or incomplete SIS header';
        meta.version = '—';
        if (buf.byteLength >= 36) {
          const uid1 = view.getUint32(0, true);
          const uid3 = view.getUint32(8, true);
          const classic = uid3 === 0x10000419;
          meta.uid = '0x' + (classic ? uid1 : uid3).toString(16).toUpperCase().padStart(8, '0');
          if (classic && buf.byteLength >= 68) {
            const langs = view.getUint16(18, true);
            const files = view.getUint16(20, true);
            const names = view.getUint32(64, true);
            if (!langs || names < 68 || names + langs * 8 > buf.byteLength) return meta;
            const length = view.getUint32(names, true);
            const start = view.getUint32(names + langs * 4, true);
            if (start + length > buf.byteLength) return meta;
            if (length && length <= 512) {
              const unicode = view.getUint16(36, true) & 1;
              meta.title = new TextDecoder(unicode ? 'utf-16le' : 'windows-1252')
                .decode(buf.slice(start, start + length)).trim() || baseName;
            }
            meta.type = 'SIS';
            meta.version = view.getUint16(40, true) + '.' + String(view.getUint16(42, true)).padStart(2, '0');
            meta.compat = 'EKA1 · legacy SIS (check device requirements)';
            meta.vendor = files + ' files · ' + langs + ' language(s)';
          } else if (uid1 === 0x10201a7a) {
            // EKA2 SISX (S60v3/v5 — NOT compatible with Nokia 6600!)
            meta.compat = 'S60v3/v5 SISX (needs v3)';
            meta.type = 'SISX';
          } else {
            meta.compat = 'Unknown SIS header';
          }
        }
      } else if (ext === 'blz') {
        meta.compat = 'N-Gage 1.0 (S60v1/v2)';
      } else if (ext === 'rom' || ext === 'rpkg') {
        meta.compat = 'Symbian Firmware Dump';
      }
    } catch (err) {
      meta.compat = 'Parse error';
    }
    return meta;
  }

  return { parsePackage, parseManifestText };
})();
