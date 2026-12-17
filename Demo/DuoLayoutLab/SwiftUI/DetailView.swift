import SwiftUI

struct DetailView: View {
    @ObservedObject var store: OrbitStore
    @State private var reading = false
    private var notes: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text(store.current.name).font(.title.bold())
                Label(store.state.site, systemImage: "location")
                Text(store.note).lineSpacing(5)
                SkyAction(label: store.planLabel, symbol: store.planned ? "checkmark" : "plus", primary: true) {
                    store.state.togglePlan()
                }
            }.padding().frame(maxWidth: 510, alignment: .leading).frame(maxWidth: .infinity)
        }
    }
    var body: some View {
        SkyArrangement {
            GeometryReader { g in
                ScrollView {
                    VStack(spacing: 16) {
                        SkyPortrait(target: store.current, height: min(380, max(146, g.size.height * 0.58)))
                        Text(store.current.name).font(.largeTitle.bold())
                        SkyAction(label: store.detailLabel) { reading = true }
                    }.padding()
                }
            }
        } notes: { notes }
        .background(Color.space)
        .sheet(isPresented: $reading) {
            NavigationStack {
                notes.toolbar { Button(store.text("Done", "完成")) { reading = false } }
            }
        }
    }
}
