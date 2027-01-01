import XCTest

/// A finger on a simulated watch. Everything else that is tested here asks the game itself, and then nobody notices that a finger lands next to where the game thinks it does.
final class Taps: XCTestCase {
    /// speaks: English, whatever the test before has chosen. Not when the language is what is tried.
    private func open(_ with: [String: String] = [:], speaks: Bool = true) -> XCUIApplication { let app = XCUIApplication(); if speaks { app.launchArguments = ["-language", "en"] }; app.launchEnvironment = with.merging(["HIK_TAPS": "1"]) { a, _ in a }; app.launch(); return app }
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

    private func fallen(speaks: Bool = true) -> XCUIApplication { let app = open(["HIK_BOT": "1", "HIK_DIST": "30", "HIK_SAYS": "tired"], speaks: speaks); sleep(20); return app }
    private func gear(_ app: XCUIApplication, _ name: String) {
        tap(app, -23, app.frame.height * 0.7143 - 27); let there = app.switches.firstMatch.waitForExistence(timeout: 6); keep(name); XCTAssertTrue(there, name)
        app.navigationBars.buttons.firstMatch.tap(); sleep(2); XCTAssertFalse(app.switches.firstMatch.exists)
    }
    private func sign(_ app: XCUIApplication, _ name: String) { tap(app, 50, app.frame.height * 0.2 + 13); let there = app.buttons["That's me"].waitForExistence(timeout: 6); keep(name); XCTAssertTrue(there, name) }

    func testTheGearAfterAFallTwice() { let app = fallen(); keep("fall"); gear(app, "gear-1"); gear(app, "gear-2") }
    func testTheSignAfterTheGear() { let app = fallen(); gear(app, "gear-3"); sign(app, "sign-after-gear") }

    /// Every one of these closes the game and opens another one.
    func testTheLanguages() {
        let app = fallen(speaks: false); tap(app, -23, app.frame.height * 0.7143 - 27); XCTAssertTrue(app.switches.firstMatch.waitForExistence(timeout: 6))
        for (n, (word, title)) in [("فارسی", "تنظیمات"), ("Dansk", "Indstillinger"), ("فارسی", "تنظیمات"), ("English", "Settings"), ("فارسی", "تنظیمات")].enumerated() {
            let b = app.buttons[word]; for _ in 0 ..< 6 where !b.isHittable { app.swipeUp(velocity: .slow) }
            b.tap(); XCTAssertTrue(app.staticTexts[title].waitForExistence(timeout: 12), "\(n) \(title)"); keep("language-\(n)"); XCTAssertEqual(app.state, .runningForeground)
        }
    }
}
