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

    var body: some View {
        ZStack(alignment: .topLeading) {
            Color.black
            if let picture = game.picture { Image(decorative: picture, scale: game.scale).resizable().interpolation(.none) }
            // Only while we are finding out how fast a watch is.
            VStack(alignment: .leading, spacing: 1) {
                Text(game.speed)
                if !game.report.isEmpty { Text(game.report) }
            }
            .font(.system(size: 9, design: .monospaced)).foregroundStyle(.black).padding(.horizontal, 3).background(.white.opacity(0.75)).padding(.leading, 24).padding(.top, 4)
        }
        .ignoresSafeArea()
        .contentShape(Rectangle())
        .gesture(DragGesture(minimumDistance: 0).onChanged { _ in game.held = true }.onEnded { _ in game.held = false })
        .accessibilityElement().accessibilityLabel("Hik").accessibilityAddTraits(.allowsDirectInteraction)
    }
}
