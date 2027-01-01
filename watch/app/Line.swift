import CryptoKit
import Foundation

/// What the game asks of the watch for tonight's street: a line to the scoreboard, and a secret key that never leaves the keychain.
/// Nothing in here decides anything. Who asks what, and when, is src/app/board.ts, as on the phone: not a word before he has said "That's me".
final class Line {
    private let lock = NSLock(), session: URLSession = { let c = URLSessionConfiguration.ephemeral; c.timeoutIntervalForRequest = 30; c.waitsForConnectivity = false; return URLSession(configuration: c) }()
    private var hik: OpaquePointer?, early: [(Int32, Int32, String)] = []
    private var mine: P256.Signing.PrivateKey?

    /// For hik_open. The answers to what it asks while it is being opened wait until `opened`.
    func outside() -> Outside {
        Outside(
            whom: Unmanaged.passUnretained(self).toOpaque(),
            send: { whom, id, url, body in if let whom, let url { Line.of(whom).send(id, String(cString: url), body.map { String(cString: $0) }) } },
            key: { whom, drop, out in
                guard let whom, let out else { return 0 }; let line = Line.of(whom); if drop != 0 { line.drop(); return 0 }
                let b = line.key().publicKey.x963Representation; guard b.count == 65 else { return 0 }; b.copyBytes(to: out, count: 65); return 1
            },
            sign: { whom, text, length, out in
                guard let whom, let text, let out, let s = try? Line.of(whom).key().signature(for: Data(bytes: text, count: length)) else { return 0 }
                let b = s.rawRepresentation; guard b.count == 64 else { return 0 }; b.copyBytes(to: out, count: 64); return 1
            })
    }

    func opened(_ it: OpaquePointer) { lock.withLock { hik = it; for (id, status, text) in early { hik_reply(it, id, status, text) }; early = [] } }
    /// Before the game is closed: what comes now comes too late.
    func closed() { lock.withLock { hik = nil; early = [] } }

    private static func of(_ whom: UnsafeMutableRawPointer) -> Line { Unmanaged<Line>.fromOpaque(whom).takeUnretainedValue() }

    private func send(_ id: Int32, _ url: String, _ body: String?) {
        guard let url = URL(string: url) else { answer(id, 0, ""); return }
        var ask = URLRequest(url: url); if let body { ask.httpMethod = "POST"; ask.httpBody = Data(body.utf8); ask.setValue("text/plain", forHTTPHeaderField: "content-type") }
        session.dataTask(with: ask) { [weak self] data, response, _ in self?.answer(id, Int32((response as? HTTPURLResponse)?.statusCode ?? 0), data.flatMap { String(data: $0, encoding: .utf8) } ?? "") }.resume()
    }

    private func answer(_ id: Int32, _ status: Int32, _ text: String) { lock.withLock { if let hik { hik_reply(hik, id, status, text) } else { early.append((id, status, text)) } } }

    // MARK: the key

    private static let place: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: "hik.board", kSecAttrAccount: "me"]

    /// Where the keychain says no it lasts until the app is closed, and he is somebody else the next time.
    private func key() -> P256.Signing.PrivateKey {
        if let mine { return mine }
        var found: CFTypeRef?
        if SecItemCopyMatching(Line.place.merging([kSecReturnData: true]) { a, _ in a } as CFDictionary, &found) == errSecSuccess, let data = found as? Data, let old = try? P256.Signing.PrivateKey(rawRepresentation: data) { mine = old; return old }
        let new = P256.Signing.PrivateKey(); mine = new
        SecItemDelete(Line.place as CFDictionary)
        SecItemAdd(Line.place.merging([kSecValueData: new.rawRepresentation, kSecAttrAccessible: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly]) { a, _ in a } as CFDictionary, nil)
        return new
    }

    private func drop() { mine = nil; SecItemDelete(Line.place as CFDictionary) }
}
