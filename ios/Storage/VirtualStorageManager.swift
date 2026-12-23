import Foundation

enum PackageType: String, Codable, Sendable {
    case sis = "Symbian (.sis)"
    case app = "Symbian (.app)"
    case blz = "N-Gage (.blz)"
    case jar = "J2ME (.jar)"
    case jad = "J2ME (.jad)"
    case rom = "Firmware / ROM"
    case unknown = "Unknown"

    var recommendedCore: ActiveCoreKind {
        switch self {
        case .jar, .jad: return .j2me
        default:         return .symbian
        }
    }
}

struct InstalledPackage: Identifiable, Hashable {
    let id = UUID()
    let name: String
    let url: URL
    let type: PackageType
    let sizeBytes: Int64
}

/// Manages the Nokia 6600 sandbox filesystem exposed to the iOS Files app:
/// - ROMs/       (user-supplied NHL-10 ROM + Z: dump)
/// - Drives/C/   (internal ~6 MB flash)
/// - Drives/E/   (virtual MMC card)
/// - Packages/   (imported .sis / .jar / .jad / .blz)
/// - Saves/      (J2ME RMS & state snapshots)
final class VirtualStorageManager: ObservableObject {
    @Published private(set) var packages: [InstalledPackage] = []
    @Published private(set) var hasROM: Bool = false

    let rootURL: URL
    let romsURL: URL
    let driveCURL: URL
    let driveEURL: URL
    let packagesURL: URL
    let savesURL: URL

    init() {
        let fm = FileManager.default
        let docs = fm.urls(for: .documentDirectory, in: .userDomainMask)[0]
        self.rootURL = docs.appendingPathComponent("Nokia6600", isDirectory: true)
        self.romsURL = rootURL.appendingPathComponent("ROMs", isDirectory: true)
        self.driveCURL = rootURL.appendingPathComponent("Drives/C", isDirectory: true)
        self.driveEURL = rootURL.appendingPathComponent("Drives/E", isDirectory: true)
        self.packagesURL = rootURL.appendingPathComponent("Packages", isDirectory: true)
        self.savesURL = rootURL.appendingPathComponent("Saves", isDirectory: true)

        createDirectoryTree()
        refresh()
    }

    private func createDirectoryTree() {
        let fm = FileManager.default
        let dirs = [
            romsURL,
            driveCURL.appendingPathComponent("System/Apps", isDirectory: true),
            driveEURL.appendingPathComponent("System/Apps", isDirectory: true),
            driveEURL.appendingPathComponent("Images", isDirectory: true),
            driveEURL.appendingPathComponent("Sounds", isDirectory: true),
            driveEURL.appendingPathComponent("Others", isDirectory: true),
            packagesURL,
            savesURL
        ]
        for dir in dirs {
            try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        }
    }

    func refresh() {
        let fm = FileManager.default
        let romFiles = (try? fm.contentsOfDirectory(at: romsURL, includingPropertiesForKeys: nil)) ?? []
        hasROM = romFiles.contains { url in
            let ext = url.pathExtension.lowercased()
            return ext == "rom" || ext == "zip" || ext == "rpkg" || ext == "7z" || ext == "bin"
        }

        let pkgFiles = (try? fm.contentsOfDirectory(at: packagesURL, includingPropertiesForKeys: [.fileSizeKey])) ?? []
        packages = pkgFiles
            .filter { !$0.lastPathComponent.hasPrefix(".") }
            .map { url in
                let vals = try? url.resourceValues(forKeys: [.fileSizeKey])
                return InstalledPackage(
                    name: url.deletingPathExtension().lastPathComponent,
                    url: url,
                    type: Self.classify(url: url),
                    sizeBytes: Int64(vals?.fileSize ?? 0)
                )
            }
            .sorted { $0.name.localizedCaseInsensitiveCompare($1.name) == .orderedAscending }
    }

    func importFile(from sourceURL: URL) throws -> URL {
        let accessed = sourceURL.startAccessingSecurityScopedResource()
        defer { if accessed { sourceURL.stopAccessingSecurityScopedResource() } }

        let type = Self.classify(url: sourceURL)
        let destFolder = (type == .rom) ? romsURL : packagesURL
        let destURL = destFolder.appendingPathComponent(sourceURL.lastPathComponent)

        let fm = FileManager.default
        if fm.fileExists(atPath: destURL.path) {
            try fm.removeItem(at: destURL)
        }
        try fm.copyItem(at: sourceURL, to: destURL)
        DispatchQueue.main.async { self.refresh() }
        return destURL
    }

    func deletePackage(_ pkg: InstalledPackage) {
        try? FileManager.default.removeItem(at: pkg.url)
        refresh()
    }

    static func classify(url: URL) -> PackageType {
        switch url.pathExtension.lowercased() {
        case "sis": return .sis
        case "app": return .app
        case "blz": return .blz
        case "jar": return .jar
        case "jad": return .jad
        case "rom", "rpkg", "bin", "zip", "7z": return .rom
        default:    return .unknown
        }
    }
}
