import SwiftUI
import UIKit

@MainActor
final class OrbitStore: ObservableObject {
    @Published var state = ObservationState()
    @Published var knobs = LabKnobs()
    @Published var chinese = Locale.preferredLanguages.first?.hasPrefix("zh") == true
    @Published var dark = true
    @Published var inUIKit = false

    func text(_ en: String, _ zh: String) -> String { chinese ? zh : en }
    var current: Target { state.target }
    var planned: Bool { state.plan.contains(current.id) }
    var planLabel: String { planned ? text("In plan", "已加入计划") : text("Add to plan", "加入计划") }
    var detailLabel: String { text("Details", "查看详情") }
    var date: String { text("Fri, Oct 16", "10 月 16 日 周五") }
    var note: String { chinese ? current.noteZH : current.note }
    var others: [Target] { Target.sky.filter { $0 != current } }
    var tabs: [String] { chinese ? ["探索", "星图", "收藏", "设置"] : ["Explore", "Sky Map", "Saved", "Settings"] }
    let icons = ["safari", "point.3.connected.trianglepath.dotted", "bookmark", "gearshape"]
}

extension UIColor {
    convenience init(rgb: Int) {
        self.init(red: CGFloat(rgb >> 16) / 255, green: CGFloat((rgb >> 8) & 255) / 255,
                  blue: CGFloat(rgb & 255) / 255, alpha: 1)
    }

    static func adaptive(_ night: Int, _ day: Int) -> UIColor {
        UIColor { UIColor(rgb: $0.userInterfaceStyle == .dark ? night : day) }
    }
    static let space = adaptive(0x040D1E, 0xF1F6FC)
    static let panel = adaptive(0x11213B, 0xFFFFFF)
    static let ink = adaptive(0xF5FAFF, 0x081B33)
    static let quiet = adaptive(0xB7CBE2, 0x435975)
    static let aurora = adaptive(0x8CF5DD, 0x00675E)
    static let frost = adaptive(0xABE3FC, 0x185880)
    static let onAurora = adaptive(0x04212A, 0xFFFFFF)
}
extension Color {
    static let space = Color(uiColor: .space)
    static let panel = Color(uiColor: .panel)
    static let ink = Color(uiColor: .ink)
    static let quiet = Color(uiColor: .quiet)
    static let aurora = Color(uiColor: .aurora)
    static let frost = Color(uiColor: .frost)
    static let onAurora = Color(uiColor: .onAurora)
}
