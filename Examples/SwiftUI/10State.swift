import SwiftUI

/// The model outlives any one canvas. The parent owns the normalized centre.
struct PanSurface<Art: View>: View {
    @Binding var center: CGPoint
    let scale: CGFloat
    @ViewBuilder let art: () -> Art
    @GestureState private var drag: CGSize = .zero
    var body: some View {
        GeometryReader { box in
            let w = max(1, max(box.size.width, box.size.height * 1.5) * scale)
            let h = w / 1.5
            art().frame(width: w, height: h).clipped()
                .position(x: box.size.width / 2 + (0.5 - center.x) * w + drag.width,
                          y: box.size.height / 2 + (0.5 - center.y) * h + drag.height)
                .frame(width: box.size.width, height: box.size.height)
                .contentShape(Rectangle())
                .gesture(DragGesture().updating($drag) { value, delta, _ in
                    delta = value.translation
                }.onEnded { value in
                    center = CGPoint(x: min(1, max(0, center.x - value.translation.width / w)),
                                     y: min(1, max(0, center.y - value.translation.height / h)))
                })
        }.clipped()
    }
}
