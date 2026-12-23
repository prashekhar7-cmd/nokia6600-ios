import Foundation

/// Common interface shared by both the Symbian S60v2 (EKA2L1) core and the J2ME MIDP 2.0 core.
protocol EmulatorCoreProtocol: AnyObject {
    var coreKind: ActiveCoreKind { get }
    var isRunning: Bool { get }
    var frameWidth: Int { get }
    var frameHeight: Int { get }

    func start(storageRoot: URL, useJIT: Bool)
    func stop()
    func pause()
    func resume()

    func sendKey(code: NokiaKeyCode, isDown: Bool)
    func installPackage(at url: URL) -> Result<String, Error>

    /// Returns a 176×208 RGBA8888 framebuffer snapshot for Metal presentation.
    func copyFramebufferRGBA() -> [UInt8]
}
