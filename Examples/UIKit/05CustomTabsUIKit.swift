import UIKit

@MainActor
func installBar(content: UIView, bar: UIView, in parent: UIView,
                rail: Bool, visible: Bool, faulty: Bool) {
    let group = UIStackView(arrangedSubviews: rail ? [bar, content] : [content, bar])
    group.axis = rail ? .horizontal : .vertical
    parent.addSubview(group)
    group.translatesAutoresizingMaskIntoConstraints = false
    let guide = parent.safeAreaLayoutGuide
    let size = rail ? bar.widthAnchor : bar.heightAnchor
    let length = size.constraint(equalToConstant: 64)
    length.priority = .defaultHigh
    bar.isHidden = !visible
    let twice: CGFloat = visible && faulty ? 64 : 0
    NSLayoutConstraint.activate([
        length, group.leadingAnchor.constraint(equalTo: guide.leadingAnchor, constant: rail ? twice : 0),
        group.trailingAnchor.constraint(equalTo: guide.trailingAnchor),
        group.topAnchor.constraint(equalTo: guide.topAnchor),
        group.bottomAnchor.constraint(equalTo: guide.bottomAnchor, constant: rail ? 0 : -twice)
    ])
}
