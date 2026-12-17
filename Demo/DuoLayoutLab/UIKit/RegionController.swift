import UIKit

final class RegionController: OrbitController {
    private let sky = OrbitUI.photo(Target.sky[0])
    private let marker = UIButton(type: .system)
    private var alternative: UIButton!
    private var regions: [UIView] = []
    override func viewDidLoad() {
        super.viewDidLoad()
        sky.image = UIImage(named: store.current.id)
        sky.isUserInteractionEnabled = true
        marker.backgroundColor = .aurora
        marker.tintColor = .onAurora
        marker.layer.cornerRadius = 26
        marker.addAction(UIAction { [weak self] _ in self?.toggle() }, for: .touchUpInside)
        sky.addSubview(marker)
        let legend = OrbitUI.label(store.text("Red · system     Orange · simulated", "红色为系统区域，橙色为模拟区域"),
                                   .caption1, color: .quiet)
        legend.textAlignment = .center
        alternative = OrbitUI.button(store.planLabel) { [weak self] in self?.toggle() }
        let stack = OrbitUI.stack([sky, legend, alternative])
        view.addSubview(stack)
        pinToSafeArea(stack, in: view, left: 0, right: 0)
        refresh()
    }
    private func toggle() { store.state.togglePlan(); refresh() }
    private func refresh() {
        marker.setImage(UIImage(systemName: store.planned ? "checkmark" : "plus"), for: .normal)
        marker.accessibilityLabel = store.planLabel
        alternative.configuration?.title = store.planLabel
    }
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let system = reservedBoxes(sky)
        let fake = store.knobs.synthetic ? KeepOut.simulated(in: sky.bounds, mode: store.knobs.region) : []
        let boxes = system + fake
        while regions.count < boxes.count {
            let stripe = UIView()
            stripe.isUserInteractionEnabled = false
            sky.insertSubview(stripe, belowSubview: marker)
            regions.append(stripe)
        }
        for (i, stripe) in regions.enumerated() {
            stripe.isHidden = i >= boxes.count
            if i < boxes.count {
                stripe.frame = boxes[i]
                stripe.backgroundColor = (i < system.count ? UIColor.systemRed : .systemOrange).withAlphaComponent(0.65)
            }
        }
        let rect = KeepOut.placement(in: sky.bounds, avoiding: boxes, faulty: store.knobs.faulty)
        marker.isHidden = rect == nil
        marker.frame = rect ?? .zero
    }
}
