import UIKit

@MainActor
func makeRoutes(_ store: OrbitStore) -> UIViewController {
    let router = RouteController()
    let root = ScrollController(store)
    root.loadViewIfNeeded()
    root.title = store.tabs[0]
    func page(_ id: String) -> UIViewController {
        if id == "map" {
            let map = MapController(store)
            map.title = store.tabs[1]
            map.restorationIdentifier = id
            return map
        }
        let detail = makeDetails(store)
        detail.restorationIdentifier = id
        detail.title = store.current.name
        detail.navigationItem.rightBarButtonItem = UIBarButtonItem(title: store.tabs[1],
            primaryAction: UIAction { [weak router] _ in
                let map = MapController(store)
                map.title = store.tabs[1]
                map.restorationIdentifier = "map"
                router?.pushViewController(map, animated: true)
            })
        return detail
    }
    for item in Target.sky {
        root.column.addArrangedSubview(OrbitUI.button(item.name + " · " + item.time) { [weak router] in
            store.state.target = item
            router?.pushViewController(page(item.id), animated: true)
        })
    }
    router.changed = { store.state.path = $0 }
    router.restore(root: root, ids: store.state.path, page: page)
    return router
}
