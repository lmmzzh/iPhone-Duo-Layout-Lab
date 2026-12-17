import SwiftUI

@main
struct DuoLayoutLabApp: App {
    var body: some Scene {
        WindowGroup { Catalog() }
    }
}

struct Lab: Identifiable, Codable {
    let id: Int
    let chapter: Int
    let en: String
    let zh: String
    let icon: String
    let goal: String
    let goalZH: String
    let steps: String
    let stepsZH: String
    let expect: String
    let expectZH: String

    static let all: [Lab] = {
        guard let url = Bundle.main.url(forResource: "labs", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let result = try? JSONDecoder().decode([Lab].self, from: data)
        else { return [] }
        return result
    }()
    var number: String { String(format: "%02d", id) }
}

struct Catalog: View {
    @StateObject private var store = OrbitStore()
    @State private var open: Lab?
    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 12) {
                    Button {
                        if let first = Lab.all.first {
                            store.knobs = LabKnobs()
                            open = first
                        }
                    } label: {
                        SkyPortrait(target: store.current, height: 200)
                            .overlay(alignment: .bottomLeading) {
                                Label("Orbit Notes", systemImage: "play.circle.fill").font(.title.bold())
                                    .foregroundStyle(.white).shadow(radius: 5).padding()
                            }
                    }.buttonStyle(.plain)
                    Text(store.text("Choose an implementation", "选择原生实现")).font(.headline)
                    FrameworkPicker(store: store)
                    ForEach(Lab.all) { lab in
                        Button {
                            store.knobs = LabKnobs()
                            if lab.id == 11 { store.state.path = [] }
                            open = lab
                        } label: {
                            HStack(alignment: .top, spacing: 14) {
                                Text(lab.number).font(.headline.monospacedDigit()).foregroundStyle(Color.aurora)
                                VStack(alignment: .leading, spacing: 6) {
                                    Text(store.text(lab.en, lab.zh)).font(.headline)
                                    Text(store.text(lab.goal, lab.goalZH)).font(.subheadline).foregroundStyle(Color.quiet)
                                }
                                Spacer()
                                Image(systemName: lab.icon).foregroundStyle(Color.aurora)
                            }.multilineTextAlignment(.leading).padding(16)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(Color.panel, in: RoundedRectangle(cornerRadius: 16))
                        }.buttonStyle(.plain)
                    }
                    if Lab.all.isEmpty { Text("Missing labs.json") }
                }.padding(16).frame(maxWidth: 750).frame(maxWidth: .infinity)
            }.background(Color.space)
                .navigationTitle("Duo Layout Lab")
                .toolbar {
                    Button(store.chinese ? "EN" : "中文") { store.chinese.toggle() }
                    Button { store.dark.toggle() } label: {
                        Image(systemName: store.dark ? "sun.max" : "moon")
                    }.accessibilityLabel(store.text("Change theme", "切换外观"))
                }
        }.foregroundStyle(Color.ink).tint(Color.aurora)
            .fullScreenCover(item: $open) { LabRoom(store: store, lab: $0) }
            .preferredColorScheme(store.dark ? .dark : .light)
    }
}

struct FrameworkPicker: View {
    @ObservedObject var store: OrbitStore
    var body: some View {
        Picker(store.text("Framework", "框架"), selection: $store.inUIKit) {
            Text("SwiftUI").tag(false)
            Text("UIKit").tag(true)
        }.pickerStyle(.segmented)
    }
}
