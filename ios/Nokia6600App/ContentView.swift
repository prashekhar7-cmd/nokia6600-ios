import SwiftUI

struct ContentView: View {
    @StateObject private var controller = EmulatorController()
    @State private var showLibrary = false
    @State private var showSettings = false

    var body: some View {
        PhoneShellView(
            controller: controller,
            onOpenLibrary: { showLibrary = true },
            onOpenSettings: { showSettings = true }
        )
        .preferredColorScheme(.dark)
        .sheet(isPresented: $showLibrary) {
            LibraryView(controller: controller)
        }
        .sheet(isPresented: $showSettings) {
            SettingsView(controller: controller)
        }
    }
}
