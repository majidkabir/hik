import AVFoundation
import SwiftUI
import WatchKit

/// The way from watch/native/sound.c to the speaker. In silent mode the watch keeps it quiet by itself, unless somebody wants to hear him all the same.
final class Sound: ObservableObject {
    /// How loud the watch is, 0 to 1. It is the watch's own: the crown turns it (Knob), and nothing in here makes it less.
    @Published private(set) var loud = 1.0
    /// Also in silent mode: a switch in the settings.
    var aloud = UserDefaults.standard.bool(forKey: "aloud") { didSet { if aloud != oldValue { UserDefaults.standard.set(aloud, forKey: "aloud"); queue.async { self.again() } } } }

    private let engine = AVAudioEngine(), queue = DispatchQueue(label: "Sound", qos: .userInitiated)
    private var ready = false, wanted = false, turn = 0, seen: NSKeyValueObservation? // turn: he may be back before the last sound of his leaving is over

    init() {
        UserDefaults.standard.removeObject(forKey: "loud") // the game's own volume, which could stand at nothing and nobody saw it
        seen = AVAudioSession.sharedInstance().observe(\.outputVolume, options: [.initial, .new]) { [weak self] session, _ in let now = Double(session.outputVolume); DispatchQueue.main.async { self?.loud = now } }
    }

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

    private func category() { try? AVAudioSession.sharedInstance().setCategory(aloud ? .playback : .ambient, options: .mixWithOthers) }
    private func again() { guard ready else { return }; sound_on(0); engine.pause(); category(); begin() }

    private func prepare() -> Bool {
        if ready { return true }
        guard let file = Bundle.main.url(forResource: "sounds", withExtension: "bin"), sound_load(file.path) > 0, let format = AVAudioFormat(standardFormatWithSampleRate: Double(SOUND_RATE), channels: 2) else { return false }
        category()
        let source = AVAudioSourceNode(format: format) { _, _, count, list in
            let ears = UnsafeMutableAudioBufferListPointer(list)
            if ears.count > 1, let l = ears[0].mData, let r = ears[1].mData { sound_render(l.assumingMemoryBound(to: Float.self), r.assumingMemoryBound(to: Float.self), Int32(count)) }
            return noErr
        }
        engine.attach(source); engine.connect(source, to: engine.mainMixerNode, format: format)
        let center = NotificationCenter.default
        // Headphones come and go, and so does a telephone call.
        center.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: nil) { [weak self] _ in self?.queue.async { self?.begin() } }
        center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: nil) { [weak self] note in
            if note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.ended.rawValue { self?.queue.async { self?.begin() } } else { sound_on(0) }
        }
        ready = true; return true
    }
}

/// The watch's own volume knob. It has to be on the screen to get the crown, and it has to be asked again and again (nobody sees it on the street: there `Loud` says it).
struct Knob: WKInterfaceObjectRepresentable {
    let keeps: Bool // the crown

    final class Coordinator { var timer: Timer?; deinit { timer?.invalidate() } }
    func makeCoordinator() -> Coordinator { Coordinator() }
    func makeWKInterfaceObject(context: Context) -> WKInterfaceVolumeControl {
        let knob = WKInterfaceVolumeControl(origin: .local); knob.setTintColor(.orange)
        if keeps { knob.focus(); context.coordinator.timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak knob] _ in knob?.focus() } }
        return knob
    }
    func updateWKInterfaceObject(_ knob: WKInterfaceVolumeControl, context: Context) {}
    static func dismantleWKInterfaceObject(_ knob: WKInterfaceVolumeControl, coordinator: Coordinator) { coordinator.timer?.invalidate(); knob.resignFocus() }
}
