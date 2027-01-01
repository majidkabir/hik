import SwiftUI
import WatchKit

/// The game runs on a thread of its own, about 30 pictures a second, and hands each finished picture to the screen.
final class Game: ObservableObject {
    @Published private(set) var picture: CGImage?
    @Published private(set) var speed = ""
    /// The slowest moments of the walk, after a fall: one screenshot tells it all.
    @Published private(set) var report = ""
    let sound = Sound()
    let scale = WKInterfaceDevice.current().screenScale

    private static let kept = "progress", each = 1.0 / 30
    private static func now() -> Double { ProcessInfo.processInfo.systemUptime }
    private let size = WKInterfaceDevice.current().screenBounds.size
    private let state = NSCondition()
    private var _held = false, playing = false, started = false, waiting = false // waiting: the screen has not shown the last picture yet
    private var drew: [Double] = [], lastDraw = 0.0

    var held: Bool {
        get { state.withLock { _held } }
        set { state.withLock { _held = newValue } }
    }

    func play() {
        state.withLock { playing = true; state.broadcast() }
        guard (state.withLock { () -> Bool in defer { started = true }; return !started }) else { return }
        let thread = Thread { [weak self] in self?.run() }
        thread.stackSize = 4 << 20; thread.qualityOfService = .userInteractive; thread.name = "Hik"
        thread.start()
    }

    func rest() { state.withLock { playing = false; _held = false } }

    /// Everything the engine does happens on this thread. After a mistake he gets up and walks again, with what he had.
    private func run() {
        var falls = 0
        while falls < 5 { let from = Game.now(); walk(); sound.stop(); falls = Game.now() - from > 60 ? 1 : falls + 1; Thread.sleep(forTimeInterval: 1) }
        state.withLock { started = false } // the next time he is looked at, it is tried once more
    }

    /// Until something goes wrong.
    private func walk() {
        sound.start() // first of all, while the other core has nothing to do yet: a moment later it paints the street
        guard let file = Bundle.main.url(forResource: "hik", withExtension: "js"), let bundle = try? Data(contentsOf: file) else { return }
        let saved = UserDefaults.standard.string(forKey: Game.kept) ?? "", lang = String((Locale.preferredLanguages.first ?? "en").prefix(2)), given = ProcessInfo.processInfo.environment
        // A zero after the last byte: the engine wants to see one.
        let text = bundle + [0], far = Double(given["HIK_DIST"] ?? "") ?? 0, alone: Int32 = given["HIK_BOT"] == nil ? 0 : 1
        let made = text.withUnsafeBytes { hik_open($0.bindMemory(to: CChar.self).baseAddress, bundle.count, size.width, size.height, scale, Double(UInt32.random(in: 1 ... .max)), saved, lang, far, alone) }
        guard let hik = made else { say(String(cString: hik_error())); return }
        defer { hik_close(hik) }

        let me = Unmanaged.passUnretained(self).toOpaque()
        let shown: Shown = { whom, picture, ms in
            guard let whom, let picture else { return }
            Unmanaged<Game>.fromOpaque(whom).takeUnretainedValue().arrived(picture, ms)
        }
        var was = Game.now(), thought: [Double] = [], since = was, count = 0, slow: [(gap: Double, line: String)] = [], still = false
        while true {
            if !(state.withLock { playing }) {
                hik_away(hik); keep(hik, now: true); sound.stop()
                state.lock(); while !playing { state.wait() }; state.unlock()
                sound.start(); hik_back(hik); was = Game.now(); since = was; count = 0
            }
            let now = Game.now(), gap = (now - was) * 1000, down = held, felt = hik_frame(hik, now - was, down ? 1 : 0), think = (Game.now() - now) * 1000
            was = now
            if felt < 0 { say(String(cString: hik_error())); keep(hik); return }
            feel(felt)
            hik_show(hik, shown, me)
            if felt & 16 != 0 { keep(hik) }
            if down, !report.isEmpty { tell("") ; slow = [] }

            let drawing = state.withLock { lastDraw }
            if gap > 48, count > 0, !still { slow.append((gap, String(format: "%dm %.0f: %.0f+%.0f", hik_metres(hik), gap, before, drawing))) }
            before = think
            if felt & 32 != 0 {
                let worst = slow.sorted { $0.gap > $1.gap }.prefix(5).map(\.line)
                tell(([String(format: "b%@ slow: %d", Game.build, slow.count)] + worst).joined(separator: "\n"))
            }
            thought.append(think); count += 1
            if now - since > 1 {
                let t = thought.sorted(), d = state.withLock { drew.sorted() }
                if !d.isEmpty { say(String(format: "%.0f/s %.0f %.0f|%.0f %.0f ♪%d", Double(count) / (now - since), t[t.count / 2], t[t.count * 95 / 100], d[d.count / 2], d[d.count * 95 / 100], sound_busy())) }
                since = now; count = 0; if thought.count > 300 { thought.removeFirst(150) }
            }
            still = felt & 64 != 0
            let spare = Game.each * (still ? 2 : 1) - (Game.now() - now)
            if spare > 0.001 { Thread.sleep(forTimeInterval: spare) }
        }
    }

    private var before = 0.0 // ms he thought about the picture before this one: that is what made this one late
    private static let build = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "?"

    /// On the thread that draws.
    private func arrived(_ next: CGImage, _ ms: Double) {
        let free = state.withLock { () -> Bool in
            drew.append(ms); if drew.count > 300 { drew.removeFirst(150) }; lastDraw = ms
            if waiting { return false }; waiting = true; return true
        }
        if free { DispatchQueue.main.async { self.picture = next; self.state.withLock { self.waiting = false } } }
    }

    private func tell(_ lines: String) { if !lines.isEmpty { print("HIK", lines) }; DispatchQueue.main.async { self.report = lines } }
    private func say(_ line: String) { print("HIK", line); DispatchQueue.main.async { self.speed = line } }

    private let shelf = DispatchQueue(label: "Progress", qos: .utility) // one after the other: the newest is the last
    private var last = ""

    /// now: he is leaving, and nobody knows whether there is a later.
    private func keep(_ hik: OpaquePointer, now: Bool = false) {
        guard let text = hik_save(hik) else { return }
        let words = String(cString: text); free(text)
        if words != last { last = words; shelf.async { UserDefaults.standard.set(words, forKey: Game.kept) } } // not while he walks through a door
        if now { shelf.sync {} }
    }

    /// The bits of watch/src/main.ts. A watch taps the wrist, and one tap at a time.
    private func feel(_ bits: Int32) {
        let kind: WKHapticType? = bits & 4 != 0 ? .directionUp : bits & 2 != 0 ? .directionDown : bits & 1 != 0 ? .click : nil
        if let kind { DispatchQueue.main.async { WKInterfaceDevice.current().play(kind) } }
    }
}
