import SwiftUI
import WatchKit

/// The game runs on a thread of its own, about 30 pictures a second, and hands each finished picture to the screen.
final class Game: ObservableObject {
    @Published private(set) var picture: CGImage?
    @Published private(set) var speed = ""
    let scale = WKInterfaceDevice.current().screenScale

    private static let kept = "progress", each = 1.0 / 30
    private static func now() -> Double { ProcessInfo.processInfo.systemUptime }
    private let size = WKInterfaceDevice.current().screenBounds.size
    private let state = NSCondition()
    private var _held = false, playing = false, started = false, waiting = false // waiting: the screen has not shown the last picture yet

    var held: Bool {
        get { state.withLock { _held } }
        set { state.withLock { _held = newValue } }
    }

    func play() {
        state.withLock { playing = true; state.broadcast() }
        guard !started else { return }
        started = true
        let thread = Thread { [weak self] in self?.run() }
        thread.stackSize = 4 << 20; thread.qualityOfService = .userInteractive; thread.name = "Hik"
        thread.start()
    }

    func rest() { state.withLock { playing = false; _held = false } }

    /// Never comes back. Everything the engine does happens on this thread.
    private func run() {
        guard let file = Bundle.main.url(forResource: "hik", withExtension: "js"), let bundle = try? Data(contentsOf: file) else { return }
        let saved = UserDefaults.standard.string(forKey: Game.kept) ?? "", lang = String((Locale.preferredLanguages.first ?? "en").prefix(2)), given = ProcessInfo.processInfo.environment
        // A zero after the last byte: the engine wants to see one.
        let text = bundle + [0], far = Double(given["HIK_DIST"] ?? "") ?? 0, alone: Int32 = given["HIK_BOT"] == nil ? 0 : 1
        let made = text.withUnsafeBytes { hik_open($0.bindMemory(to: CChar.self).baseAddress, bundle.count, size.width, size.height, scale, Double(UInt32.random(in: 1 ... .max)), saved, lang, far, alone) }
        guard let hik = made else { say(String(cString: hik_error())); return }

        var last = Game.now(), work: [Double] = [], shown = last, count = 0
        while true {
            if !(state.withLock { playing }) {
                hik_away(hik); keep(hik)
                state.lock(); while !playing { state.wait() }; state.unlock()
                hik_back(hik); last = Game.now()
            }
            let now = Game.now(), felt = hik_frame(hik, now - last, held ? 1 : 0)
            last = now
            if felt < 0 { say(String(cString: hik_error())); return }
            feel(felt)
            if felt & 16 != 0 { keep(hik) }
            let next = hik_image(hik), took = Game.now() - now
            if !(state.withLock { waiting }) {
                state.withLock { waiting = true }
                DispatchQueue.main.async { self.picture = next; self.state.withLock { self.waiting = false } }
            }
            work.append(took * 1000); count += 1
            if now - shown > 1 {
                let sorted = work.sorted(), line = String(format: "%.0f/s %.0f %.0f ms", Double(count) / (now - shown), sorted[sorted.count / 2], sorted[sorted.count * 95 / 100])
                shown = now; count = 0; if work.count > 300 { work.removeFirst(150) }
                say(line)
            }
            let spare = Game.each - (Game.now() - now)
            if spare > 0.001 { Thread.sleep(forTimeInterval: spare) }
        }
    }

    private func say(_ line: String) { print("HIK", line); DispatchQueue.main.async { self.speed = line } }

    private func keep(_ hik: OpaquePointer) {
        guard let text = hik_save(hik) else { return }
        UserDefaults.standard.set(String(cString: text), forKey: Game.kept); free(text)
    }

    /// The bits of watch/src/main.ts. A watch taps the wrist, and one tap at a time.
    private func feel(_ bits: Int32) {
        let kind: WKHapticType? = bits & 4 != 0 ? .directionUp : bits & 2 != 0 ? .directionDown : bits & 1 != 0 ? .click : nil
        if let kind { DispatchQueue.main.async { WKInterfaceDevice.current().play(kind) } }
    }
}
