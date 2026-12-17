import SwiftUI

struct RowFrames: PreferenceKey {
    static let defaultValue: [String: CGRect] = [:]
    static func reduce(value: inout [String: CGRect], nextValue: () -> [String: CGRect]) {
        value.merge(nextValue(), uniquingKeysWith: { _, newer in newer })
    }
}

extension View {
    func reportRow(_ id: String) -> some View {
        background {
            GeometryReader { box in
                Color.clear.preference(key: RowFrames.self,
                    value: [id: box.frame(in: .named("reading"))])
            }
        }.id(id)
    }
}

struct SwiftBookmark {
    let id: String
    let fraction: CGFloat
    static func capture(_ rows: [String: CGRect]) -> Self? {
        guard let row = rows.filter({ $0.value.maxY > 0 })
            .min(by: { $0.value.minY < $1.value.minY }) else { return nil }
        let progress = -row.value.minY / max(1, row.value.height)
        return Self(id: row.key, fraction: min(1, max(0, progress)))
    }
    func restore(_ proxy: ScrollViewProxy, rowHeight: CGFloat, viewport: CGFloat) {
        // Align the reading line rather than reusing a stale pixel offset.
        let y = viewport > rowHeight ? -fraction * rowHeight / (viewport - rowHeight) : 0
        proxy.scrollTo(id, anchor: UnitPoint(x: 0.5, y: y))
    }
}
