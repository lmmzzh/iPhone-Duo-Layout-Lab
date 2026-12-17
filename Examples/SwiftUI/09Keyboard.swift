import SwiftUI

struct KeyboardSheet<Rows: View>: View {
    @Binding var query: String
    @Binding var wantsFocus: Bool
    @FocusState private var focused: Bool
    var hint: String
    @ViewBuilder let rows: () -> Rows

    var body: some View {
        VStack {
            TextField(hint, text: $query).textFieldStyle(.roundedBorder)
                .focused($focused).padding(.horizontal)
            ScrollView { rows() }.scrollDismissesKeyboard(.interactively)
        }
        .onAppear { focused = wantsFocus }
        .onChange(of: focused) { _, value in wantsFocus = value }
    }
}
