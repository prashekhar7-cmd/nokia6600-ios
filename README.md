# Nokia 6600 Emulator — Web App (PWA)

Install directly from Safari or Chrome with **zero sideloading, zero Apple ID, and zero 7-day expiry**.

Live URL: https://prashekhar7-cmd.github.io/nokia6600-ios/

## Install on iPhone 13 Pro Max
1. Open https://prashekhar7-cmd.github.io/nokia6600-ios/ in **Safari**.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch **Nokia 6600** full-screen from your Home Screen — works offline!

## What Works Right Now (`web/` — `v10`)
- **Authentic 2003 Nokia 6600 egg body**: curved two-tone silver/black SVG chassis, side wing keys (`CALL`, `MENU`, `EDIT`, `END`, `c`, `CAM`), trapezoid soft keys, smiling 4×3 arched keypad, and draggable chrome pebble 5-way joystick.
- **Razor-sharp 3× HiDPI TFT LCD** (`528×624` backing store for exact `176×208` logical pixels) with authentic **Nokia 6600 Classic S60v2 Menu & Folders** (`Tools`, `Extras`, `Connect.`, Grid ↔ List toggle).
- **Live Java J2ME MIDP 2.0 Runtime (`.jar`)**: embedded `MyHoldFast/j2me-web` runtime (`web/j2me/`, incl. `classes.jar` & `m3g.wasm`) inside the Nokia 6600 screen with MIDI/WAV/AMR audio, persistent RMS saves, and full keypad/joystick/keyboard forwarding.
  - Import your own `.jar`/`.jad` files via **+ Import** or **Options → + Install JAR/SIS**.
  - Or tap **Options → Try Test MIDlet** to load the built-in original `N6600KeyTest.jar` (2.1 KB).
- **Live Symbian S60v2 / N-Gage WASM Core (`web/symbian/`)**: built from [`zixing131/EKA2L1-WEB`](https://github.com/zixing131/EKA2L1-WEB) via `.github/workflows/build-eka2l1-wasm.yml` (`eka2l1.wasm` 13 MB + `eka2l1.data` 4.7 MB + `eka2l1.js` 328 KB), served with COOP/COEP headers via `web/sw.js` for `SharedArrayBuffer`/pthreads on GitHub Pages.
  - Tap **Options → Symbian S60v2** (or **App mgr. → Launch S60v2**) to import your own legally dumped `NHL-10` ROM/RPKG & `.sis`/`.blz` apps into browser IndexedDB.
- **Real Package Parser (`web/pkg-parser.js`)**: inspects `META-INF/MANIFEST.MF` inside `.jar`/`.jad` and parses Symbian `.sis`/`.sisx` headers (`UID1`–`UID3`, language/file counts, EKA1 Nokia 6600 compatibility).
- **Built-in S60v2 apps (offline IndexedDB)**: Contacts (`tel:`), Messaging (`sms:`), Log, Calendar, Camera (`getUserMedia`), Gallery, Recorder (`MediaRecorder`), RealOne, Snake EX, Notes, Calculator, Converter, Clock & Alarm, Settings, Profiles, Themes, File mgr., App mgr.

## Limitations
- **No copyrighted firmware or games are bundled** in this repo (bring your own `.jar`, `.sis`, or legally dumped `NHL-10` ROM).
- Hardware not exposed to browsers/iOS cannot be emulated: Infrared (IrDA), Classic Bluetooth OBEX/RFCOMM, and raw GSM baseband.

## Credits & Licenses
- Embedded J2ME runtime: [`MyHoldFast/j2me-web`](https://github.com/MyHoldFast/j2me-web) (Apache-2.0, see `web/j2me/LICENSE`).
- Optional Symbian S60v2 WASM core: [`zixing131/EKA2L1-WEB`](https://github.com/zixing131/EKA2L1-WEB) (AGPL-3.0).
- Original native SwiftUI/Metal iOS scaffold is preserved under `ios/` (manual workflow `build-ios-ipa.yml`).
