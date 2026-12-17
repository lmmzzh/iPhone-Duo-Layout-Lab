# Verification / 验证方式

## Reproducible checks

- `Scripts/build-docs --check` compares the single-file reader with its sources. Run `Scripts/build-docs` to regenerate it.
- `Scripts/validate-docs` checks chapters, failure mappings, links, resource membership and copied example text. It makes no network requests.
- `Scripts/validate-examples` checks each Swift file independently and then checks the combined iOS sources. It also syntax-checks the Objective-C file. Use Xcode for the full app build.
- `swift test` runs the model and geometry tests from [LayoutTests](LayoutTests) and [StateTests](StateTests). The package is separate from the app and has no external dependencies.
- `Scripts/validate-assets --history --ocr` checks local candidates, the asset registry, PNG metadata and reachable Git objects. The OCR flag uses local macOS Vision. Add `--terms` with the path to an external, private UTF-8 list. The optional `--archive` accepts a ZIP with project-relative members. Repeat `--export` for separately downloaded documents. Review flagged categories privately.
- The optional `node Scripts/validate-browser.cjs` expects an existing `playwright-core` installation and its Chromium browser or `BROWSER_BIN` pointing to a Chromium executable. The test runs offline, captures clipboard writes in memory and verifies chapter changes, the prototype, failure toggles, export integrity and viewport overflow.

- With the same browser setup, `node Scripts/validate-geometry.cjs` checks both language editions at six browser sizes. It compares rendered rectangles with independent reference dimensions, verifies the two fold directions and checks the PNG headers of six @3x browser captures. Pass a saved HTML file as its argument to check an offline export. Set `DUO_DISPLAY_OUTPUT` to a local directory outside the public files to retain the images.

## Manual observations to collect

| Check | Conditions | Evidence |
|---|---|---|
| Layout | Closed, partially open and open in both orientations, ordinary phone, split window | Record actual safe area, reserved regions, overlap and bar placement |
| Content | Long translation, accessibility type, both appearances | Reach the final action, listen to control labels |
| Continuity | Select Lyra Drift, read Night 12, type Cedar, zoom and resize | Compare IDs, reading line, draft, focus, path and center |
| Interaction | System and custom bars | Hit centers, edges, neighbors and old positions. Check system gestures |
| Availability | iOS 17 through 27.0 and iOS 27.1 or later | Verify fallback entry and current APIs separately |

Use the [checklist](../docs/index.html#ch14) to record observations. Browser behavior and passing compiler checks cannot establish native behavior.

验证分为静态检查、工程构建、运行画面与操作回归。网页全屏基准来自截图尺寸，边距、栏位和遮挡区域是教学参数。原生端仍需记录真实设备形态、输入、焦点、滚动和手势。检查结果按条件分别登记。
