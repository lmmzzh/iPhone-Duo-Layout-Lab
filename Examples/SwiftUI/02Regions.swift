import SwiftUI

/// Keep the query and the control in this GeometryReader's coordinates.
func reservedBoxes(_ proxy: GeometryProxy) -> [CGRect] {
    if #available(iOS 27.1, *) {
        let all = proxy.reservedRegions(kind: .division) + proxy.reservedRegions(kind: .occlusion)
        return all.filter(\.isActive).map { region in
            let m = region.margins
            return CGRect(x: region.frame.minX - m.leading, y: region.frame.minY - m.top,
                          width: region.frame.width + m.leading + m.trailing,
                          height: region.frame.height + m.top + m.bottom)
        }
    }
    return []
}
