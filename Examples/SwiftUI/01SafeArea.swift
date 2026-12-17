import SwiftUI

struct SafeExperiment<Content: View>: View {
    let left: CGFloat
    let right: CGFloat
    var faulty = false
    @ViewBuilder var content: () -> Content

    var body: some View {
        GeometryReader { proxy in
            let width = max(0, proxy.size.width - left - right)
            let x = faulty ? proxy.size.width / 2 : left + width / 2
            content()
                .frame(width: width, height: proxy.size.height)
                .position(x: x, y: proxy.size.height / 2)
        }
    }
}
