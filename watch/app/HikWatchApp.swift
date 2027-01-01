import SwiftUI

@main struct HikWatchApp: App {
    @StateObject private var game = Game()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            Street(game: game)
                .onChange(of: phase, initial: true) { _, now in if now == .active { game.play() } else { game.rest() } }
        }
    }
}

/// The whole screen is the street, and the whole screen is the button.
struct Street: View {
    @ObservedObject var game: Game
    @ObservedObject var sound: Sound
    @State private var turned: Date?

    init(game: Game) { self.game = game; sound = game.sound }

    var body: some View {
        if let page = game.page { Pages(page: page, press: game.press) } else { street }
    }

    private var street: some View {
        ZStack(alignment: .topLeading) {
            Color.black
            if let picture = game.picture { Image(decorative: picture, scale: game.scale).resizable().interpolation(.none) }
            // While the crown turns: how fast it is.
            if turned != nil { VStack(alignment: .leading, spacing: 1) {
                Text(game.speed)
                if !game.report.isEmpty { Text(game.report) }
            }
            .font(.system(size: 9, design: .monospaced)).foregroundStyle(.black).padding(.horizontal, 3).background(.white.opacity(0.75)).padding(.leading, 24).padding(.top, 4) }
        }
        .overlay(alignment: .bottomTrailing) { if turned != nil { Loud(how: sound.loud).padding(10) } }
        .ignoresSafeArea()
        .focusable()
        .digitalCrownRotation($sound.loud, from: 0, through: 1, by: 0.05, sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
        .onChange(of: sound.loud) { _, _ in turned = .now }
        .task(id: turned) { guard turned != nil else { return }; try? await Task.sleep(for: .seconds(3)); if !Task.isCancelled { turned = nil } }
        .contentShape(Rectangle())
        .gesture(DragGesture(minimumDistance: 0).onChanged { game.touch($0.startLocation) }.onEnded { _ in game.held = false })
        .accessibilityElement().accessibilityLabel("Hik").accessibilityAddTraits(.allowsDirectInteraction)
    }
}

/// The crown is how loud it is. Seen only while it turns.
struct Loud: View {
    let how: Double

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: how == 0 ? "speaker.slash.fill" : "speaker.wave.2.fill").font(.system(size: 11))
            Capsule().fill(.black.opacity(0.2)).frame(width: 44, height: 5).overlay(alignment: .leading) { Capsule().fill(.black).frame(width: 44 * how, height: 5) }
        }
        .foregroundStyle(.black).padding(.horizontal, 7).padding(.vertical, 5).background(.white.opacity(0.85), in: Capsule())
    }
}
