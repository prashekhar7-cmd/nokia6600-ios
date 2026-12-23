import Foundation
import CoreHaptics
import UIKit

/// Tactile Nokia 6600 keypad clicks and vibrator motor patterns using CoreHaptics.
final class HapticsEngine {
    static let shared = HapticsEngine()

    private var engine: CHHapticEngine?
    private let fallbackImpact = UIImpactFeedbackGenerator(style: .light)
    var isEnabled: Bool = true

    private init() {
        fallbackImpact.prepare()
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        engine = try? CHHapticEngine()
        engine?.isAutoShutdownEnabled = true
        try? engine?.start()
    }

    func keyTap(heavy: Bool = false) {
        guard isEnabled else { return }
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics, let engine else {
            fallbackImpact.impactOccurred(intensity: heavy ? 0.9 : 0.6)
            return
        }

        let intensity = CHHapticEventParameter(parameterID: .hapticIntensity, value: heavy ? 0.85 : 0.55)
        let sharpness = CHHapticEventParameter(parameterID: .hapticSharpness, value: heavy ? 0.7 : 0.85)
        let event = CHHapticEvent(eventType: .hapticTransient, parameters: [intensity, sharpness], relativeTime: 0)

        do {
            try engine.start()
            let pattern = try CHHapticPattern(events: [event], parameters: [])
            let player = try engine.makePlayer(with: pattern)
            try player.start(atTime: 0)
        } catch {
            fallbackImpact.impactOccurred()
        }
    }

    func vibrate(duration: TimeInterval = 0.25) {
        guard isEnabled, CHHapticEngine.capabilitiesForHardware().supportsHaptics, let engine else { return }
        let intensity = CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.9)
        let sharpness = CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.4)
        let event = CHHapticEvent(
            eventType: .hapticContinuous,
            parameters: [intensity, sharpness],
            relativeTime: 0,
            duration: duration
        )
        if let pattern = try? CHHapticPattern(events: [event], parameters: []),
           let player = try? engine.makePlayer(with: pattern) {
            try? engine.start()
            try? player.start(atTime: 0)
        }
    }
}
