import SwiftUI

struct WrappingSetting: View {
    var title: String
    var value: String
    @Binding var enabled: Bool
    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 14) {
                Text(title).fixedSize()
                Spacer()
                Text(value).foregroundStyle(.secondary).fixedSize()
                control
            }
            VStack(alignment: .leading, spacing: 10) {
                Text(title).fixedSize(horizontal: false, vertical: true)
                Text(value).foregroundStyle(.secondary)
                control
            }
        }
    }
    private var control: some View {
        Toggle(title, isOn: $enabled).labelsHidden().accessibilityLabel(title)
    }
}
