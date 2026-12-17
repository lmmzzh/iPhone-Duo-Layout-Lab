import SwiftUI

struct OrbitTabs: View {
    @ObservedObject var store: OrbitStore
    let custom: Bool
    @ViewBuilder func page(_ index: Int) -> some View {
        switch index {
        case 1: MapView(store: store)
        case 2: SavedView(store: store)
        case 3: SettingsView(store: store)
        default: ExploreView(store: store)
        }
    }
    var body: some View {
        if custom {
            let rail = store.knobs.rail
            BarLayout(rail: rail, visible: store.knobs.showBar, faulty: store.knobs.faulty) {
                page(store.state.tab)
            } bar: {
                let axis = rail ? AnyLayout(VStackLayout(spacing: 0)) : AnyLayout(HStackLayout(spacing: 0))
                axis {
                    ForEach(store.tabs.indices, id: \.self) { index in
                        let selected = store.state.tab == index
                        Button { store.state.tab = index } label: {
                            Image(systemName: store.icons[index]).font(.title3)
                                .foregroundStyle(selected ? Color.aurora : .quiet)
                                .frame(maxWidth: .infinity, maxHeight: .infinity)
                                .contentShape(Rectangle())
                        }.buttonStyle(.plain).accessibilityLabel(store.tabs[index])
                            .accessibilityAddTraits(selected ? .isSelected : [])
                    }
                }.background(Color.panel)
            }
        } else {
            SystemPages(selected: $store.state.tab, titles: store.tabs, icons: store.icons) { page($0) }
        }
    }
}
