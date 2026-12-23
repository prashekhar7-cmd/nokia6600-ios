# Nokia 6600 Emulator — Web App (PWA) for iPhone 13 Pro Max

Install directly from Safari with **zero sideloading, zero Apple ID, and zero 7-day expiry**.

## Install on iPhone 13 Pro Max
1. Open the deployed GitHub Pages URL in **Safari**: `https://prashekhar7-cmd.github.io/nokia6600-ios/`
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch **Nokia 6600** full-screen from your Home Screen — works offline!

*(First-time GitHub setup: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.)*

## What Works Right Now (`web/`)
- **Authentic Nokia 6600 shell**: Pearl White / Graphite finish, draggable 5-way joystick, numeric keypad, notch-safe full-screen portrait + split landscape game mode, TFT LCD pixel grid, and Web Audio clicks.
- **12 built-in S60v2 apps (persisted offline in IndexedDB)**:
  - **Contacts** (CRUD + iOS `tel:` handoff)
  - **Messaging** (Inbox + Compose + iOS `sms:` handoff)
  - **Calendar** (real month browser)
  - **Camera** (real `getUserMedia` rear/front VGA lens → capture to Gallery!)
  - **Gallery** (browse, zoom, download, delete real captured photos)
  - **Recorder** (real `MediaRecorder` voice clips + playback)
  - **Snake EX** (playable with persistent high score + Gamepad API support)
  - **Notes**, **Calculator**, **Clock & Alarm**, **Settings** (Shell, Theme, Profile, Grid, Sound)
  - **File Mgr** (import `.jar`, `.jad`, `.sis`, `.app`, `.blz`, `.rom` into IndexedDB)
- **Next Phases**:
  - **Phase 2**: Live **J2ME MIDP 2.0** (`.jar`/`.jad`) runtime via `j2me-web` / `freej2me-web`
  - **Phase 3**: Extra built-in games (Bounce-style, Ringtone Composer) & full MMC `.zip` backup
  - **Phase 4**: Experimental **Symbian S60v2** (`EKA2L1`) Emscripten WASM build

> The original native SwiftUI/Metal iOS scaffold is still preserved under `ios/` (manual workflow `build-ios-ipa.yml`).
