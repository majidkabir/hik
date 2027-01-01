import SwiftUI

/// What an open page says (watch/src/tonight.ts writes it, in his language).
struct Page: Decodable, Equatable {
    struct Press: Decodable, Equatable, Identifiable { let id, text: String; let big: Bool; var on: Bool? }
    struct Row: Decodable, Equatable, Identifiable { let id: String; let rank: Int; let name, metres: String; let me: Bool }
    struct Plate: Decodable, Equatable { let over: String; let name: [String]; let roll: Press; let small: String }
    var title, first, second: String?
    var walk: Press?
    var tabs: [Press]?
    var rows: [Row]?
    var switches: [Press]?
    var plate: Plate?
    var small: String?
    let end: [Press]
    var rtl: Bool?
}

/// The door plate the first time, and after that who is out tonight; and the settings.
struct Pages: View {
    let page: Page
    let press: (String) -> Void

    private static let ink = Color(red: 0.09, green: 0.07, blue: 0.12), paper = Color(red: 1, green: 0.95, blue: 0.77), night = Color(red: 0.1, green: 0.13, blue: 0.34), // the watch writes the time up there in white
         brass = Color(red: 0.95, green: 0.76, blue: 0.3), orange = Color(red: 1, green: 0.55, blue: 0.16)

    var body: some View {
        NavigationStack {
            words.environment(\.layoutDirection, page.rtl == true ? .rightToLeft : .leftToRight) // only the words: the button stands across from the clock, and that is the watch's own business
                .background(Pages.night.ignoresSafeArea())
                .toolbar { ToolbarItem(placement: .cancellationAction) { Button { press("back") } label: { Image(systemName: "chevron.backward") } } }
        }
    }

    private var words: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                if let title = page.title {
                    Text(title).font(.system(size: 19, weight: .black, design: .rounded))
                    if let first = page.first { Text(first).font(.system(size: 15, weight: .bold, design: .rounded)) }
                    if let second = page.second { Text(second).font(.system(size: 12, design: .rounded)).opacity(0.7) }
                    if let walk = page.walk { wide(walk) }
                    ForEach(page.switches ?? []) { b in
                        Toggle(b.text, isOn: Binding { b.on == true } set: { _ in press(b.id) }).font(.system(size: 15, weight: .bold, design: .rounded)).tint(Pages.orange)
                            .padding(.horizontal, 9).frame(minHeight: 38).background(Pages.paper.opacity(0.14), in: RoundedRectangle(cornerRadius: 9))
                        if b.id == "sound", b.on == true { Knob(keeps: false).frame(height: 40).frame(maxWidth: .infinity) } // a tap, and then the crown
                    }
                    if let tabs = page.tabs { HStack(spacing: 4) { ForEach(tabs, content: tab) } }
                    ForEach(page.rows ?? []) { row in
                        HStack(alignment: .firstTextBaseline, spacing: 5) {
                            Text("\(row.rank)").font(.system(size: 12, weight: .heavy, design: .rounded)).monospacedDigit().frame(minWidth: 16, alignment: .trailing)
                            Text(row.name).font(.system(size: 13, weight: row.me ? .heavy : .medium, design: .rounded)); Spacer(minLength: 2)
                            Text(row.metres).font(.system(size: 12, weight: .bold, design: .rounded)).monospacedDigit()
                        }
                        .foregroundStyle(row.me ? Pages.ink : Pages.paper).padding(.vertical, 4).padding(.horizontal, 5).background(row.me ? Pages.brass : .clear, in: RoundedRectangle(cornerRadius: 6)).accessibilityElement(children: .combine)
                    }
                    if page.plate != nil { Divider().padding(.vertical, 4) }
                }
                if let plate = page.plate {
                Text(plate.over).font(.system(size: 13, design: .rounded))
                Text(plate.name.joined(separator: "\n")).font(.system(size: 17, weight: .black, design: .rounded)).multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(8).foregroundStyle(Pages.ink)
                    .background(Pages.brass, in: RoundedRectangle(cornerRadius: 6)).overlay(RoundedRectangle(cornerRadius: 6).stroke(Pages.ink, lineWidth: 2))
                if page.title == nil { ForEach(page.end, content: wide) }
                wide(plate.roll)
                Text(plate.small).font(.system(size: 11, design: .rounded)).opacity(0.75)
                }
                if page.title != nil { ForEach(page.end, content: wide) }
                if let small = page.small { Text(small).font(.system(size: 11, design: .rounded)).opacity(0.75) }
            }
            .padding(.horizontal, 8).padding(.top, 2).padding(.bottom, 24)
        }
        .buttonStyle(.plain).foregroundStyle(Pages.paper)
    }

    private func wide(_ b: Page.Press) -> some View {
        Button { press(b.id) } label: { Text(b.text).font(.system(size: b.big ? 17 : 14, weight: .heavy, design: .rounded)).frame(maxWidth: .infinity, minHeight: b.big ? 40 : 34) }
            .foregroundStyle(b.big ? Pages.ink : Pages.paper).background(b.big ? Pages.orange : Pages.paper.opacity(0.14), in: RoundedRectangle(cornerRadius: 9))
    }

    private func tab(_ b: Page.Press) -> some View {
        Button { press(b.id) } label: { Text(b.text).font(.system(size: 11, weight: .bold, design: .rounded)).lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth: .infinity, minHeight: 28) }
            .foregroundStyle(b.on == true ? Pages.ink : Pages.paper).background(b.on == true ? Pages.paper : Pages.paper.opacity(0.14), in: RoundedRectangle(cornerRadius: 7)).accessibilityAddTraits(b.on == true ? .isSelected : [])
    }
}
