import UIKit

@MainActor
func fitKeyboard(_ content: UIView, in view: UIView) {
    let safe = view.safeAreaLayoutGuide
    let keyboard = view.keyboardLayoutGuide
    content.translatesAutoresizingMaskIntoConstraints = false
    let stretch = content.bottomAnchor.constraint(equalTo: safe.bottomAnchor)
    stretch.priority = .defaultHigh
    NSLayoutConstraint.activate([
        content.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
        content.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
        content.topAnchor.constraint(equalTo: safe.topAnchor),
        content.bottomAnchor.constraint(lessThanOrEqualTo: keyboard.topAnchor),
        content.bottomAnchor.constraint(lessThanOrEqualTo: safe.bottomAnchor), stretch
    ])
}
