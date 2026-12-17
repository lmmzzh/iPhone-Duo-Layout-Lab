import UIKit

/// Call during layout, after the canvas has its final bounds.
@MainActor
func reservedBoxes(_ canvas: UIView) -> [CGRect] {
    if #available(iOS 27.1, *) {
        let all = canvas.reservedRegions(kind: .division) + canvas.reservedRegions(kind: .occlusion)
        return all.filter(\.isActive).map { region in
            let m = region.margins
            return region.frame.inset(by: UIEdgeInsets(top: -m.top, left: -m.left,
                                                        bottom: -m.bottom, right: -m.right))
        }
    }
    return []
}
