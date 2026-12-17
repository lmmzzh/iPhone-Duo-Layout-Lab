import UIKit

extension OrbitController {
    func pickSite(onDone: @escaping () -> Void) {
        store.state.pendingSite = store.state.site
        let editor = PlaceController(store)
        editor.onDone = onDone
        present(UINavigationController(rootViewController: editor), animated: true)
    }
}

final class PlaceLauncherController: ScrollController {
    override func viewDidLoad() {
        super.viewDidLoad()
        let image = OrbitUI.photo(store.current)
        image.heightAnchor.constraint(equalToConstant: 210).isActive = true
        let name = OrbitUI.label(store.state.site, .largeTitle, bold: true)
        column.addArrangedSubview(image)
        column.addArrangedSubview(name)
        column.addArrangedSubview(OrbitUI.button(store.chooseLabel, icon: "location", filled: true) { [weak self] in
            self?.pickSite { [weak self] in name.text = self?.store.state.site }
        })
    }
}

final class PlaceController: OrbitController {
    var onDone: () -> Void = {}
    private let field = UISearchTextField()
    private let rows = OrbitUI.stack()
    override func viewDidLoad() {
        super.viewDidLoad()
        title = store.chooseLabel
        navigationItem.leftBarButtonItem = UIBarButtonItem(title: store.cancelLabel, primaryAction: UIAction { [weak self] _ in
            self?.dismiss(animated: true)
        })
        navigationItem.rightBarButtonItem = UIBarButtonItem(title: store.saveLabel, primaryAction: UIAction { [weak self] _ in
            guard let self else { return }
            self.store.state.site = self.store.state.pendingSite
            self.onDone()
            self.dismiss(animated: true)
        })
        field.text = store.state.query
        field.placeholder = store.searchLabel
        field.heightAnchor.constraint(greaterThanOrEqualToConstant: 44).isActive = true
        field.addAction(UIAction { [weak self] _ in
            guard let self else { return }
            self.store.state.query = self.field.text ?? ""
            self.render()
        }, for: .editingChanged)
        field.addAction(UIAction { [weak self] _ in self?.store.state.wantsFocus = true }, for: .editingDidBegin)
        field.addAction(UIAction { [weak self] _ in self?.store.state.wantsFocus = false }, for: .editingDidEnd)
        let scroll = UIScrollView()
        scroll.keyboardDismissMode = .interactive
        OrbitUI.attach(rows, to: scroll)
        let stack = OrbitUI.stack([field, scroll])
        stack.isLayoutMarginsRelativeArrangement = true
        stack.directionalLayoutMargins = .init(top: 0, leading: 12, bottom: 0, trailing: 12)
        view.addSubview(stack)
        fitKeyboard(stack, in: view)
        render()
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if store.state.wantsFocus { field.becomeFirstResponder() }
    }
    private func render() {
        rows.arrangedSubviews.forEach { $0.removeFromSuperview() }
        if store.state.locations.isEmpty {
            rows.addArrangedSubview(OrbitUI.label(store.text("No matching site", "没有匹配的地点")))
        }
        for site in store.state.locations {
            let selected = site == store.state.pendingSite
            let row = OrbitUI.button(site, icon: selected ? "checkmark" : nil) { [weak self] in
                self?.store.state.pendingSite = site
                self?.render()
            }
            if selected { row.accessibilityTraits.insert(.selected) }
            rows.addArrangedSubview(row)
        }
    }
}
