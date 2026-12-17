import SwiftUI

struct PlaceLauncher: View {
    @ObservedObject var store: OrbitStore
    @State private var picking = false
    var body: some View {
        ScrollView {
            VStack(spacing: 20) {
                SkyPortrait(target: store.current, height: 210)
                Text(store.state.site).font(.largeTitle.bold())
                SkyAction(label: store.chooseLabel, symbol: "location", primary: true) { picking = true }
            }.padding().frame(maxWidth: 600).frame(maxWidth: .infinity)
        }.background(Color.space).sheet(isPresented: $picking) { PlaceSheet(store: store) }
    }
}

struct PlaceSheet: View {
    @ObservedObject var store: OrbitStore
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            KeyboardSheet(query: $store.state.query, wantsFocus: $store.state.wantsFocus, hint: store.searchLabel) {
                VStack(alignment: .leading, spacing: 8) {
                    if store.state.locations.isEmpty {
                        ContentUnavailableView.search(text: store.state.query)
                    }
                    ForEach(store.state.locations, id: \.self) { site in
                        Button { store.state.pendingSite = site } label: {
                            HStack {
                                Text(site)
                                Spacer()
                                if site == store.state.pendingSite { Image(systemName: "checkmark") }
                            }.frame(minHeight: 48).contentShape(Rectangle())
                        }.accessibilityAddTraits(site == store.state.pendingSite ? .isSelected : [])
                    }
                }.padding()
            }.navigationTitle(store.chooseLabel).navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) { Button(store.cancelLabel) { dismiss() } }
                    ToolbarItem(placement: .confirmationAction) {
                        Button(store.saveLabel) { store.state.site = store.state.pendingSite; dismiss() }
                    }
                }
        }.onAppear {
            store.state.pendingSite = store.state.site
        }.onDisappear { store.state.wantsFocus = false }
    }
}
