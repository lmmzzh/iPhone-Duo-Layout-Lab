import Foundation

extension OrbitStore {
    var mapDescription: String {
        let m = state.map
        let mode = m.automatic ? text("Auto", "自动") : text("Manual", "手动")
        return mode + String(format: " · %.2f× · (%.2f, %.2f)", m.scale, m.point.x, m.point.y)
    }
}
