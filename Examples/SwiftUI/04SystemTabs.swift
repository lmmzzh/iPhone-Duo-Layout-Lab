import SwiftUI

struct SystemPages<Page: View>: View {
    @Binding var selected: Int
    let titles: [String]
    let icons: [String]
    @ViewBuilder let page: (Int) -> Page
    var body: some View {
        TabView(selection: $selected) {
            ForEach(titles.indices, id: \.self) { i in
                page(i).tabItem { Label(titles[i], systemImage: icons[i]) }.tag(i)
            }
        }
    }
}
