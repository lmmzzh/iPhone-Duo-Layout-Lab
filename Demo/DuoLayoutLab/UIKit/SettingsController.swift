import UIKit

final class SettingsController: ScrollController {
    private var row: WrappingSettingRow!
    override func viewDidLoad() {
        super.viewDidLoad()
        column.addArrangedSubview(OrbitUI.label(store.tabs[3], .largeTitle, bold: true))
        row = WrappingSettingRow(title: store.reminder, detail: store.state.site)
        row.control.isOn = store.state.notifications
        row.control.addAction(UIAction { [weak self] _ in
            guard let self else { return }
            self.store.state.notifications = self.row.control.isOn
        }, for: .valueChanged)
        column.addArrangedSubview(row)
        column.addArrangedSubview(OrbitUI.button(store.text("Choose a location", "选择观测地点"), icon: "location") { [weak self] in
            guard let self else { return }
            self.pickSite { [weak self] in self?.row.value.text = self?.store.state.site }
        })
        column.addArrangedSubview(OrbitUI.label(
            store.text("This switch only changes the sample. No notifications are scheduled.",
                       "开关只改变示例状态，不会发送通知。"), .footnote, color: .quiet))
    }
}

final class IntroductionController: ScrollController {
    private let photo = OrbitUI.photo(Target.sky[0])
    private var photoHeight: NSLayoutConstraint!
    override func viewDidLoad() {
        super.viewDidLoad()
        photo.image = UIImage(named: store.current.id)
        photoHeight = photo.heightAnchor.constraint(equalToConstant: 180)
        photoHeight.isActive = true
        column.addArrangedSubview(photo)
        let content = OrbitUI.stack([OrbitUI.label(store.text("Your first night", "第一次观测"), .largeTitle, bold: true),
                                     OrbitUI.label(store.note)], spacing: 16)
        if store.knobs.longText { content.addArrangedSubview(OrbitUI.label(store.reminder)) }
        content.addArrangedSubview(OrbitUI.button(store.text("Continue", "继续"), filled: true) { [weak self] in
            guard let self else { return }
            self.present(ExploreController(self.store), animated: true)
        })
        column.addArrangedSubview(content)
    }
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let horizontal = scroll.bounds.width > 650 && !traitCollection.preferredContentSizeCategory.isAccessibilityCategory
        let axis: NSLayoutConstraint.Axis = horizontal ? .horizontal : .vertical
        if column.axis != axis {
            column.axis = axis
            column.alignment = horizontal ? .center : .fill
            column.distribution = horizontal ? .fillEqually : .fill
        }
        photoHeight.constant = min(320, max(96, scroll.bounds.height * 0.38))
    }
}
