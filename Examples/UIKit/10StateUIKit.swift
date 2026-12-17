import UIKit

final class SkyCanvas: UIView {
    let art = UIImageView()
    var centerPoint = CGPoint(x: 0.5, y: 0.5)
    var zoom: CGFloat = 1
    var moved: (CGPoint) -> Void = { _ in }

    override init(frame: CGRect) {
        super.init(frame: frame)
        clipsToBounds = true
        addSubview(art)
        art.contentMode = .scaleAspectFill
        art.clipsToBounds = true
        addGestureRecognizer(UIPanGestureRecognizer(target: self, action: #selector(pan(_:))))
    }
    required init?(coder: NSCoder) { fatalError() }

    override func layoutSubviews() {
        super.layoutSubviews()
        let w = max(bounds.width, bounds.height * 1.5) * zoom
        let h = w / 1.5
        art.frame = CGRect(x: bounds.midX - centerPoint.x * w,
                           y: bounds.midY - centerPoint.y * h, width: w, height: h)
    }

    @objc private func pan(_ gesture: UIPanGestureRecognizer) {
        let delta = gesture.translation(in: self)
        gesture.setTranslation(.zero, in: self)
        centerPoint.x = min(1, max(0, centerPoint.x - delta.x / max(art.bounds.width, 1)))
        centerPoint.y = min(1, max(0, centerPoint.y - delta.y / max(art.bounds.height, 1)))
        moved(centerPoint)
        setNeedsLayout()
    }
}
