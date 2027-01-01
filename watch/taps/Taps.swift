import XCTest

/// A finger on a simulated watch. Everything else that is tested here asks the game itself, and then nobody notices that a finger lands next to where the game thinks it does.
final class Taps: XCTestCase {
    private func open(_ with: [String: String] = [:]) -> XCUIApplication { let app = XCUIApplication(); app.launchEnvironment = with.merging(["HIK_TAPS": "1"]) { a, _ in a }; app.launch(); return app }
    /// x and y in points: from the left or the right, from the top or the bottom.
    private func tap(_ app: XCUIApplication, _ x: CGFloat, _ y: CGFloat) {
        let size = app.frame.size, to = CGVector(dx: x < 0 ? size.width + x : x, dy: y < 0 ? size.height + y : y)
        app.coordinate(withNormalizedOffset: .zero).withOffset(to).tap()
    }
    private func keep(_ name: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/hik-taps/\(name).png")) }

    func testTheGearAtTheDoor() {
        let app = open(); sleep(8); keep("door"); tap(app, -23, -29)
        XCTAssertTrue(app.switches.firstMatch.waitForExistence(timeout: 6)); keep("door-gear")
    }

    private func fallen() -> XCUIApplication { let app = open(["HIK_BOT": "1", "HIK_DIST": "30", "HIK_SAYS": "tired"]); sleep(20); return app }
    private func gear(_ app: XCUIApplication, _ name: String) {
        tap(app, -23, app.frame.height * 0.7143 - 27); let there = app.switches.firstMatch.waitForExistence(timeout: 6); keep(name); XCTAssertTrue(there, name)
        app.navigationBars.buttons.firstMatch.tap(); sleep(2); XCTAssertFalse(app.switches.firstMatch.exists)
    }
    private func sign(_ app: XCUIApplication, _ name: String) { tap(app, 50, 38); let there = app.buttons["That's me"].waitForExistence(timeout: 6); keep(name); XCTAssertTrue(there, name) }

    func testWhereTheSignCanBeHit() {
        let app = fallen(); var hit = ""
        for y in stride(from: CGFloat(26), through: 54, by: 4) { tap(app, 50, y); if app.buttons["That's me"].waitForExistence(timeout: 2.5) { hit = "\(y)"; break } }
        keep("sign"); XCTFail("HIT \(hit) of \(app.frame.size)")
    }
}
