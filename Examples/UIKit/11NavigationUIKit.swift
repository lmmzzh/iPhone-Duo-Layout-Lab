import UIKit

final class RouteController: UINavigationController, UINavigationControllerDelegate {
    var changed: ([String]) -> Void = { _ in }
    func restore(root: UIViewController, ids: [String], page: (String) -> UIViewController) {
        delegate = self
        let pages = ids.map { id in
            let child = page(id)
            child.restorationIdentifier = id
            return child
        }
        setViewControllers([root] + pages, animated: false)
    }
    func navigationController(_ navigationController: UINavigationController,
                              didShow viewController: UIViewController, animated: Bool) {
        changed(viewControllers.dropFirst().compactMap(\.restorationIdentifier))
    }
}
