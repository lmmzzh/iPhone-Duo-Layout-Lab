import SwiftUI

struct SkyArrangement<Art: View, Notes: View>: View {
    @ViewBuilder let art: () -> Art
    @ViewBuilder let notes: () -> Notes

    var body: some View {
        if #available(iOS 27.1, *) {
            ArrangementView {
                art()
            } secondary: {
                notes()
            }.arrangementViewStyle(.split.axes(.horizontal))
        } else {
            // The primary pane also provides a button to open notes.
            GeometryReader { proxy in
                if proxy.size.width >= 620 {
                    HStack(spacing: 16) { art(); notes() }
                } else { art() }
            }
        }
    }
}
