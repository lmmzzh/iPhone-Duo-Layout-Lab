#if DEBUG
import SwiftUI

#Preview("01 · SwiftUI") {
    ExploreView(store: OrbitStore(), experiment: true).preferredColorScheme(.dark)
}

#Preview("01 · UIKit") {
    UIKitScreen(store: OrbitStore(), lab: 1).preferredColorScheme(.dark)
}

#Preview("Orbit Notes") {
    OrbitTabs(store: OrbitStore(), custom: false).preferredColorScheme(.dark)
}

#Preview("Experiments") { Catalog() }
#endif
