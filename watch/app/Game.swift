import SwiftUI
import WatchKit

/// The game runs on a thread of its own, about 30 pictures a second, and hands each finished picture to the screen.
final class Game: ObservableObject {
    @Published private(set) var picture: CGImage?
    /// Why there is no street, when there is none.
    @Published private(set) var trouble = ""
    /// The page that lies over the street, if one is open.
    @Published private(set) var page: Page?
    let sound = Sound()
    private let line = Line()
    let scale = WKInterfaceDevice.current().screenScale

    private static let kept = "progress", tongue = "language", each = 1.0 / 30
    private static func now() -> Double { ProcessInfo.processInfo.systemUptime }
    private let size = WKInterfaceDevice.current().screenBounds.size
    private let state = NSCondition()
    private var _held = false, _came = false, playing = false, started = false, waiting = false, _at = CGPoint.zero, said: [String] = [] // _came: and may have gone again before the next picture. waiting: the screen has not shown the last picture yet
    private var drew: [Double] = [], lastDraw = 0.0

    var held: Bool {
        get { state.withLock { _held } }
        set { state.withLock { _held = newValue } }
    }

    /// Where the finger came down: on the sign, perhaps.
    func touch(_ at: CGPoint) {
        let new = state.withLock { () -> Bool in if _held { return false }; _at = at; _held = true; _came = true; state.signal(); return true }
        if new, Game.tested { NSLog("HIK touch %.0f %.0f", at.x, at.y) }
    }
    private static let tested = ProcessInfo.processInfo.environment["HIK_TAPS"] != nil
    /// A button on the page.
    func press(_ what: String) { state.withLock { said.append(what); state.signal() } }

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
        while falls < 5 { let from = Game.now(); walk(); if anew { anew = false; continue }; sound.stop(); falls = Game.now() - from > 60 ? 1 : falls + 1; Thread.sleep(forTimeInterval: 1) }
        state.withLock { started = false } // the next time he is looked at, it is tried once more
    }

    /// Until something goes wrong.
    private func walk() {
        sound.start() // first of all, while the other core has nothing to do yet: a moment later it paints the street
        guard let file = Bundle.main.url(forResource: "hik", withExtension: "js"), let bundle = try? Data(contentsOf: file) else { return }
        let saved = UserDefaults.standard.string(forKey: Game.kept) ?? "", lang = UserDefaults.standard.string(forKey: Game.tongue) ?? String((Locale.preferredLanguages.first ?? "en").prefix(2)), given = ProcessInfo.processInfo.environment
        // A zero after the last byte: the engine wants to see one.
        var out = line.outside(); let text = bundle + [0], far = Double(given["HIK_DIST"] ?? "") ?? 0, alone: Int32 = given["HIK_BOT"] == nil ? 0 : 1
        let made = text.withUnsafeBytes { hik_open($0.bindMemory(to: CChar.self).baseAddress, bundle.count, size.width, size.height, scale, Double(UInt32.random(in: 1 ... .max)), saved, lang, far, alone, &out) }
        guard let hik = made else { fail(String(cString: hik_error())); return }
        line.opened(hik); DispatchQueue.main.async { self.trouble = "" }
        defer { line.closed(); hik_close(hik); show(nil) }
        if let first = given["HIK_SAYS"] { press(first) } // for the pictures

        let me = Unmanaged.passUnretained(self).toOpaque()
        let shown: Shown = { whom, picture, ms in
            guard let whom, let picture else { return }
            Unmanaged<Game>.fromOpaque(whom).takeUnretainedValue().arrived(picture, ms)
        }
        var was = Game.now(), thought: [Double] = [], since = was, count = 0, slow: [(gap: Double, line: String)] = [], still = false, paged = false, looked = 0.0
        while true {
            if !(state.withLock { playing }) {
                hik_away(hik); keep(hik, now: true); sound.stop()
                state.lock(); while !playing { state.wait() }; state.unlock()
                sound.start(); hik_back(hik); was = Game.now(); since = was; count = 0
            }
            let now = Game.now(), gap = (now - was) * 1000, (down, at, says) = state.withLock { () -> (Bool, CGPoint, [String]) in defer { said = []; _came = false }; return (_held || _came, _at, said) }
            for s in says { free(hik_ask(hik, s)) }
            let felt = hik_frame(hik, now - was, down ? 1 : 0, at.x, at.y)
            let think = (Game.now() - now) * 1000
            was = now
            if felt < 0 { fail(String(cString: hik_error())); keep(hik); return }
            feel(felt)
            if felt & 256 != 0 { // another language: everything that is written is written again, and he is at his door
                if let text = hik_ask(hik, "language") { UserDefaults.standard.set(String(cString: text), forKey: Game.tongue); free(text) }
                keep(hik, now: true); anew = true; press("settings"); return // back on the page where he was
            }
            if felt & 128 != 0 { // a page is open, and the street waits
                if !paged || !says.isEmpty || now - looked > 0.25, let text = hik_ask(hik, "page") { looked = now; show(String(cString: text)); free(text) }
                if !paged { held = false } // the finger that opened it is the page's now
                paged = true; count = 0; since = now; if felt & 16 != 0 { keep(hik) }
                Thread.sleep(forTimeInterval: 1.0 / 20); continue
            }
            if paged { paged = false; show(nil) }
            hik_show(hik, shown, me)
            if felt & 16 != 0 { keep(hik) }
            if down { slow = [] }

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
                if !d.isEmpty { tell(String(format: "%.0f/s %.0f %.0f|%.0f %.0f ♪%d", Double(count) / (now - since), t[t.count / 2], t[t.count * 95 / 100], d[d.count / 2], d[d.count * 95 / 100], sound_busy())) }
                since = now; count = 0; if thought.count > 300 { thought.removeFirst(150) }
            }
            // Every picture costs battery. Where nothing moves fewer will do, and a finger is answered at once all the same.
            let calm = felt & (64 | 512); still = calm != 0
            let each = max(ProcessInfo.processInfo.isLowPowerModeEnabled ? 1.0 / 20 : Game.each, calm == 64 | 512 ? 1.0 / 10 : calm == 64 ? 1.0 / 12 : calm == 512 ? 1.0 / 20 : 0), spare = each - (Game.now() - now)
            if spare > 0.001 {
                if still { state.withLock { if !_came, said.isEmpty, playing { _ = state.wait(until: Date(timeIntervalSinceNow: spare)) } } } else { Thread.sleep(forTimeInterval: spare) }
            }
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

    private var anew = false
    private var words = ""
    private func show(_ text: String?) {
        guard (text ?? "") != words else { return }; words = text ?? ""
        let next = text.flatMap { try? JSONDecoder().decode(Page.self, from: Data($0.utf8)) }
        DispatchQueue.main.async { self.page = next; if let aloud = next?.switches?.first(where: { $0.id == "aloud" })?.on { self.sound.aloud = aloud } }
    }

    // For the log: how fast it is, and after a fall the slowest moments of the walk.
    private func tell(_ lines: String) { print("HIK", lines) }
    private func fail(_ why: String) { print("HIK", why); DispatchQueue.main.async { self.trouble = why } }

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
