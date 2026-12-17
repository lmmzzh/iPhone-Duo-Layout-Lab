import SwiftUI

struct RoutesView: View {
    @ObservedObject var store: OrbitStore
    var body: some View {
        Routes(path: $store.state.path) {
            List(Target.sky) { target in
                Button {
                    store.state.target = target
                    store.state.path.append(target.id)
                } label: {
                    HStack {
                        Text(target.name)
                        Spacer()
                        Text(target.time).monospacedDigit()
                    }.frame(minHeight: 48)
                }
            }.navigationTitle(store.tabs[0])
        } destination: { id in
            if id == "map" { MapView(store: store).navigationTitle(store.tabs[1]) }
            else {
                DetailView(store: store).navigationTitle(store.current.name)
                    .toolbar { Button(store.tabs[1]) { store.state.path.append("map") } }
            }
        }
    }
}
