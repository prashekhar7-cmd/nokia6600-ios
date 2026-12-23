import SwiftUI

struct SettingsView: View {
    @ObservedObject var controller: EmulatorController
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Form {
                Section("Hardware Shell & Display") {
                    Picker("Shell Finish", selection: $controller.shellStyle) {
                        ForEach(ShellStyle.allCases) { style in
                            Text(style.rawValue).tag(style)
                        }
                    }
                    Toggle("TFT LCD Pixel Grid", isOn: $controller.showPixelGrid)
                    Picker("Refresh Rate", selection: $controller.targetFPS) {
                        Text("30 Hz (Battery Saver)").tag(30)
                        Text("60 Hz (Recommended)").tag(60)
                    }
                }

                Section("Audio & Haptics") {
                    Toggle("Sound Output", isOn: $controller.soundEnabled)
                    Toggle("Key Click Haptics", isOn: $controller.hapticsEnabled)
                }

                Section("Emulation Core") {
                    Picker("Active Core", selection: Binding(
                        get: { controller.activeCore },
                        set: { controller.switchCore($0) }
                    )) {
                        Text("Symbian S60v2").tag(ActiveCoreKind.symbian)
                        Text("J2ME MIDP 2.0").tag(ActiveCoreKind.j2me)
                    }
                    Picker("Symbian CPU Backend", selection: $controller.cpuBackend) {
                        ForEach(CPUBackendMode.allCases) { mode in
                            Text(mode.rawValue).tag(mode)
                        }
                    }
                    Button("Restart Symbian Core") {
                        controller.restartSymbian()
                    }
                }

                Section("Diagnostics") {
                    LabeledContent("Target Device", value: "iPhone 13 Pro Max (6× exact)")
                    LabeledContent("LCD Resolution", value: "176 × 208 px → 352 × 416 pt")
                    LabeledContent("EKA2L1 Linked", value: controller.isSymbianLinked ? "Yes" : "Phase 1 Stub")
                    LabeledContent("Last Scan Code", value: controller.lastKeyLabel)
                }
            }
            .navigationTitle("Settings")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }
}
