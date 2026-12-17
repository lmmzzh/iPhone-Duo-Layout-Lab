import UIKit

final class SystemPagesController: UITabBarController, UITabBarControllerDelegate {
    var onSelection: (Int) -> Void = { _ in }
    func configure(_ pages: [UIViewController], titles: [String], icons: [String], selected: Int) {
        for (index, page) in pages.enumerated() {
            page.tabBarItem = UITabBarItem(title: titles[index],
                image: UIImage(systemName: icons[index]), tag: index)
        }
        viewControllers = pages
        selectedIndex = selected
        delegate = self
    }

    func tabBarController(_ controller: UITabBarController, didSelect viewController: UIViewController) {
        onSelection(controller.selectedIndex)
    }
}
