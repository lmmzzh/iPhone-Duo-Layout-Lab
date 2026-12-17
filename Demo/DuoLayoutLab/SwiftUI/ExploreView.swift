import SwiftUI

struct SkyAction: View {
    let label: String
    var symbol: String?
    var primary = false
    let perform: () -> Void
    var body: some View {
        Button(action: perform) {
            HStack(spacing: 6) {
                if let symbol { Image(systemName: symbol) }
                Text(label).fixedSize(horizontal: false, vertical: true)
            }
            .font(.headline).multilineTextAlignment(.center)
            .foregroundStyle(primary ? Color.onAurora : .frost)
            .padding(.horizontal, 16).padding(.vertical, 8).frame(minHeight: 46)
            .background(primary ? Color.aurora : .space, in: RoundedRectangle(cornerRadius: 22))
            .overlay { RoundedRectangle(cornerRadius: 22).stroke(primary ? Color.aurora : .frost, lineWidth: 1.2) }
            .contentShape(Rectangle())
        }.buttonStyle(.plain)
    }
}

struct SkyPortrait: View {
    let target: Target
    var height: CGFloat
    var body: some View {
        Color.black.frame(height: height)
            .overlay { Image(target.id).resizable().scaledToFill().accessibilityHidden(true) }
            .clipped()
            .overlay(alignment: .topTrailing) {
                Text(target.time).font(.headline.monospacedDigit()).foregroundStyle(.white)
                    .padding(.horizontal, 12).padding(.vertical, 6)
                    .background(Color(uiColor: UIColor(rgb: 0x040D1E)), in: Capsule())
                    .padding(12)
            }
            .clipShape(RoundedRectangle(cornerRadius: 16))
    }
}

struct ExploreView: View {
    @ObservedObject var store: OrbitStore
    var experiment = false
    @State private var showDetails = false
    @ScaledMetric(relativeTo: .title) private var planningWidth = 330.0
    @ScaledMetric(relativeTo: .headline) private var availableOptionWidth: CGFloat = 138

    var body: some View {
        let k = store.knobs
        let l = experiment ? k.left : 0, r = experiment ? k.right : 0
        SafeExperiment(left: l, right: r, faulty: experiment && k.faulty) {
            GeometryReader { size in
                let pair = LayoutMeasure.canPair(width: size.size.width - 32,
                    height: size.size.height, art: 280, text: planningWidth)
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        Text("Orbit Notes").font(.headline).foregroundStyle(Color.quiet)
                        ViewThatFits(in: .horizontal) {
                            HStack {
                                title.fixedSize()
                                Spacer()
                                date.fixedSize()
                            }
                            VStack(alignment: .leading, spacing: 6) { title; date }
                        }
                        let h = min(370, max(138, min(size.size.width * 0.65, size.size.height * 0.44)))
                        if pair {
                            HStack(spacing: 16) {
                                SkyPortrait(target: store.current, height: max(240, h))
                                controls(width: planningWidth).frame(width: planningWidth)
                            }
                        } else {
                            SkyPortrait(target: store.current, height: h)
                            controls(width: max(1, size.size.width - 32))
                        }
                    }.padding(16).frame(maxWidth: 1120).frame(maxWidth: .infinity)
                }
            }
        }
        .overlay {
            if experiment {
                HStack(spacing: 0) {
                    Color.orange.opacity(0.2).frame(width: l)
                    Spacer(minLength: 0)
                    Color.orange.opacity(0.2).frame(width: r)
                }.allowsHitTesting(false).accessibilityHidden(true)
            }
        }.foregroundStyle(Color.ink).background(Color.space)
        .sheet(isPresented: $showDetails) {
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: 16) {
                        SkyPortrait(target: store.current, height: 240)
                        Text(store.current.name).font(.largeTitle.bold())
                        Text(store.note).font(.body)
                        plan
                    }.padding()
                }.background(Color.space)
                    .toolbar { Button(store.text("Done", "完成")) { showDetails = false } }
            }
        }
    }
    private var title: some View { Text(store.text("Tonight", "今晚")).font(.largeTitle.bold()) }
    private var date: some View { Label(store.date, systemImage: "calendar").font(.subheadline.weight(.medium)) }
    private var plan: some View {
        SkyAction(label: store.planLabel, symbol: store.planned ? "checkmark" : "plus", primary: true) {
            store.state.togglePlan()
        }
    }
    private func controls(width: CGFloat) -> some View {
        VStack(spacing: 16) {
            Text(store.current.name).font(.largeTitle.bold()).multilineTextAlignment(.center)
            AdaptivePair {
                SkyAction(label: store.detailLabel) { showDetails = true }
            } second: { plan }
            let columns = [GridItem(.adaptive(minimum: min(availableOptionWidth, width)), spacing: 12)]
            LazyVGrid(columns: columns, spacing: 12) {
                ForEach(store.others) { target in
                    Button {
                        store.state.target = target
                    } label: {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(target.name).font(.headline)
                            Text(target.time).font(.subheadline.monospacedDigit())
                        }
                        .multilineTextAlignment(.leading).foregroundStyle(.white)
                        .padding(12).frame(maxWidth: .infinity, minHeight: 106, alignment: .bottomLeading)
                        .background {
                            GeometryReader { p in
                                Image(target.id).resizable().scaledToFill()
                                    .frame(width: p.size.width, height: p.size.height).clipped()
                                LinearGradient(colors: [.clear, .black.opacity(0.89)], startPoint: .top, endPoint: .bottom)
                            }
                        }.clipShape(RoundedRectangle(cornerRadius: 16))
                    }.buttonStyle(.plain)
                }
            }
        }.frame(maxWidth: .infinity)
    }
}
