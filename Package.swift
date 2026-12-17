// swift-tools-version: 5.9
import PackageDescription

// The platform-neutral models are also compiled directly by the app target.
let package = Package(
    name: "LayoutChecks",
    platforms: [.macOS(.v13)],
    targets: [
        .target(name: "OrbitCore", path: "Demo/DuoLayoutLab/Shared",
                exclude: ["OrbitStore.swift", "Labels.swift", "Journal.swift", "SkyReadout.swift"],
                sources: ["Observation.swift", "KeepOut.swift"]),
        .testTarget(name: "LayoutTests", dependencies: ["OrbitCore"], path: "Tests/LayoutTests"),
        .testTarget(name: "StateTests", dependencies: ["OrbitCore"], path: "Tests/StateTests")
    ]
)
