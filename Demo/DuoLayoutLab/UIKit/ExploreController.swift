import UIKit

final class ExploreController: ScrollController {
    private let header = OrbitUI.stack()
    private let pair = OrbitUI.stack(spacing: 16)
    private let image = OrbitUI.photo(Target.sky[0])
    private let objectName = OrbitUI.label("", .largeTitle, bold: true)
    private let time = OrbitUI.label("", .headline, color: .white)
    private let actions = OrbitUI.stack()
    private let options = OrbitUI.stack()
    private var imageHeight: NSLayoutConstraint!
    private var planWidth: NSLayoutConstraint!

    override func viewDidLoad() {
        super.viewDidLoad()
        column.addArrangedSubview(OrbitUI.label("Orbit Notes", .headline, color: .quiet))
        header.addArrangedSubview(OrbitUI.label(store.text("Tonight", "今晚"), .largeTitle, bold: true))
        let date = OrbitUI.label(store.date, .subheadline)
        date.textAlignment = .right
        header.addArrangedSubview(date)
        column.addArrangedSubview(header)

        let badge = OrbitUI.stack([time])
        badge.backgroundColor = UIColor(rgb: 0x040D1E)
        badge.layer.cornerRadius = 14
        badge.isLayoutMarginsRelativeArrangement = true
        badge.directionalLayoutMargins = .init(top: 6, leading: 12, bottom: 6, trailing: 12)
        badge.translatesAutoresizingMaskIntoConstraints = false
        image.addSubview(badge)
        imageHeight = image.heightAnchor.constraint(equalToConstant: 210)
        NSLayoutConstraint.activate([
            imageHeight,
            badge.topAnchor.constraint(equalTo: image.topAnchor, constant: 12),
            badge.trailingAnchor.constraint(equalTo: image.trailingAnchor, constant: -12),
            badge.leadingAnchor.constraint(greaterThanOrEqualTo: image.leadingAnchor, constant: 8)
        ])
        pair.addArrangedSubview(image)
        objectName.textAlignment = .center
        let controls = OrbitUI.stack([objectName, actions, options], spacing: 16)
        pair.addArrangedSubview(controls)
        planWidth = controls.widthAnchor.constraint(equalToConstant: 330)
        column.addArrangedSubview(pair)
        actions.addArrangedSubview(OrbitUI.button(store.detailLabel) { [weak self] in self?.showDetails() })
        actions.addArrangedSubview(planAction())
        options.distribution = .fillEqually
        refresh()
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let width = max(0, scroll.bounds.width - 32)
        guard width > 0 else { return }
        let size = scroll.bounds.size
        let text = UIFontMetrics(forTextStyle: .title1).scaledValue(for: 330, compatibleWith: traitCollection)
        let wide = LayoutMeasure.canPair(width: width, height: size.height, art: 280, text: text)
        planWidth.constant = text
        if planWidth.isActive != wide {
            planWidth.isActive = false
            pair.axis = wide ? .horizontal : .vertical
            pair.alignment = wide ? .center : .fill
            planWidth.isActive = wide
        }
        imageHeight.constant = min(370, max(wide ? 240 : 138, min(width * 0.65, size.height * 0.44)))
        fitActions(header, width: width)
        let available = wide ? text : width
        fitActions(actions, width: available)
        let horizontal = available >= 288 && !traitCollection.preferredContentSizeCategory.isAccessibilityCategory
        let axis: NSLayoutConstraint.Axis = horizontal ? .horizontal : .vertical
        if options.axis != axis { options.axis = axis }
    }

    private func refresh() {
        let item = store.current
        image.image = UIImage(named: item.id)
        objectName.text = item.name
        time.text = item.time
        options.arrangedSubviews.forEach { $0.removeFromSuperview() }
        for object in store.others {
            let button = UIButton(type: .custom)
            let photo = OrbitUI.photo(object)
            let card = OrbitUI.stack([
                OrbitUI.label(object.name, .headline, color: .white),
                OrbitUI.label(object.time, .subheadline, color: .white)
            ], spacing: 4)
            card.isLayoutMarginsRelativeArrangement = true
            card.directionalLayoutMargins = .init(top: 8, leading: 12, bottom: 10, trailing: 12)
            card.backgroundColor = UIColor.black.withAlphaComponent(0.67)
            for part: UIView in [photo, card] {
                part.translatesAutoresizingMaskIntoConstraints = false
                part.isUserInteractionEnabled = false
                button.addSubview(part)
                NSLayoutConstraint.activate([
                    part.leftAnchor.constraint(equalTo: button.leftAnchor),
                    part.rightAnchor.constraint(equalTo: button.rightAnchor),
                    part.bottomAnchor.constraint(equalTo: button.bottomAnchor)
                ])
            }
            photo.topAnchor.constraint(equalTo: button.topAnchor).isActive = true
            card.topAnchor.constraint(greaterThanOrEqualTo: button.topAnchor, constant: 26).isActive = true
            photo.setContentCompressionResistancePriority(UILayoutPriority(1), for: .vertical)
            button.accessibilityLabel = object.name + ", " + object.time
            button.addAction(UIAction { [weak self] _ in
                self?.store.state.target = object
                self?.refresh()
            }, for: .touchUpInside)
            button.heightAnchor.constraint(greaterThanOrEqualToConstant: 106).isActive = true
            button.clipsToBounds = true
            button.layer.cornerRadius = 16
            options.addArrangedSubview(button)
        }
        view.setNeedsLayout()
    }
    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        if objectName.text != store.current.name { refresh() }
    }
    private func showDetails() {
        let detail = ScrollController(store)
        detail.loadViewIfNeeded()
        let photo = OrbitUI.photo(store.current)
        photo.heightAnchor.constraint(equalToConstant: 240).isActive = true
        [photo, OrbitUI.label(store.current.name, .largeTitle, bold: true),
         OrbitUI.label(store.current.time, .headline, color: .aurora), OrbitUI.label(store.note),
         detail.planAction(),
         OrbitUI.button(store.text("Done", "完成"), filled: true) { [weak detail] in
             detail?.dismiss(animated: true)
         }].forEach { detail.column.addArrangedSubview($0) }
        present(detail, animated: true)
    }
}
