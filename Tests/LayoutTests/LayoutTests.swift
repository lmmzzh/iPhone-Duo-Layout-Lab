#if canImport(CoreGraphics)
import CoreGraphics
#endif
import XCTest
@testable import OrbitCore

final class LayoutTests: XCTestCase {
    func testOriginAndWidthShareCoordinates() {
        let box = CGRect(x: 27, y: 10, width: 390, height: 500)
        for l in stride(from: 0, through: 76, by: 2) {
            for r in stride(from: 0, through: 76, by: 2) {
                let left = CGFloat(l), right = CGFloat(r)
                let good = LayoutMeasure.viewport(box, left: left, right: right, faulty: false)
                let bad = LayoutMeasure.viewport(box, left: left, right: right, faulty: true)
                XCTAssertEqual(good.width, bad.width)
                XCTAssertEqual(good.minX, box.minX + left)
                XCTAssertEqual(good.maxX, box.maxX - right)
                XCTAssertEqual(good.midX - bad.midX, (left - right) / 2)
            }
        }
    }
    func testNarrowAndInvalidWidthsAreClamped() {
        let b = CGRect(x: 0, y: 0, width: 64, height: 100)
        XCTAssertEqual(LayoutMeasure.viewport(b, left: 56, right: 80, faulty: false).width, 0)
        XCTAssertEqual(LayoutMeasure.viewport(b, left: -5, right: -2, faulty: false), b)
    }
    func testAllocationAccountsForCopyAndHeight() {
        XCTAssertTrue(LayoutMeasure.canPair(width: 626, height: 260, art: 280, text: 330))
        XCTAssertFalse(LayoutMeasure.canPair(width: 625, height: 260, art: 280, text: 330))
        XCTAssertFalse(LayoutMeasure.canPair(width: 720, height: 210, art: 280, text: 330))
        XCTAssertFalse(LayoutMeasure.canPair(width: 720, height: 400, art: 280, text: 500))
    }
    func testEntireMarkerAvoidsBothKinds() {
        for width in [180, 320, 430, 740, 912] {
            for mode in 0...2 {
                let area = CGRect(x: 8, y: 16, width: width, height: 270)
                let blocks = KeepOut.simulated(in: area, mode: mode)
                let good = KeepOut.placement(in: area, avoiding: blocks, faulty: false)
                let bad = KeepOut.placement(in: area, avoiding: blocks, faulty: true)
                XCTAssertNotNil(good)
                XCTAssertTrue(area.contains(good!))
                XCTAssertGreaterThanOrEqual(good!.width, 44)
                XCTAssertTrue(blocks.allSatisfy { !$0.intersects(good!) })
                XCTAssertTrue(blocks.contains { $0.intersects(bad!) })
            }
        }
    }
    func testExternalActionWhenNoAreaRemains() {
        let small = CGRect(x: 0, y: 0, width: 70, height: 300)
        let covered = CGRect(x: 0, y: 0, width: 390, height: 430)
        XCTAssertNil(KeepOut.placement(in: small, avoiding: [], faulty: false))
        XCTAssertNil(KeepOut.placement(in: covered, avoiding: [covered], faulty: false))
    }
}
