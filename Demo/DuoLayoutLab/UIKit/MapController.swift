import UIKit

final class MapController: OrbitController {
    private let canvas = SkyCanvas()
    private let status = OrbitUI.label("", .footnote)
    private let zoom = UISlider()
    override func viewDidLoad() {
        super.viewDidLoad()
        canvas.art.image = UIImage(named: "lyra")
        canvas.accessibilityLabel = store.tabs[1]
        canvas.backgroundColor = .black
        let marker = UIImageView(image: UIImage(systemName: "scope"))
        marker.tintColor = .white
        marker.translatesAutoresizingMaskIntoConstraints = false
        canvas.addSubview(marker)
        NSLayoutConstraint.activate([
            marker.widthAnchor.constraint(equalToConstant: 34), marker.heightAnchor.constraint(equalToConstant: 34),
            marker.centerXAnchor.constraint(equalTo: canvas.centerXAnchor),
            marker.centerYAnchor.constraint(equalTo: canvas.centerYAnchor)
        ])
        canvas.moved = { [weak self] point in
            self?.store.state.map.move(to: point)
            self?.refresh()
        }
        status.textAlignment = .center
        zoom.minimumValue = 1
        zoom.maximumValue = 4
        zoom.accessibilityLabel = store.text("Zoom", "缩放")
        zoom.addAction(UIAction { [weak self] _ in
            guard let self else { return }
            self.store.state.map.zoom(to: CGFloat(self.zoom.value))
            self.refresh()
        }, for: .valueChanged)
        let button = OrbitUI.button(store.text("Fit", "自动")) { [weak self] in
            self?.store.state.map = SkyViewport()
            self?.refresh()
        }
        let actions = OrbitUI.stack([zoom, button])
        actions.axis = .horizontal
        let stack = OrbitUI.stack([canvas, status, actions])
        view.addSubview(stack)
        pinToSafeArea(stack, in: view, left: 12, right: 12)
        refresh()
    }
    private func refresh() {
        let map = store.state.map
        canvas.centerPoint = map.point
        canvas.zoom = map.scale
        zoom.value = Float(map.scale)
        status.text = store.mapDescription
        canvas.setNeedsLayout()
    }
}
