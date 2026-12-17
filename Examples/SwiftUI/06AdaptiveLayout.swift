import SwiftUI

/// Keep the button labels intact. Stack them if their intrinsic widths will not fit.
struct AdaptivePair<A: View, B: View>: View {
    @ViewBuilder let first: () -> A
    @ViewBuilder let second: () -> B

    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 12) {
                first().fixedSize(horizontal: true, vertical: false)
                second().fixedSize(horizontal: true, vertical: false)
            }
            VStack(spacing: 12) {
                first()
                second()
            }
        }
    }
}
