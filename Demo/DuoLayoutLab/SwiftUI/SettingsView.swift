import SwiftUI

struct SettingsView: View {
    @ObservedObject var store: OrbitStore
    @State private var showPlace = false
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                Text(store.tabs[3]).font(.largeTitle.bold())
                WrappingSetting(title: store.reminder, value: store.state.site,
                                enabled: $store.state.notifications)
                Divider()
                SkyAction(label: store.text("Choose a location", "选择观测地点"), symbol: "location") {
                    showPlace = true
                }
                Text(store.text("This switch only changes the sample. No notifications are scheduled.",
                                "开关只改变示例状态，不会发送通知。")).font(.footnote).foregroundStyle(Color.quiet)
            }.padding(20).frame(maxWidth: 580)
                .frame(maxWidth: .infinity)
        }.background(Color.space).sheet(isPresented: $showPlace) { PlaceSheet(store: store) }
    }
}

struct IntroductionView: View {
    @ObservedObject var store: OrbitStore
    @State private var entered = false
    var body: some View {
        if entered { ExploreView(store: store) }
        else {
            GeometryReader { geo in
                ScrollView {
                    let wide = geo.size.width > 650 && !store.knobs.large
                    let layout = wide ? AnyLayout(HStackLayout(spacing: 24)) : AnyLayout(VStackLayout(spacing: 20))
                    layout {
                        SkyPortrait(target: store.current, height: min(320, max(96, geo.size.height * 0.38)))
                        VStack(alignment: .leading, spacing: 16) {
                            Text(store.text("Your first night", "第一次观测")).font(.largeTitle.bold())
                            Text(store.note)
                            if store.knobs.longText { Text(store.reminder) }
                            SkyAction(label: store.text("Continue", "继续"), primary: true) { entered = true }
                        }
                    }.padding(20).frame(maxWidth: 940).frame(maxWidth: .infinity)
                }
            }.background(Color.space)
        }
    }
}
