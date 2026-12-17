import UIKit

struct UIKitBookmark {
    let id: String
    let fraction: CGFloat

    static func capture(_ rows: [(String, CGRect)], y: CGFloat) -> Self? {
        guard let row = rows.last(where: { $0.1.minY <= y }) ?? rows.first else { return nil }
        let progress = (y - row.1.minY) / max(1, row.1.height)
        return Self(id: row.0, fraction: min(1, max(0, progress)))
    }
    func restore(_ rows: [(String, CGRect)], in scroll: UIScrollView) {
        guard let rect = rows.first(where: { $0.0 == id })?.1 else { return }
        let y = rect.minY + rect.height * fraction
        let lower = -scroll.adjustedContentInset.top
        let upper = max(lower, scroll.contentSize.height - scroll.bounds.height + scroll.adjustedContentInset.bottom)
        scroll.setContentOffset(CGPoint(x: 0, y: min(upper, max(lower, y))), animated: false)
    }
}
