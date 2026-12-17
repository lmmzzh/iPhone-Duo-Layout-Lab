import SwiftUI

struct RegionLab: View {
    @ObservedObject var store: OrbitStore
    var body: some View {
        VStack(spacing: 12) {
            GeometryReader { geo in
                let bounds = CGRect(origin: .zero, size: geo.size)
                let system = reservedBoxes(geo)
                let simulated = store.knobs.synthetic ? KeepOut.simulated(in: bounds, mode: store.knobs.region) : []
                let blocks = system + simulated
                ZStack(alignment: .topLeading) {
                    Image(store.current.id).resizable().scaledToFill()
                        .frame(width: geo.size.width, height: geo.size.height).clipped()
                    ForEach(blocks.indices, id: \.self) { index in
                        let box = blocks[index]
                        Rectangle().fill((index < system.count ? Color.red : .orange).opacity(0.65))
                            .frame(width: box.width, height: box.height)
                            .position(x: box.midX, y: box.midY).allowsHitTesting(false)
                    }
                    if let rect = KeepOut.placement(in: bounds, avoiding: blocks, faulty: store.knobs.faulty) {
                        Button { store.state.togglePlan() } label: {
                            Image(systemName: store.planned ? "checkmark" : "plus")
                                .font(.headline).foregroundStyle(Color.onAurora)
                                .frame(width: rect.width, height: rect.height).background(Color.aurora, in: Circle())
                        }.accessibilityLabel(store.planLabel).position(x: rect.midX, y: rect.midY)
                    }
                }.clipped()
            }
            Text(store.text("Red · system     Orange · simulated", "红色为系统区域，橙色为模拟区域"))
                .font(.caption).foregroundStyle(Color.quiet)
            SkyAction(label: store.planLabel, symbol: store.planned ? "checkmark" : "plus") { store.state.togglePlan() }
                .padding(.bottom)
        }.background(Color.space)
    }
}
