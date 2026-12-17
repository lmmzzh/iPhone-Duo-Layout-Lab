import SwiftUI

struct BarLayout<Page: View, Bar: View>: View {
    let rail: Bool
    let visible: Bool
    let faulty: Bool
    @ViewBuilder let page: () -> Page
    @ViewBuilder let bar: () -> Bar

    var body: some View {
        // Only the stack reserves space. The padding demonstrates a second deduction.
        let layout = rail ? AnyLayout(HStackLayout(spacing: 0)) : AnyLayout(VStackLayout(spacing: 0))
        layout {
            if visible && rail { bar().frame(width: 64) }
            page().frame(maxWidth: .infinity, maxHeight: .infinity)
                .padding(rail ? .leading : .bottom, visible && faulty ? 64 : 0)
            if visible && !rail { bar().frame(height: 64) }
        }
    }
}
