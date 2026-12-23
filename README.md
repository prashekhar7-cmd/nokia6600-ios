# Nokia 6600 Emulator for iOS (iPhone 13 Pro Max)

Native SwiftUI + Metal + Objective-C++ emulator shell designed to recreate the full **Nokia 6600 (`NHL-10`, Symbian OS 7.0s / S60v2)** experience on **iPhone 13 Pro Max**.

## Highlights
- **Exact 6× integer display scaling**: `176 × 208 px` LCD renders at `352 × 416 pt` (`1056 × 1248 px @3x`) with zero blur, plus optional TFT LCD pixel-grid Metal shader.
- **Authentic Nokia 6600 egg shell**: Pearl White & Graphite finishes, draggable 5-way joystick, `CoreHaptics` clicks, soft keys, Call/End/Menu/Edit/C/CAM, and 4×3 numeric keypad.
- **Dual-core architecture**:
  - **Core A (`EKA2L1Bridge`)**: Symbian S60v2 / EKA1 (`NHL-10` ROM, `.sis`, `.app`, N-Gage `.blz`), JIT-less `dyncom` default + optional Dynarmic JIT toggle.
  - **Core B (`J2MEBridge`)**: Dedicated MIDP 2.0 / CLDC 1.1 runtime for `.jar` / `.jad` games.
- **iOS Bridges**: `AVAudioEngine` low-latency audio, `AVFoundation` VGA camera bridge, Files app `C:`/`E:` MMC card storage, and `GameController` Bluetooth gamepad support.
- **Automated macOS `.ipa` builds**: Push to GitHub → Actions runs XcodeGen + `xcodebuild` on `macos-latest` → download `Nokia6600-unsigned.ipa` and sideload with **SideStore** or **AltStore**.

## Repository Layout
- `prototype/index.html` — Interactive HTML5 prototype (Pearl/Graphite, S60v2 Menu, playable Snake EX, Camera, Calc, Clock, Settings)
- `project.yml` — XcodeGen spec (iOS 16.0+, `arm64`)
- `ios/` — SwiftUI shell, Metal shader pipeline, CoreHaptics, Audio, Camera, Storage, and Core bridges
- `.github/workflows/build-ios-ipa.yml` — Automated unsigned `.ipa` workflow
- `scripts/build_ios.sh` — Build + package script
- `scripts/build_deps_ios.sh` — Phase 2 EKA2L1 iOS cross-compile helper
- `docs/` — ROM guide and compatibility tracker

## Building Your First `.ipa`
1. Push this repo to your GitHub repository.
2. Open the **Actions** tab → **Build iOS IPA (Nokia 6600)** (runs automatically on push to `main`).
3. Download the `Nokia6600-unsigned-ipa` artifact and unzip to get `Nokia6600-unsigned.ipa`.
4. Import into **SideStore** or **AltStore** to install onto your iPhone 13 Pro Max.
