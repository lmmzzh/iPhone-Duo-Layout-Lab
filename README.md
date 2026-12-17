# iPhone Duo Layout Lab

[Read the guide](https://lmmzzh.github.io/iPhone-Duo-Layout-Lab/?lang=en) · [中文教程](https://lmmzzh.github.io/iPhone-Duo-Layout-Lab/) · [Download the offline HTML](https://github.com/lmmzzh/iPhone-Duo-Layout-Lab/releases/latest/download/iPhone-Duo-Layout-Lab.html)

[简体中文](README.zh-CN.md) · [English chapters](docs/en/README.md) · [Xcode project](Demo/DuoLayoutLab.xcodeproj)

An independent, bilingual field guide to adaptive UIKit and SwiftUI layouts. Follow a fictional night of observations in **Orbit Notes**. Find Aster Vale at 20:10, add it to tonight’s plan and keep your place while the available space changes.

<p align="center"><img src="docs/assets/concepts/b-atlas.png" width="310" alt="Orbit Notes deep sky design concept with a ringed planet and two observation times below it"></p>

*Design concept B, created with ImageGen. Check system controls and gestures in the running project.*

## Try the guide

1. Open [docs/index.html](docs/index.html) in a browser from a local copy. The single file contains all lessons, images, diagrams and example source. JavaScript is required. External links open only on request.
2. Choose **EN** in the top bar, or open [the English entry](docs/index.html?lang=en). Press **/** to search chapters and code. Try the interactive Orbit Notes prototype.
3. In [chapter 02](docs/index.html?lang=en#ch02), set the insets to 56 and 12. Swap the edges and watch the center move 22 points. [Chapter 13](docs/index.html?lang=en#ch13) has ten controlled failures. [Chapter 14](docs/index.html?lang=en#ch14) exports a Markdown checklist.

A repository file viewer may show the HTML source. Open the downloaded file in a browser for the interactive version.

## Check the display geometry

[Chapter 00](docs/index.html?lang=en#ch00) shows the four full-screen sizes at one scale. Compare the [outer Settings screen](docs/index.html?lang=en&preview=settings&pose=closed#ch00) with the [inner Settings screen](docs/index.html?lang=en&preview=settings&pose=landscape#ch00). Select **Same scale** to compare relative size. Select **1∶1** to inspect one CSS pixel per point and scroll if necessary.

| Display | Width × height in points | Screenshot in pixels |
|---|---|---|
| Closed portrait | 466 × 678 | 1398 × 2034 |
| Closed landscape | 678 × 466 | 2034 × 1398 |
| Inner portrait | 669 × 951 | 2007 × 2853 |
| Inner landscape | 951 × 669 | 2853 × 2007 |

The [display model](docs/playgrounds/devices.json) divides [Apple’s screenshot dimensions](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) by three to define the reference full-screen point grid. A partial fold uses the same inner canvas in its orientation. The fold band, bars, simulated camera and insets are teaching aids.

Use the reference to check illustrations. Split View, sheets, Display Zoom and compatibility modes can change the space available to an app. In production, measure the container and system regions at runtime. See [Designing for iPhone Duo](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo).

## Run the native labs

Open [Demo/DuoLayoutLab.xcodeproj](Demo/DuoLayoutLab.xcodeproj) in Xcode with an iOS 27.1 or newer SDK. Select the **DuoLayoutLab** scheme and a simulator. The app targets iOS 17 and later. iOS 27.1 introduces the system arrangement and reserved-region APIs used here. Earlier versions keep an accessible primary route and support the simulated obstacles.

Choose SwiftUI or UIKit in the catalog. The sliders button opens instructions and parameters. The book button opens the bundled lesson. Use the same target, language, text size and window when comparing implementations. The native sample uses system frameworks and local fixtures only.

| Lab | Subject | SwiftUI | UIKit |
|---|---|---|---|
| 01 | Safe Area | [Source](Examples/SwiftUI/01SafeArea.swift) | [Source](Examples/UIKit/01SafeAreaUIKit.swift) |
| 02 | Reserved Regions | [Source](Examples/SwiftUI/02Regions.swift) | [Source](Examples/UIKit/02RegionsUIKit.swift) |
| 03 | Arrangement Views | [Source](Examples/SwiftUI/03Arrangement.swift) | [Source](Examples/UIKit/03ArrangementUIKit.swift) |
| 04 | System Tab Bar | [Source](Examples/SwiftUI/04SystemTabs.swift) | [Source](Examples/UIKit/04SystemTabsUIKit.swift) |
| 05 | Custom Tab Bar | [Source](Examples/SwiftUI/05CustomTabs.swift) | [Source](Examples/UIKit/05CustomTabsUIKit.swift) |
| 06 | Adaptive Layout | [Source](Examples/SwiftUI/06AdaptiveLayout.swift) | [Source](Examples/UIKit/06AdaptiveLayoutUIKit.swift) |
| 07 | Scroll Views | [Source](Examples/SwiftUI/07Reading.swift) | [Source](Examples/UIKit/07ReadingUIKit.swift) |
| 08 | Dynamic Type | [Source](Examples/SwiftUI/08DynamicType.swift) | [Source](Examples/UIKit/08DynamicTypeUIKit.swift) |
| 09 | Keyboard & Sheet | [Source](Examples/SwiftUI/09Keyboard.swift) | [Source](Examples/UIKit/09KeyboardUIKit.swift) |
| 10 | State Preservation | [Source](Examples/SwiftUI/10State.swift) | [Source](Examples/UIKit/10StateUIKit.swift) |
| 11 | Navigation | [Source](Examples/SwiftUI/11Navigation.swift) | [Source](Examples/UIKit/11NavigationUIKit.swift) |
| 12 | UIKit & SwiftUI | [Source](Examples/SwiftUI/12Bridge.swift) | [Source](Examples/UIKit/12BridgeUIKit.swift) |

Additional safe-area examples cover [manual frames](Examples/UIKit/01Frame.swift) and [Objective-C](Examples/Objective-C/01SafeArea.m). For the design system and visual records, see [design notes](docs/DESIGN.md), [asset origins](docs/assets/README.md) and the [verification matrix](Tests/README.md).

## Reproduce the checks

Run from the project root. The compiler, Vision OCR and model tests use a Mac with Xcode. The document builder requires Python 3.9 or later.

```sh
Scripts/build-docs
Scripts/validate-docs
Scripts/validate-assets --history --ocr
Scripts/validate-examples
swift test
```

The optional [browser suite](Scripts/validate-browser.cjs) expects an existing Playwright Core installation and a Chromium browser. Details are in [Tests](Tests/README.md). The reader and the native demo need neither Playwright nor an AI service.

This community project is independent of Apple. [Apple’s introduction](https://developer.apple.com/videos/play/tech-talks/111461/) and [layout session](https://developer.apple.com/videos/play/tech-talks/111463/) explain the platform behavior. All observation names, times and locations here are fictional. The display frames follow the screenshot sizes above. Insets and obstructions are teaching inputs.

## Licenses

Code and examples use the [MIT License](LICENSE). The original tutorial and graphics use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit **lmmzzh** when reusing the tutorial or graphics. See [scope and attribution](LICENSE-CONTENT.md) for mixed files and exceptions.

[Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md)
