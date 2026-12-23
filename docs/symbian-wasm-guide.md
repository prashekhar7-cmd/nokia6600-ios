# Running Real Symbian S60v2 (`.sis` / `NHL-10` ROM) in the Browser

Our Nokia 6600 web app integrates two real open-source emulation engines:

1. **Java ME (`.jar` / `.jad`) — Live Now!**
   - Powered by [`MyHoldFast/j2me-web`](https://github.com/MyHoldFast/j2me-web) (Apache-2.0, bundled under `web/j2me/`).
   - Runs 100% client-side in Safari & Chrome with 2D, 3D M3G (WASM), MIDI/WAV/MP3/AMR audio, Nokia key codes, and persistent IndexedDB saves.
   - Tap **`+ Import`** or **`Menu → App mgr. → Install`** → pick any `.jar` → tap **`▶ Play`**.

2. **Symbian OS 7.0s / S60v2 (`.sis` / `.blz` / `NHL-10` ROM) — `EKA2L1-WEB` (AGPL-3.0)**
   - Powered by [`zixing131/EKA2L1-WEB`](https://github.com/zixing131/EKA2L1-WEB) (Emscripten WebAssembly build of EKA2L1).
   - Because compiling EKA2L1 C++20 + deps to WASM takes ~15 minutes, it lives in the manual workflow `.github/workflows/build-eka2l1-wasm.yml`:
     1. Open **Actions → Build EKA2L1 Symbian WASM (S60v2 / N-Gage)** → **Run workflow**.
     2. Download `eka2l1-symbian-wasm`.
     3. Place its contents into `web/symbian/` (and add `coi-serviceworker.js` for `SharedArrayBuffer` / COOP+COEP headers required by `USE_PTHREADS=1` on GitHub Pages).
     4. Push to `main` — **`App mgr. → Launch S60v2`** automatically detects `./symbian/index.html` and boots your user-supplied `NHL-10` ROM and `.sis` apps!

> **License note:** `MyHoldFast/j2me-web` is Apache-2.0 (`web/j2me/LICENSE`). `zixing131/EKA2L1-WEB` is AGPL-3.0 — keep source open if deploying publicly. Never commit copyrighted Nokia ROM dumps or commercial `.sis`/`.jar` files.
