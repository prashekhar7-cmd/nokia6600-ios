import Foundation
import SwiftUI
import GameController

/// Central coordinator connecting the SwiftUI Nokia 6600 skin, Metal framebuffer,
/// CoreHaptics, AudioEngineBridge, VirtualStorageManager, Bluetooth controllers,
/// and dual emulation cores (EKA2L1 + J2ME).
final class EmulatorController: ObservableObject {
    @Published var shellStyle: ShellStyle = .pearl
    @Published var showPixelGrid: Bool = true
    @Published var soundEnabled: Bool = true {
        didSet { audio.isMuted = !soundEnabled }
    }
    @Published var hapticsEnabled: Bool = true {
        didSet { HapticsEngine.shared.isEnabled = hapticsEnabled }
    }
    @Published var cpuBackend: CPUBackendMode = .interpreter
    @Published var targetFPS: Int = 60
    @Published var activeCore: ActiveCoreKind = .symbian
    @Published var lastKeyLabel: String = "—"
    @Published var statusMessage: String = "Phase 1 Diagnostic Mode (Ready for NHL-10 ROM)"

    let storage = VirtualStorageManager()
    let audio = AudioEngineBridge()
    let camera = CameraBridge()

    private let symbianBridge = EKA2L1Bridge()
    private let j2meCore = J2MEBridge()
    private var frameScratch = [UInt8](repeating: 0, count: 176 * 208 * 4)

    var isSymbianLinked: Bool { symbianBridge.isCoreLinked }

    init() {
        _ = symbianBridge.start(withDataDirectory: storage.rootURL.path, useJIT: false)
        audio.start()
        setupGameControllers()
        refreshStatusBanner()
    }

    func refreshStatusBanner() {
        if symbianBridge.isCoreLinked {
            statusMessage = storage.hasROM ? "NHL-10 Ready · \(cpuBackend.rawValue)" : "Import NHL-10 ROM to boot S60v2"
        } else {
            statusMessage = "Diagnostic Shell · Link EKA2L1 for ROM boot"
        }
    }

    func handleKey(_ key: NokiaKeyCode, isDown: Bool) {
        if isDown {
            HapticsEngine.shared.keyTap(heavy: key == .ok || key == .call || key == .end)
            if soundEnabled && !symbianBridge.isCoreLinked {
                audio.playKeyClick()
            }
            lastKeyLabel = "\(key.rawValue) (\(key.symbianScanCode))"
        }

        switch activeCore {
        case .symbian:
            symbianBridge.sendScanCode(key.symbianScanCode, isDown: isDown)
        case .j2me:
            j2meCore.sendKey(code: key, isDown: isDown)
        }
    }

    func copyFramebuffer() -> [UInt8] {
        switch activeCore {
        case .symbian:
            frameScratch.withUnsafeMutableBytes { raw in
                if let ptr = raw.baseAddress?.assumingMemoryBound(to: UInt8.self) {
                    symbianBridge.copyRGBAFramebuffer(to: ptr, byteCount: UInt(raw.count))
                }
            }
            return frameScratch
        case .j2me:
            return j2meCore.copyFramebufferRGBA()
        }
    }

    func launchPackage(_ pkg: InstalledPackage) {
        activeCore = pkg.type.recommendedCore
        if activeCore == .symbian {
            do {
                try symbianBridge.installSIS(atPath: pkg.url.path)
                statusMessage = "Running \(pkg.name)"
            } catch {
                statusMessage = error.localizedDescription
            }
        } else {
            j2meCore.start(storageRoot: storage.rootURL, useJIT: false)
            switch j2meCore.installPackage(at: pkg.url) {
            case .success(let msg): statusMessage = msg
            case .failure(let err): statusMessage = err.localizedDescription
            }
        }
    }

    func switchCore(_ kind: ActiveCoreKind) {
        activeCore = kind
        refreshStatusBanner()
    }

    func restartSymbian() {
        symbianBridge.stop()
        _ = symbianBridge.start(
            withDataDirectory: storage.rootURL.path,
            useJIT: cpuBackend == .jit
        )
        refreshStatusBanner()
    }

    private func setupGameControllers() {
        NotificationCenter.default.addObserver(forName: .GCControllerDidConnect, object: nil, queue: .main) { [weak self] note in
            guard let controller = note.object as? GCController else { return }
            self?.bind(controller)
        }
        for controller in GCController.controllers() {
            bind(controller)
        }
    }

    private func bind(_ controller: GCController) {
        guard let gp = controller.extendedGamepad else { return }
        gp.dpad.up.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.up, isDown: p) }
        gp.dpad.down.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.down, isDown: p) }
        gp.dpad.left.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.left, isDown: p) }
        gp.dpad.right.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.right, isDown: p) }
        gp.buttonA.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.ok, isDown: p) }
        gp.buttonB.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.softRight, isDown: p) }
        gp.buttonX.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.softLeft, isDown: p) }
        gp.buttonY.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.menu, isDown: p) }
        gp.leftShoulder.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.call, isDown: p) }
        gp.rightShoulder.pressedChangedHandler = { [weak self] _, _, p in self?.handleKey(.end, isDown: p) }
    }
}
