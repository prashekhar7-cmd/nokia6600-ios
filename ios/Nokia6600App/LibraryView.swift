import SwiftUI
import UniformTypeIdentifiers

struct LibraryView: View {
    @ObservedObject var controller: EmulatorController
    @Environment(\.dismiss) private var dismiss
    @State private var showImporter = false
    @State private var importError: String?

    var body: some View {
        NavigationStack {
            List {
                Section("Firmware Status (NHL-10)") {
                    HStack {
                        Image(systemName: controller.storage.hasROM ? "checkmark.seal.fill" : "exclamationmark.triangle.fill")
                            .foregroundColor(controller.storage.hasROM ? .green : .orange)
                        VStack(alignment: .leading) {
                            Text(controller.storage.hasROM ? "Nokia 6600 ROM Detected" : "No NHL-10 ROM Imported")
                                .font(.subheadline.weight(.semibold))
                            Text("Drop your ROM + Z: dump into Files → On My iPhone → Nokia 6600 → ROMs")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                    }
                }

                Section("Installed Apps & Games (.sis / .jar / .blz)") {
                    if controller.storage.packages.isEmpty {
                        Text("No packages imported yet. Tap + to import .sis, .app, .blz, .jar, .jad, or NHL-10 ROM dumps.")
                            .font(.caption)
                            .foregroundColor(.secondary)
                    } else {
                        ForEach(controller.storage.packages) { pkg in
                            Button {
                                controller.launchPackage(pkg)
                                dismiss()
                            } label: {
                                HStack {
                                    Image(systemName: pkg.type.recommendedCore == .j2me ? "cup.and.saucer.fill" : "app.fill")
                                        .foregroundColor(pkg.type.recommendedCore == .j2me ? .orange : .blue)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(pkg.name).foregroundColor(.primary)
                                        Text("\(pkg.type.rawValue) · \(ByteCountFormatter.string(fromByteCount: pkg.sizeBytes, countStyle: .file))")
                                            .font(.caption)
                                            .foregroundColor(.secondary)
                                    }
                                    Spacer()
                                    Image(systemName: "play.fill").font(.caption).foregroundColor(.accentColor)
                                }
                            }
                        }
                        .onDelete { offsets in
                            for idx in offsets {
                                controller.storage.deletePackage(controller.storage.packages[idx])
                            }
                        }
                    }
                }
            }
            .navigationTitle("6600 Library")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Done") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showImporter = true } label: {
                        Image(systemName: "plus")
                    }
                }
            }
            .fileImporter(
                isPresented: $showImporter,
                allowedContentTypes: [.data, .archive, .zip, .item],
                allowsMultipleSelection: true
            ) { result in
                switch result {
                case .success(let urls):
                    for url in urls {
                        do { _ = try controller.storage.importFile(from: url) }
                        catch { importError = error.localizedDescription }
                    }
                    controller.refreshStatusBanner()
                case .failure(let err):
                    importError = err.localizedDescription
                }
            }
            .alert("Import Error", isPresented: Binding(
                get: { importError != nil },
                set: { if !$0 { importError = nil } }
            )) {
                Button("OK", role: .cancel) {}
            } message: {
                Text(importError ?? "")
            }
        }
    }
}
