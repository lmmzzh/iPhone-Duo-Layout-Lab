#if canImport(CoreGraphics)
import CoreGraphics
#endif
import Foundation

enum KeepOut {
    static func simulated(in box: CGRect, mode: Int) -> [CGRect] {
        let split = CGRect(x: box.midX - 12, y: box.minY, width: 24, height: box.height)
        let lens = CGRect(x: box.midX - 36, y: box.minY + 12, width: 72, height: 58)
        return mode == 0 ? [lens] : mode == 1 ? [split] : [split, lens]
    }

    // 先试原位，再检查四角和两个边中点。没有完整热区时使用外部入口。
    static func placement(in box: CGRect, avoiding blocks: [CGRect], faulty: Bool) -> CGRect? {
        let side: CGFloat = 52
        let inner = box.insetBy(dx: 12, dy: 12)
        guard inner.width >= side, inner.height >= side else { return nil }
        for y in [inner.minY, inner.maxY - side] {
            for x in [inner.midX - side / 2, inner.maxX - side, inner.minX] {
                let hit = CGRect(x: x, y: y, width: side, height: side)
                if faulty || !blocks.contains(where: { $0.intersects(hit) }) { return hit }
            }
        }
        return nil
    }
}
