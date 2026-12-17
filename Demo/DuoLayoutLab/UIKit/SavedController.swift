import UIKit
import Combine

final class SavedController: OrbitController, UIScrollViewDelegate {
    private let scroll = UIScrollView()
    private let list = OrbitUI.stack(spacing: 0)
    private var lastSize = CGSize.zero
    private var lastHeight: CGFloat = 0
    private var ids: [String] = []
    private var lastSite: String?
    override func viewDidLoad() {
        super.viewDidLoad()
        view.addSubview(scroll)
        let safe = view.safeAreaLayoutGuide
        scroll.translatesAutoresizingMaskIntoConstraints = false
        let width = scroll.widthAnchor.constraint(equalTo: safe.widthAnchor)
        width.priority = .defaultHigh
        NSLayoutConstraint.activate([
            scroll.widthAnchor.constraint(lessThanOrEqualToConstant: 580), width,
            scroll.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            scroll.topAnchor.constraint(equalTo: safe.topAnchor),
            scroll.bottomAnchor.constraint(equalTo: safe.bottomAnchor)
        ])
        OrbitUI.attach(list, to: scroll, padding: 0)
        scroll.delegate = self
        reload()
        store.$state.map(\.plan).removeDuplicates().dropFirst()
            .receive(on: RunLoop.main)
            .sink { [weak self] _ in self?.reload() }.store(in: &observers)
    }
    private func reload() {
        let rows = store.journal
        guard rows.map(\.id) != ids || lastSite != store.state.site else { return }
        lastSite = store.state.site
        ids = rows.map(\.id)
        list.arrangedSubviews.forEach { $0.removeFromSuperview() }
        for row in rows {
            var style = UIButton.Configuration.plain()
            style.title = store.heading(row)
            style.subtitle = store.caption(row)
            style.titleLineBreakMode = .byWordWrapping
            style.subtitleLineBreakMode = .byWordWrapping
            style.titlePadding = 8
            style.contentInsets = .init(top: 18, leading: 16, bottom: 18, trailing: 16)
            style.baseForegroundColor = .ink
            let button = UIButton(configuration: style, primaryAction: UIAction { [weak self] _ in
                guard let self else { return }
                self.store.state.target = row.target
                self.present(makeDetails(self.store), animated: true)
            })
            button.contentHorizontalAlignment = .leading
            button.backgroundColor = row.number.isMultiple(of: 2) ? .panel : .space
            list.addArrangedSubview(button)
        }
        lastSize = .zero
    }
    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        reload()
    }
    private var frames: [(String, CGRect)] {
        zip(ids, list.arrangedSubviews).map { ($0.0, $0.1.convert($0.1.bounds, to: scroll)) }
    }
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard scroll.bounds.width > 0, scroll.contentSize.height > 0,
              lastSize != scroll.bounds.size || lastHeight != scroll.contentSize.height else { return }
        lastSize = scroll.bounds.size
        lastHeight = scroll.contentSize.height
        let anchor = store.state.anchor
        UIKitBookmark(id: store.knobs.faulty ? "r01" : anchor.id, fraction: anchor.fraction)
            .restore(frames, in: scroll)
    }
    func scrollViewDidScroll(_ scrollView: UIScrollView) {
        guard scrollView.isDragging || scrollView.isDecelerating,
              let mark = UIKitBookmark.capture(frames, y: scroll.contentOffset.y) else { return }
        store.state.anchor = ReadingAnchor(id: mark.id, fraction: mark.fraction)
    }
}
