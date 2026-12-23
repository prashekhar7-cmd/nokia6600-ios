import Foundation
import AVFoundation

/// Low-latency AVAudioEngine PCM output bridge for EKA2L1 (PCM/MIDI) and J2ME cores.
final class AudioEngineBridge {
    private let engine = AVAudioEngine()
    private let player = AVAudioPlayerNode()
    private let format: AVAudioFormat

    var isMuted: Bool = false {
        didSet { player.volume = isMuted ? 0.0 : 1.0 }
    }

    init(sampleRate: Double = 44_100, channels: AVAudioChannelCount = 2) {
        self.format = AVAudioFormat(standardFormatWithSampleRate: sampleRate, channels: channels)!
        engine.attach(player)
        engine.connect(player, to: engine.mainMixerNode, format: format)
        configureAudioSession()
    }

    private func configureAudioSession() {
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? session.setPreferredIOBufferDuration(0.012)
        try? session.setActive(true)
    }

    func start() {
        guard !engine.isRunning else { return }
        try? engine.start()
        if !player.isPlaying { player.play() }
    }

    func stop() {
        player.stop()
        engine.stop()
    }

    /// Enqueue interleaved Float32 stereo samples from emulator audio callbacks.
    func enqueue(samples: [Float]) {
        guard !isMuted, engine.isRunning, !samples.isEmpty else { return }
        let frameCount = AVAudioFrameCount(samples.count / Int(format.channelCount))
        guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: frameCount) else { return }
        buffer.frameLength = frameCount

        for ch in 0..<Int(format.channelCount) {
            if let dst = buffer.floatChannelData?[ch] {
                for i in 0..<Int(frameCount) {
                    dst[i] = samples[i * Int(format.channelCount) + ch]
                }
            }
        }
        player.scheduleBuffer(buffer, completionHandler: nil)
    }

    /// Plays a short crisp retro keypad tick when running without ROM audio active.
    func playKeyClick() {
        guard !isMuted else { return }
        start()
        let sr = format.sampleRate
        let count = Int(sr * 0.02)
        var interleaved = [Float](repeating: 0, count: count * 2)
        for i in 0..<count {
            let env = Float(1.0 - Double(i) / Double(count))
            let s = sinf(Float(2.0 * Double.pi * 1250.0 * Double(i) / sr)) * 0.14 * env
            interleaved[i * 2] = s
            interleaved[i * 2 + 1] = s
        }
        enqueue(samples: interleaved)
    }
}
