import SwiftUI

struct SavedView: View {
    @ObservedObject var store: OrbitStore
    @Environment(\.dynamicTypeSize) private var type
    @State private var restoredSize = CGSize.zero
    @State private var restoring = false
    @State private var detail = false
    @State private var lastHeight: CGFloat = 0

    var body: some View {
        GeometryReader { view in
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: 0) {
                        ForEach(store.journal) { row in
                            Button {
                                store.state.target = row.target
                                detail = true
                            } label: {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text(store.heading(row)).font(.headline)
                                    Text(store.caption(row)).foregroundStyle(Color.quiet)
                                    Divider()
                                }.frame(maxWidth: .infinity, alignment: .leading)
                                    .multilineTextAlignment(.leading).padding(.vertical, 12)
                                    .contentShape(Rectangle())
                            }.buttonStyle(.plain).reportRow(row.id)
                        }
                    }.padding(.horizontal, 16).frame(maxWidth: 580).frame(maxWidth: .infinity)
                }
                .coordinateSpace(name: "reading")
                .onPreferenceChange(RowFrames.self) { frames in
                    guard !frames.isEmpty else { return }
                    let height = frames.values.map(\.height).reduce(0, +)
                    if restoredSize != view.size || abs(height - lastHeight) > 1 {
                        restoredSize = view.size
                        lastHeight = height
                        restoring = true
                        let old = store.state.anchor
                        let bookmark = SwiftBookmark(id: store.knobs.faulty ? "r01" : old.id, fraction: old.fraction)
                        DispatchQueue.main.async {
                            bookmark.restore(proxy, rowHeight: frames[bookmark.id]?.height ?? 0,
                                             viewport: view.size.height)
                            DispatchQueue.main.async { restoring = false }
                        }
                    } else if !restoring, let hit = SwiftBookmark.capture(frames) {
                        store.state.anchor = ReadingAnchor(id: hit.id, fraction: hit.fraction)
                    }
                }
            }
        }.background(Color.space).sheet(isPresented: $detail) { DetailView(store: store) }
    }
}
