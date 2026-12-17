import UIKit

@MainActor
func skyArrangement(art: UIViewController, notes: UIViewController) -> UIViewController {
    if #available(iOS 27.1, *) {
        let layout = UIArrangementViewController()
        layout.setViewController(art, for: .primary)
        layout.setViewController(notes, for: .secondary)
        layout.updateArrangement(UISplitArrangement().axes(.horizontal))
        return layout
    }
    // Keep a separate route to notes on the primary controller.
    return art
}
