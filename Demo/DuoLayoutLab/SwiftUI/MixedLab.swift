import SwiftUI

struct MixedLab: View {
    @ObservedObject var store: OrbitStore
    var body: some View {
        VStack(alignment: .leading) {
            HostedLabel(text: store.knobs.longText ? store.reminder : store.current.name + " · UIKit")
                .padding(.horizontal, store.knobs.faulty ? store.knobs.left : 0)
                .background(Color.panel)
            ExploreView(store: store)
        }.padding(.horizontal, store.knobs.left)
            .background(Color.space)
    }
}

@MainActor
func makeMixed(_ store: OrbitStore) -> UIViewController {
    let wrapper = OrbitController(store)
    wrapper.loadViewIfNeeded()
    let width = store.knobs.left
    embed(ExploreView(store: store).padding(.horizontal, width),
          in: wrapper, extra: store.knobs.faulty ? width : 0)
    return wrapper
}
