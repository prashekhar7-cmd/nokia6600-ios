import Foundation

/// Phase 3 J2ME MIDP 2.0 / CLDC 1.1 core adapter.
/// Handles classic Nokia 6600 .jar / .jad games separately from EKA2L1, because
/// EKA2L1's built-in J2ME runner only supports S60v1 / MIDP 1.0.
final class J2MEBridge: EmulatorCoreProtocol {
    let coreKind: ActiveCoreKind = .j2me
    let frameWidth = 176
    let frameHeight = 208

    private(set) var isRunning = false
    private var framebuffer: [UInt8]

    init() {
        self.framebuffer = [UInt8](repeating: 0, count: 176 * 208 * 4)
        renderPlaceholder()
    }

    func start(storageRoot: URL, useJIT: Bool) {
        isRunning = true
    }

    func stop() {
        isRunning = false
    }

    func pause() {}
    func resume() {}

    func sendKey(code: NokiaKeyCode, isDown: Bool) {
        // Phase 3: Forward code.j2meKeyCode to selected MIDP 2.0 Canvas VM.
    }

    func installPackage(at url: URL) -> Result<String, Error> {
        return .success("Staged J2ME package \(url.lastPathComponent) for Phase 3 MIDP 2.0 runtime.")
    }

    func copyFramebufferRGBA() -> [UInt8] {
        framebuffer
    }

    private func renderPlaceholder() {
        for y in 0..<frameHeight {
            for x in 0..<frameWidth {
                let idx = (y * frameWidth + x) * 4
                framebuffer[idx + 0] = 28
                framebuffer[idx + 1] = 44
                framebuffer[idx + 2] = 66
                framebuffer[idx + 3] = 255
            }
        }
    }
}
