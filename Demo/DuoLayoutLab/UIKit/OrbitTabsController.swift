import UIKit

@MainActor
func tabPages(_ store: OrbitStore) -> [UIViewController] {
    [ExploreController(store), MapController(store), SavedController(store), SettingsController(store)]
}

@MainActor
func makeSystemTabs(_ store: OrbitStore) -> UIViewController {
    let tabs = SystemPagesController()
    tabs.configure(tabPages(store), titles: store.tabs, icons: store.icons, selected: store.state.tab)
    tabs.onSelection = { store.state.tab = $0 }
    tabs.view.tintColor = .aurora
    return tabs
}

final class OrbitTabsController: OrbitController {
    private let surface = UIView()
    private let bar = OrbitUI.stack(spacing: 0)
    private lazy var pages = tabPages(store)
    private var active: UIViewController?

    override func viewDidLoad() {
        super.viewDidLoad()
        let k = store.knobs
        bar.backgroundColor = .panel
        bar.axis = k.rail ? .vertical : .horizontal
        bar.distribution = .fillEqually
        for (index, icon) in store.icons.enumerated() {
            let button = UIButton(type: .system)
            button.setImage(UIImage(systemName: icon), for: .normal)
            button.accessibilityLabel = store.tabs[index]
            button.addAction(UIAction { [weak self] _ in
                self?.store.state.tab = index
                self?.select(index)
            }, for: .touchUpInside)
            bar.addArrangedSubview(button)
        }
        installBar(content: surface, bar: bar, in: view, rail: k.rail, visible: k.showBar, faulty: k.faulty)
        select(store.state.tab)
    }
    private func select(_ index: Int) {
        let next = pages[index]
        guard active !== next else { return }
        active?.willMove(toParent: nil)
        active?.view.removeFromSuperview()
        active?.removeFromParent()
        addChild(next)
        next.view.frame = surface.bounds
        next.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        surface.addSubview(next.view)
        next.didMove(toParent: self)
        active = next
        for (i, button) in bar.arrangedSubviews.enumerated() {
            button.tintColor = i == index ? .aurora : .quiet
            button.accessibilityTraits = i == index ? [.selected, .button] : .button
        }
    }
}
