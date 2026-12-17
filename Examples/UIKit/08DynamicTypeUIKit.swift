import UIKit

final class WrappingSettingRow: UIStackView {
    let heading = UILabel()
    let value = UILabel()
    let control = UISwitch()
    init(title: String, detail: String) {
        super.init(frame: .zero)
        spacing = 12
        alignment = .leading
        heading.text = title
        value.text = detail
        value.textColor = .secondaryLabel
        control.accessibilityLabel = title
        for label in [heading, value] {
            label.font = .preferredFont(forTextStyle: .body)
            label.adjustsFontForContentSizeCategory = true
            label.numberOfLines = 0
            addArrangedSubview(label)
        }
        addArrangedSubview(control)
    }
    required init(coder: NSCoder) { fatalError() }
    override func layoutSubviews() {
        let needed = heading.intrinsicContentSize.width + value.intrinsicContentSize.width
            + control.intrinsicContentSize.width + spacing * 2
        let next: NSLayoutConstraint.Axis = needed > bounds.width ? .vertical : .horizontal
        if axis != next {
            axis = next
            alignment = next == .vertical ? .leading : .center
        }
        super.layoutSubviews()
    }
}
