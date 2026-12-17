import SwiftUI

struct Routes<Root: View, Page: View>: View {
    @Binding var path: [String]
    @ViewBuilder let root: () -> Root
    @ViewBuilder let destination: (String) -> Page

    var body: some View {
        NavigationStack(path: $path) {
            root().navigationDestination(for: String.self) { id in destination(id) }
        }
    }
}
