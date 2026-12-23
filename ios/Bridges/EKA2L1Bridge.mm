#import "EKA2L1Bridge.h"
#include <vector>
#include <mutex>
#include <cmath>
#include <cstring>
#include <algorithm>

static constexpr int kLCDWidth = 176;
static constexpr int kLCDHeight = 208;

@implementation EKA2L1Bridge {
    std::mutex _fbMutex;
    std::vector<uint8_t> _rgba;
    BOOL _running;
    BOOL _paused;
    BOOL _useJIT;
    int _cursorX;
    int _cursorY;
    int32_t _lastScanCode;
    uint32_t _tick;
}

- (instancetype)init {
    self = [super init];
    if (self) {
        _rgba.assign(kLCDWidth * kLCDHeight * 4, 0);
        _running = NO;
        _paused = NO;
        _useJIT = NO;
        _cursorX = kLCDWidth / 2;
        _cursorY = kLCDHeight / 2 + 12;
        _lastScanCode = 0;
        _tick = 0;
        [self renderStandbyFrame];
    }
    return self;
}

- (BOOL)isCoreLinked {
#if EKA2L1_ENABLED
    return YES;
#else
    return NO;
#endif
}

- (BOOL)isRunning { return _running; }
- (NSInteger)frameWidth { return kLCDWidth; }
- (NSInteger)frameHeight { return kLCDHeight; }

- (BOOL)startWithDataDirectory:(NSString *)dataDir useJIT:(BOOL)useJIT {
    _useJIT = useJIT;
#if EKA2L1_ENABLED
    // Phase 2 integration point:
    // Initialize eka2l1::system with dataDir, select NHL-10 (S60v2 / EKA1),
    // choose CPU backend (useJIT ? dynarmic : dyncom), and start worker thread.
#endif
    _running = YES;
    _paused = NO;
    return YES;
}

- (void)stop {
    _running = NO;
    _paused = NO;
}

- (void)pause { _paused = YES; }
- (void)resume { _paused = NO; }

- (void)sendScanCode:(int32_t)scanCode isDown:(BOOL)isDown {
    _lastScanCode = scanCode;
#if EKA2L1_ENABLED
    // Phase 2 integration point:
    // Forward scanCode down/up to EKA2L1 window_server / input handler.
#else
    if (!isDown) return;
    std::lock_guard<std::mutex> lock(_fbMutex);
    switch (scanCode) {
        case 14: _cursorX = std::max(14, _cursorX - 10); break; // Left
        case 15: _cursorX = std::min(kLCDWidth - 14, _cursorX + 10); break; // Right
        case 16: _cursorY = std::max(34, _cursorY - 10); break; // Up
        case 17: _cursorY = std::min(kLCDHeight - 30, _cursorY + 10); break; // Down
        case 167: // OK center reset
            _cursorX = kLCDWidth / 2;
            _cursorY = kLCDHeight / 2 + 12;
            break;
        default: break;
    }
#endif
}

- (BOOL)installSISAtPath:(NSString *)sisPath error:(NSError **)error {
#if EKA2L1_ENABLED
    // Phase 2 integration point:
    // Route to EKA2L1 package manager install_package(sisPath, drive_e).
    return YES;
#else
    if (error) {
        *error = [NSError errorWithDomain:@"com.local.nokia6600"
                                     code:1001
                                 userInfo:@{NSLocalizedDescriptionKey: @"SIS package staged in Packages/. Link EKA2L1 core (Phase 2) to execute."}];
    }
    return NO;
#endif
}

- (void)renderStandbyFrame {
    // Classic S60v2 blue gradient + subtle pixel grid test target + interactive joystick cursor.
    _tick++;
    for (int y = 0; y < kLCDHeight; ++y) {
        const float t = static_cast<float>(y) / static_cast<float>(kLCDHeight - 1);
        for (int x = 0; x < kLCDWidth; ++x) {
            uint8_t r = static_cast<uint8_t>(204 - t * 65);
            uint8_t g = static_cast<uint8_t>(226 - t * 50);
            uint8_t b = static_cast<uint8_t>(252 - t * 24);

            // Top S60 header bar
            if (y < 22) { r = 27; g = 74; b = 143; }
            // Bottom S60 soft-key bar
            else if (y >= kLCDHeight - 19) { r = 32; g = 79; b = 150; }
            // Centered test bezel frame confirming exact 176x208 bounds
            else if ((y == 32 || y == kLCDHeight - 28) && x >= 10 && x < kLCDWidth - 10) {
                r = 24; g = 75; b = 150;
            } else if ((x == 10 || x == kLCDWidth - 11) && y >= 32 && y <= kLCDHeight - 28) {
                r = 24; g = 75; b = 150;
            }

            // Signal bars (top left)
            for (int i = 0; i < 4; ++i) {
                int bx = 6 + i * 4;
                int bh = 3 + i * 2;
                if (x >= bx && x < bx + 3 && y >= (17 - bh) && y < 17) {
                    r = 255; g = 255; b = 255;
                }
            }

            // Battery icon (top right)
            if (x >= kLCDWidth - 21 && x <= kLCDWidth - 7 && (y == 7 || y == 14)) { r = 255; g = 255; b = 255; }
            if ((x == kLCDWidth - 21 || x == kLCDWidth - 7) && y >= 7 && y <= 14) { r = 255; g = 255; b = 255; }
            if (x >= kLCDWidth - 19 && x <= kLCDWidth - 10 && y >= 9 && y <= 12) { r = 180; g = 255; b = 190; }

            // Interactive pulsing dot driven by 5-way joystick
            int dx = x - _cursorX;
            int dy = y - _cursorY;
            int distSq = dx * dx + dy * dy;
            int pulse = 38 + static_cast<int>(12.0f * std::sinf(_tick * 0.12f));
            if (distSq <= pulse) {
                r = 24; g = 75; b = 150;
            } else if (distSq <= pulse + 22) {
                r = 255; g = 255; b = 255;
            }

            // Key-pressed indicator LED inside header bar
            if (_lastScanCode > 0 && x >= kLCDWidth / 2 - 4 && x <= kLCDWidth / 2 + 4 && y >= 8 && y <= 14) {
                r = 120; g = 245; b = 160;
            }

            size_t idx = static_cast<size_t>((y * kLCDWidth + x) * 4);
            _rgba[idx + 0] = r;
            _rgba[idx + 1] = g;
            _rgba[idx + 2] = b;
            _rgba[idx + 3] = 255;
        }
    }
}

- (void)copyRGBAFramebufferTo:(uint8_t *)destination byteCount:(NSUInteger)byteCount {
    std::lock_guard<std::mutex> lock(_fbMutex);
#if !EKA2L1_ENABLED
    if (!_paused) {
        [self renderStandbyFrame];
    }
#endif
    const NSUInteger copySize = std::min<NSUInteger>(byteCount, _rgba.size());
    std::memcpy(destination, _rgba.data(), copySize);
}

@end
