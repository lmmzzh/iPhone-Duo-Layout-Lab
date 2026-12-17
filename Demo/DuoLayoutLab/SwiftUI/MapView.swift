import SwiftUI

struct MapView: View {
    @ObservedObject var store: OrbitStore
    var body: some View {
        let map = store.state.map
        VStack(spacing: 10) {
            PanSurface(center: Binding(get: { store.state.map.point }, set: { store.state.map.move(to: $0) }),
                       scale: map.scale) {
                Image("lyra").resizable()
            }.background(Color.black).overlay {
                Image(systemName: "scope").font(.largeTitle).foregroundStyle(.white)
                    .shadow(radius: 4).allowsHitTesting(false)
            }.accessibilityLabel(store.tabs[1])
            Text(store.mapDescription).font(.footnote.monospacedDigit())
            HStack {
                Slider(value: Binding(get: { store.state.map.scale }, set: { store.state.map.zoom(to: $0) }),
                       in: 1...4).accessibilityLabel(store.text("Zoom", "缩放"))
                Button(store.text("Fit", "自动")) { store.state.map = SkyViewport() }.frame(minWidth: 48, minHeight: 44)
            }.padding(.horizontal)
        }.background(Color.space)
    }
}
