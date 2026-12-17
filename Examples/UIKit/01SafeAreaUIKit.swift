import UIKit

/// Apply the two extra experimental insets inside the system's safe area.
@MainActor
func pinToSafeArea(_ content: UIView, in parent: UIView,
                   left: CGFloat, right: CGFloat, faulty: Bool = false) {
    let safe = parent.safeAreaLayoutGuide
    content.translatesAutoresizingMaskIntoConstraints = false
    let start = faulty ? (left + right) / 2 : left
    let end = left + right - start
    NSLayoutConstraint.activate([
        content.leftAnchor.constraint(equalTo: safe.leftAnchor, constant: start),
        content.rightAnchor.constraint(equalTo: safe.rightAnchor, constant: -end),
        content.topAnchor.constraint(equalTo: safe.topAnchor),
        content.bottomAnchor.constraint(equalTo: safe.bottomAnchor)
    ])
}
