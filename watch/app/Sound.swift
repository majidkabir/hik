import AVFoundation

/// The way from watch/native/sound.c to the speaker. In silent mode the watch keeps it quiet by itself.
final class Sound: ObservableObject {
    /// 0 to 1, by the crown. Nothing at all is fine too.
    @Published var loud: Double { didSet { engine.mainMixerNode.outputVolume = Float(loud * loud); UserDefaults.standard.set(loud, forKey: Sound.kept) } }

    private static let kept = "loud"
    private let engine = AVAudioEngine(), queue = DispatchQueue(label: "Sound", qos: .userInitiated)
    private var ready = false, wanted = false, turn = 0 // turn: he may be back before the last sound of his leaving is over

    init() { loud = UserDefaults.standard.object(forKey: Sound.kept) as? Double ?? 1 }

    func start() { queue.async { self.turn += 1; self.wanted = true; self.begin() } }

    /// The game has said good night to it already: what is still to be heard takes a moment.
    func stop() {
        queue.async {
            self.turn += 1; self.wanted = false; let mine = self.turn
            self.queue.asyncAfter(deadline: .now() + 0.08) {
                guard mine == self.turn else { return } // somebody has started it again
                sound_on(0); self.engine.pause(); try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
            }
        }
    }

    /// May be called at any time. What fails is tried again a few times; until then he walks in silence.
    private func begin(tries: Int = 4) {
        guard wanted, prepare() else { return }
        do { try AVAudioSession.sharedInstance().setActive(true); if !engine.isRunning { try engine.start() }; sound_on(1) } catch {
            sound_on(0); print("HIK no sound:", error); let mine = turn
            if tries > 0 { queue.asyncAfter(deadline: .now() + 1) { if mine == self.turn { self.begin(tries: tries - 1) } } }
        }
    }

    private func prepare() -> Bool {
        if ready { return true }
        guard let file = Bundle.main.url(forResource: "sounds", withExtension: "bin"), sound_load(file.path) > 0, let format = AVAudioFormat(standardFormatWithSampleRate: Double(SOUND_RATE), channels: 2) else { return false }
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        let source = AVAudioSourceNode(format: format) { _, _, count, list in
            let ears = UnsafeMutableAudioBufferListPointer(list)
            if ears.count > 1, let l = ears[0].mData, let r = ears[1].mData { sound_render(l.assumingMemoryBound(to: Float.self), r.assumingMemoryBound(to: Float.self), Int32(count)) }
            return noErr
        }
        engine.attach(source); engine.connect(source, to: engine.mainMixerNode, format: format); engine.mainMixerNode.outputVolume = Float(loud * loud)
        let center = NotificationCenter.default
        // Headphones come and go, and so does a telephone call.
        center.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: nil) { [weak self] _ in self?.queue.async { self?.begin() } }
        center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: nil) { [weak self] note in
            if note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.ended.rawValue { self?.queue.async { self?.begin() } } else { sound_on(0) }
        }
        ready = true; return true
    }
}
