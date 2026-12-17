import SwiftUI

struct LabRoom: View {
    @ObservedObject var store: OrbitStore
    let lab: Lab
    @Environment(\.dismiss) private var dismiss
    @State private var tuning = false
    @State private var guide = false
    @Environment(\.dynamicTypeSize) private var systemSize

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                Button { dismiss() } label: { Image(systemName: "xmark").frame(width: 44, height: 44) }
                    .accessibilityLabel(store.text("Catalog", "目录"))
                Text(lab.number + " · " + (store.inUIKit ? "UIKit" : "SwiftUI"))
                    .font(.subheadline.bold()).minimumScaleFactor(0.75)
                Spacer()
                Button { guide = true } label: { Image(systemName: "book").frame(width: 44, height: 44) }
                    .accessibilityLabel(store.text("Chapter", "教程"))
                Button { tuning = true } label: { Image(systemName: "slider.horizontal.3").frame(width: 44, height: 44) }
                    .accessibilityLabel(store.text("Experiment settings", "实验参数"))
            }.padding(.horizontal, 8).background(Color.panel)
            GeometryReader { geo in
                Group {
                    if store.inUIKit {
                        UIKitScreen(store: store, lab: lab.id)
                            .id(store.knobs).id(store.chinese)
                    } else { scenario }
                }
                .dynamicTypeSize(store.knobs.large ? .accessibility2 : systemSize)
                .frame(width: geo.size.width, height: store.knobs.compact ? min(300, geo.size.height) : geo.size.height)
                .background(Color.space).clipped()
            }
        }
        .background(Color.panel).foregroundStyle(Color.ink).tint(Color.aurora)
        .preferredColorScheme(store.dark ? .dark : .light)
        .sheet(isPresented: $tuning) { LabSettings(store: store, lab: lab) }
        .sheet(isPresented: $guide) {
            NavigationStack {
                GuideReader(chapter: lab.chapter, lab: lab.id, chinese: store.chinese, kit: store.inUIKit)
                    .toolbar { Button(store.saveLabel) { guide = false } }
            }
        }
    }
    @ViewBuilder var scenario: some View {
        switch lab.id {
        case 1: ExploreView(store: store, experiment: true)
        case 2: RegionLab(store: store)
        case 3: DetailView(store: store)
        case 4, 5: OrbitTabs(store: store, custom: lab.id == 5)
        case 6: IntroductionView(store: store)
        case 7: SavedView(store: store)
        case 8: SettingsView(store: store)
        case 9: PlaceLauncher(store: store)
        case 10: MapView(store: store)
        case 11: RoutesView(store: store)
        default: MixedLab(store: store)
        }
    }
}

struct UIKitScreen: UIViewControllerRepresentable {
    let store: OrbitStore
    let lab: Int

    func makeUIViewController(context: Context) -> UIViewController {
        switch lab {
        case 1:
            let page = ExploreController(store)
            page.insetExperiment = true
            return page
        case 2: return RegionController(store)
        case 3: return makeDetails(store)
        case 4: return makeSystemTabs(store)
        case 5: return OrbitTabsController(store)
        case 6: return IntroductionController(store)
        case 7: return SavedController(store)
        case 8: return SettingsController(store)
        case 9: return PlaceLauncherController(store)
        case 10: return MapController(store)
        case 11: return makeRoutes(store)
        default: return makeMixed(store)
        }
    }
    func updateUIViewController(_ page: UIViewController, context: Context) {
        page.overrideUserInterfaceStyle = store.dark ? .dark : .light
    }
}

struct LabSettings: View {
    @ObservedObject var store: OrbitStore
    let lab: Lab
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Text(store.text(lab.goal, lab.goalZH)).font(.headline)
                    Text(store.text(lab.steps, lab.stepsZH))
                    Text(store.text(lab.expect, lab.expectZH)).foregroundStyle(.secondary)
                } header: { Text(store.text("Try this", "操作与预期")) }
                Section {
                    FrameworkPicker(store: store)
                    if [1, 2, 5, 7, 12].contains(lab.id) {
                        Toggle(store.text("Show fault", "显示错误实现"), isOn: $store.knobs.faulty)
                    }
                    if lab.id == 1 || lab.id == 12 {
                        let label = lab.id == 1 ? store.text("Left", "左边距") : store.text("Gutter", "页边距")
                        Text(label + " · \(Int(store.knobs.left)) pt")
                        Slider(value: $store.knobs.left, in: 0...76, step: 2).accessibilityLabel(label)
                    }
                    if lab.id == 1 {
                        Text(store.text("Right", "右边距") + " · \(Int(store.knobs.right)) pt")
                        Slider(value: $store.knobs.right, in: 0...76, step: 2)
                            .accessibilityLabel(store.text("Right", "右边距"))
                        let delta = (store.knobs.left - store.knobs.right) / 2
                        Text(store.text("Safe center shift", "安全区中心偏移") + " · \(Int(delta)) pt")
                            .font(.footnote.monospacedDigit())
                        Button(store.text("Swap edges", "互换左右")) {
                            let k = store.knobs
                            store.knobs.left = k.right
                            store.knobs.right = k.left
                        }
                    }
                    if lab.id == 2 {
                        Toggle(store.text("Simulated regions", "叠加模拟区域"), isOn: $store.knobs.synthetic)
                        if store.knobs.synthetic {
                            Picker(store.text("Shape", "区域类型"), selection: $store.knobs.region) {
                                Text(store.text("Lens", "摄像头")).tag(0)
                                Text(store.text("Fold", "折痕")).tag(1)
                                Text(store.text("Both", "同时")).tag(2)
                            }
                        }
                    }
                    if lab.id == 5 {
                        Toggle(store.text("Side rail", "侧栏"), isOn: $store.knobs.rail)
                        Toggle(store.text("Show bar", "显示导航"), isOn: $store.knobs.showBar)
                    }
                    if [6, 7, 8, 12].contains(lab.id) {
                        Toggle(store.text("Long copy", "长文案"), isOn: $store.knobs.longText)
                    }
                    Toggle(store.text("Short viewport", "短窗口"), isOn: $store.knobs.compact)
                    Toggle(store.text("Larger text", "大字号"), isOn: $store.knobs.large)
                    Toggle(store.text("Dark", "深色"), isOn: $store.dark)
                    Toggle("中文", isOn: $store.chinese)
                    Button(store.text("Reset parameters", "重置参数")) { store.knobs = LabKnobs() }
                }
            }.navigationTitle(store.text(lab.en, lab.zh)).navigationBarTitleDisplayMode(.inline)
                .toolbar { Button(store.saveLabel) { dismiss() } }
        }
    }
}
