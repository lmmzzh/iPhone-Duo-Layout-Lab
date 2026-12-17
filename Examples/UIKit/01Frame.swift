import UIKit

final class FrameSky: UIView {
    let sky = UIView()
    override init(frame: CGRect) {
        super.init(frame: frame)
        addSubview(sky)
        sky.backgroundColor = .systemTeal
    }
    required init?(coder: NSCoder) { fatalError("Use init(frame:)") }

    override func layoutSubviews() {
        super.layoutSubviews()
        let safe = safeAreaLayoutGuide.layoutFrame
        let width = min(safe.width, 560)
        sky.frame = CGRect(x: safe.midX - width / 2, y: safe.minY,
                           width: width, height: safe.height)
    }
}
