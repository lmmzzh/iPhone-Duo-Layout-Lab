import UIKit
import Combine

@MainActor
enum OrbitUI {
    static func label(_ value: String, _ style: UIFont.TextStyle = .body,
                      color: UIColor = .ink, bold: Bool = false) -> UILabel {
        let label = UILabel()
        label.text = value
        label.textColor = color
        label.numberOfLines = 0
        let font = UIFont.preferredFont(forTextStyle: style)
        if bold, let descriptor = font.fontDescriptor.withSymbolicTraits(.traitBold) {
            label.font = UIFont(descriptor: descriptor, size: 0)
        } else { label.font = font }
        label.adjustsFontForContentSizeCategory = true
        return label
    }

    static func button(_ title: String, icon: String? = nil, filled: Bool = false,
                       action: @escaping () -> Void) -> UIButton {
        var config = filled ? UIButton.Configuration.filled() : .bordered()
        config.title = title
        config.image = icon.flatMap { UIImage(systemName: $0) }
        config.imagePadding = 6
        config.titleLineBreakMode = .byWordWrapping
        config.baseForegroundColor = filled ? .onAurora : .frost
        config.baseBackgroundColor = filled ? .aurora : .space
        config.background.cornerRadius = 22
        config.cornerStyle = .fixed
        config.background.strokeColor = filled ? .aurora : .frost
        config.background.strokeWidth = 1
        config.contentInsets = .init(top: 10, leading: 16, bottom: 10, trailing: 16)
        let button = UIButton(configuration: config, primaryAction: UIAction { _ in action() })
        button.heightAnchor.constraint(greaterThanOrEqualToConstant: 46).isActive = true
        return button
    }

    static func stack(_ views: [UIView] = [], spacing: CGFloat = 12) -> UIStackView {
        let stack = UIStackView(arrangedSubviews: views)
        stack.axis = .vertical
        stack.spacing = spacing
        return stack
    }
    static func attach(_ stack: UIStackView, to scroll: UIScrollView, padding: CGFloat = 16) {
        scroll.addSubview(stack)
        scroll.contentInsetAdjustmentBehavior = .never
        stack.translatesAutoresizingMaskIntoConstraints = false
        let guide = scroll.contentLayoutGuide
        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: guide.topAnchor, constant: padding),
            stack.bottomAnchor.constraint(equalTo: guide.bottomAnchor, constant: -padding),
            stack.leadingAnchor.constraint(equalTo: guide.leadingAnchor, constant: padding),
            stack.trailingAnchor.constraint(equalTo: guide.trailingAnchor, constant: -padding),
            stack.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor, constant: -2 * padding)
        ])
    }
    static func photo(_ target: Target) -> UIImageView {
        let image = UIImageView(image: UIImage(named: target.id))
        image.contentMode = .scaleAspectFill
        image.clipsToBounds = true
        image.layer.cornerRadius = 16
        image.layer.cornerCurve = .continuous
        image.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        image.setContentCompressionResistancePriority(.defaultLow, for: .vertical)
        return image
    }
}

class OrbitController: UIViewController {
    let store: OrbitStore
    var observers: Set<AnyCancellable> = []

    // 分区副栏和弹窗可能同时存在，两个按钮都观察同一份计划。
    func planAction() -> UIButton {
        let control = OrbitUI.button(store.planLabel, filled: true) { [weak self] in
            self?.store.state.togglePlan()
        }
        store.$state.map { $0.plan.contains($0.target.id) }.removeDuplicates()
            .sink { [weak self, weak control] selected in
                guard let self, let control else { return }
                control.configuration?.title = selected ? self.store.text("In plan", "已加入计划")
                    : self.store.text("Add to plan", "加入计划")
                control.configuration?.image = UIImage(systemName: selected ? "checkmark" : "plus")
                self.view.setNeedsLayout()
            }.store(in: &observers)
        return control
    }
    init(_ store: OrbitStore) {
        self.store = store
        super.init(nibName: nil, bundle: nil)
    }
    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError() }
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .space
        view.tintColor = .aurora
    }
}

class ScrollController: OrbitController {
    let scroll = UIScrollView()
    let column = OrbitUI.stack(spacing: 16)
    var insetExperiment = false
    override func viewDidLoad() {
        super.viewDidLoad()
        view.addSubview(scroll)
        let k = store.knobs
        pinToSafeArea(scroll, in: view, left: insetExperiment ? k.left : 0,
                      right: insetExperiment ? k.right : 0, faulty: insetExperiment && k.faulty)
        OrbitUI.attach(column, to: scroll)
        if insetExperiment {
            for isLeft in [true, false] {
                let mask = UIView()
                mask.backgroundColor = UIColor.systemOrange.withAlphaComponent(0.2)
                mask.isUserInteractionEnabled = false
                mask.translatesAutoresizingMaskIntoConstraints = false
                view.addSubview(mask)
                let g = view.safeAreaLayoutGuide
                NSLayoutConstraint.activate([
                    mask.topAnchor.constraint(equalTo: g.topAnchor),
                    mask.bottomAnchor.constraint(equalTo: g.bottomAnchor),
                    mask.widthAnchor.constraint(equalToConstant: isLeft ? k.left : k.right),
                    isLeft ? mask.leftAnchor.constraint(equalTo: g.leftAnchor) : mask.rightAnchor.constraint(equalTo: g.rightAnchor)
                ])
            }
        }
    }
}
