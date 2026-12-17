#if canImport(CoreGraphics)
import CoreGraphics
#endif
import XCTest
@testable import OrbitCore

final class StateTests: XCTestCase {
    func testPlanUsesIdentity() {
        var state = ObservationState()
        XCTAssertEqual(state.target.time, "20:10")
        state.togglePlan()
        state.target = Target.sky[1]
        state.togglePlan()
        state.togglePlan()
        XCTAssertEqual(state.plan, ["aster"])
        XCTAssertEqual(Set(Target.sky.map(\.id)).count, 3)
    }
    func testDraftSearchAndCommittedSiteRemainSeparate() {
        var state = ObservationState()
        state.query = "cEdAR"
        XCTAssertEqual(state.locations, ["Cedar Ridge", "Cedar Lake"])
        state.pendingSite = "Cedar Lake"
        XCTAssertEqual(state.site, "Cedar Ridge")
        state.site = state.pendingSite
        XCTAssertEqual(state.site, "Cedar Lake")
        state.query = "never"
        XCTAssertTrue(state.locations.isEmpty)
    }
    func testLogicalPositionInNewGeometry() {
        let anchor = ReadingAnchor(id: "r12", fraction: 0.25)
        let row = CGRect(x: 0, y: 560, width: 320, height: 160)
        XCTAssertEqual(anchor.y(in: row, maximum: 800), 600)
        XCTAssertEqual(anchor.y(in: row, maximum: 580), 580)
        XCTAssertEqual(ReadingAnchor(id: "r12", fraction: -1).fraction, 0)
        XCTAssertEqual(ReadingAnchor(id: "r12", fraction: 1.8).fraction, 1)
    }
    func testWindowDoesNotRecenterMap() {
        var map = SkyViewport()
        XCTAssertTrue(map.automatic)
        map.zoom(to: 2)
        map.move(to: .init(x: 0.25, y: 0.75))
        XCTAssertFalse(map.automatic)
        let a = map.offset(for: CGSize(width: 480, height: 320))
        let b = map.offset(for: CGSize(width: 960, height: 640))
        XCTAssertEqual(a.width * 2, b.width)
        XCTAssertEqual(a.height * 2, b.height)
        XCTAssertEqual(map.point, CGPoint(x: 0.25, y: 0.75))
        map.zoom(to: 9)
        XCTAssertEqual(map.scale, 4)
        map.move(to: .init(x: 3, y: -0.5))
        XCTAssertEqual(map.point, .init(x: 1, y: 0))
    }
    func testBackPathIndependentOfSelection() {
        var state = ObservationState()
        state.target = Target.sky[1]
        state.path = [state.target.id, "map"]
        state.tab = 2
        _ = state.path.popLast()
        XCTAssertEqual(state.path.last, "lyra")
        XCTAssertEqual(state.target, Target.sky[1])
        XCTAssertEqual(state.tab, 2)
    }
}
