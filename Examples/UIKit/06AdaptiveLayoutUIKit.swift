import UIKit

@MainActor
func fitActions(_ stack: UIStackView, width: CGFloat) {
    let items = stack.arrangedSubviews.filter { !$0.isHidden }
    let labels = items.reduce(CGFloat(0)) {
        $0 + $1.systemLayoutSizeFitting(UIView.layoutFittingCompressedSize).width
    }
    let required = labels + CGFloat(max(0, items.count - 1)) * stack.spacing
    let axis: NSLayoutConstraint.Axis = required <= width ? .horizontal : .vertical
    if stack.axis != axis { stack.axis = axis }
}
