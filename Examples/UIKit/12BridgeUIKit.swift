import SwiftUI
import UIKit

@MainActor
func embed<Content: View>(_ content: Content, in parent: UIViewController,
                          extra: CGFloat = 0) {
    let host = UIHostingController(rootView: content)
    parent.addChild(host)
    parent.view.addSubview(host.view)
    let guide = parent.view.safeAreaLayoutGuide
    host.view.translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
        host.view.leadingAnchor.constraint(equalTo: guide.leadingAnchor, constant: extra),
        host.view.trailingAnchor.constraint(equalTo: guide.trailingAnchor, constant: -extra),
        host.view.topAnchor.constraint(equalTo: guide.topAnchor),
        host.view.bottomAnchor.constraint(equalTo: guide.bottomAnchor)
    ])
    host.didMove(toParent: parent)
}
