#if canImport(CoreGraphics)
import CoreGraphics
#endif
import Foundation

struct Target: Identifiable, Equatable, Hashable {
    let id: String
    let name: String
    let time: String
    let note: String
    let noteZH: String

    static let sky = [
        Target(id: "aster", name: "Aster Vale", time: "20:10",
               note: "Look for the bright arc above the western ridge. Follow the pale ring past the shadow to see where it crosses the amber bands.",
               noteZH: "向西侧山脊上方寻找亮弧。沿浅色光环越过阴影，观察它与琥珀色云带的交点。"),
        Target(id: "lyra", name: "Lyra Drift", time: "21:45",
               note: "Start at the blue core. Trace the faint thread curling toward the upper left, then rest your eyes and check the dark lanes.",
               noteZH: "从蓝色核心找起，沿微弱的光丝向左上方观察。稍作休息，再辨认深色的尘埃带。"),
        Target(id: "ember", name: "Ember Arc", time: "23:20",
               note: "Follow the boundary between day and night. Low light reveals the edges of the craters along the moon’s northern limb.",
               noteZH: "沿明暗交界线移动视线。低角度的光照勾勒出这颗卫星北侧的环形山边缘。")
    ]
}

struct ObservationState: Equatable {
    var target = Target.sky[0]
    var plan: Set<String> = []
    var tab = 0
    var query = ""
    var site = "Cedar Ridge"
    var pendingSite = "Cedar Ridge"
    var wantsFocus = false
    var anchor = ReadingAnchor(id: "r01", fraction: 0)
    var map = SkyViewport()
    var path: [String] = []
    var notifications = false

    static let locations = ["Cedar Ridge", "Cedar Lake", "East Summit", "Juniper Field", "Quiet Bay", "River Bend"]
    var locations: [String] {
        Self.locations.filter { query.isEmpty || $0.localizedCaseInsensitiveContains(query) }
    }
    mutating func togglePlan() {
        let id = target.id
        if !plan.insert(id).inserted { plan.remove(id) }
    }
}

struct ReadingAnchor: Equatable {
    var id: String
    var fraction: CGFloat
    init(id: String, fraction: CGFloat) {
        self.id = id
        self.fraction = min(1, max(0, fraction))
    }
    func y(in row: CGRect, maximum: CGFloat) -> CGFloat {
        min(max(0, row.minY + fraction * row.height), max(0, maximum))
    }
}

struct SkyViewport: Equatable {
    var point = CGPoint(x: 0.5, y: 0.5)
    var scale: CGFloat = 1
    var automatic = true
    mutating func zoom(to value: CGFloat) {
        automatic = false
        scale = max(1, min(4, value))
    }
    mutating func move(to next: CGPoint) {
        automatic = false
        point.x = min(1, max(0, next.x))
        point.y = min(1, max(0, next.y))
    }
    func offset(for size: CGSize) -> CGSize {
        CGSize(width: (0.5 - point.x) * size.width * scale,
               height: (0.5 - point.y) * size.height * scale)
    }
}

struct LabKnobs: Equatable, Hashable {
    var left: CGFloat = 56
    var right: CGFloat = 12
    var faulty = false
    var longText = false
    var large = false
    var rail = false
    var compact = false
    var region = 1
    var showBar = true
    var synthetic = true
}

enum LayoutMeasure {
    // 先获得系统安全区，再在内部应用实验留白。错误实现只保留宽度。
    static func viewport(_ bounds: CGRect, left: CGFloat, right: CGFloat, faulty: Bool) -> CGRect {
        let l = min(max(0, left), bounds.width)
        let r = min(max(0, right), bounds.width - l)
        return CGRect(x: bounds.minX + (faulty ? (l + r) / 2 : l),
                      y: bounds.minY, width: bounds.width - l - r, height: bounds.height)
    }
    static func canPair(width: CGFloat, height: CGFloat, art: CGFloat, text: CGFloat, gap: CGFloat = 16) -> Bool {
        width >= art + text + gap && height >= 240
    }
}
