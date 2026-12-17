# iPhone Duo 布局实验室

[在线阅读](https://lmmzzh.github.io/iPhone-Duo-Layout-Lab/) · [下载单文件离线教程](https://github.com/lmmzzh/iPhone-Duo-Layout-Lab/releases/latest/download/iPhone-Duo-Layout-Lab.html) · [查看版本](https://github.com/lmmzzh/iPhone-Duo-Layout-Lab/releases)

[English](README.md) · [中文章节](docs/zh-CN/README.md) · [原生工程](Demo/DuoLayoutLab.xcodeproj)

用一款虚构的观星应用 **Orbit Notes** 学习 iPhone Duo 原生界面适配。找到今晚 20:10 的 Aster Vale，查看星环，加入计划，再尝试折叠、展开和旋转，看看观测任务能否接着做。

<p align="center"><img src="docs/assets/concepts/b-atlas.png" width="310" alt="Orbit Notes 深空沉浸设计概念图，主星体下方有两个观测目标"></p>

*B 稿为设计概念图，由 ImageGen 生成。系统栏位置、实际触摸和折叠效果需在运行的工程中另行验证。*

## 开始使用

1. 用浏览器打开 [交互教程](docs/index.html)。它是自包含 HTML，图片、图形、文案和可复制代码已内嵌。需要启用 JavaScript。只有主动打开外部链接时才需联网。
2. 点首页的「体验 Orbit Notes」，切换目标，加入计划，在折叠、部分展开、完全展开之间切换，再比较横屏和竖屏。顶部可切换中英文、浅深色和下载离线 HTML。按 **/** 搜索正文与代码。
3. 在[第 02 章](docs/index.html#ch02)交换 56 和 12 两组边距，观察 22 点的中心差。[第 13 章](docs/index.html#ch13)有十组故障对照。[第 14 章](docs/index.html#ch14)可导出 Markdown 验收记录。

如果代码托管页面显示 HTML 源码，请将文件下载到本地并用浏览器打开。

## 核对屏幕宽高

[第 00 章](docs/index.html#ch00)按相同倍率并列展示各屏幕。打开[外屏设置页](docs/index.html?preview=settings&pose=closed#ch00)或[内屏设置页](docs/index.html?preview=settings&pose=landscape#ch00)，切换形态时观察同一组控件。选择「同倍率」比较相对大小，选择「1∶1」按每点一个 CSS 像素查看，空间不足时滚动。

| 显示区域 | 布局宽 × 高（pt） | 截图宽 × 高（px） |
|---|---|---|
| 折叠竖屏 | 466 × 678 | 1398 × 2034 |
| 折叠横屏 | 678 × 466 | 2034 × 1398 |
| 内屏竖向 | 669 × 951 | 2007 × 2853 |
| 内屏横向 | 951 × 669 | 2853 × 2007 |

[尺寸表](docs/playgrounds/devices.json)采用 [Apple 的 iPhone Duo 截图规格](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)，把截图宽高分别除以 3 得到全屏布局的参考点数。部分展开仍使用对应方向的内屏画布。橙色折痕、栏宽、模拟摄像头与实验留白只用于讲解。

这些尺寸适合核对示意图。App 在分屏、弹窗、显示缩放或兼容模式下可用的空间会变，原生布局要读当前容器和系统提供的区域。参阅 [Apple 设计指南](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo)。

## 运行原生实验

打开 [Demo/DuoLayoutLab.xcodeproj](Demo/DuoLayoutLab.xcodeproj)，选择 **DuoLayoutLab** 和模拟器。使用包含 iOS 27.1 或更新 SDK 的 Xcode。最低部署版本为 iOS 17。系统分区、保留区域 API 从 iOS 27.1 起可用，旧系统提供主视图详情入口与可控的模拟区域。

在目录里选择 UIKit 或 SwiftUI，进入任一实验。右上角滑杆按钮可查看目标、步骤、预期和参数，书本按钮可打开对应离线章节。用相同窗口、内容、语言和字号对照。工程只使用系统框架和本地虚构数据。

| 编号 | 内容 | 复查重点 |
|---|---|---|
| 01 | 非对称安全区 | 正确实现的中心跟随可用区间移动，错误实现仍停在窗口中心。 |
| 02 | 保留区域 | 按钮应移开或让位给独立入口。橙色只表示模拟区域。 |
| 03 | 内容分区 | 两条路径都应显示同一目标的说明。 |
| 04 | 系统标签栏 | 选中项和计划保留。逐个形态记录实际栏位置。 |
| 05 | 自绘导航 | 只扣除可见栏，检查边缘与相邻按钮的触摸。 |
| 06 | 内容重排 | 先收缩装饰，允许正文和按钮换行、滚动。 |
| 07 | 阅读位置 | 检查同一行与行内进度，接近边界时允许偏移量受限。 |
| 08 | 动态字体 | 标签、当前值与开关各自清晰可读。 |
| 09 | 键盘与弹窗 | 取消保留原地点，完成才更新地点。观察键盘与焦点。 |
| 10 | 状态连续性 | 坐标和倍率保持不变，点自动才复位。 |
| 11 | 导航路径 | 第一次返回到 Lyra Drift 详情，第二次回到目录。 |
| 12 | 混合界面 | 比较嵌入的标签或页面与外层边界，避免内外重复扣减。 |

两套框架共用同一份观测数据。[UIKit 示例](Examples/UIKit)含 Auto Layout 和手写 Frame，[SwiftUI 示例](Examples/SwiftUI)按同一编号排列，另有 [Objective-C 补充示例](Examples/Objective-C/01SafeArea.m)。

## 复核与维护

在工程根目录运行下列命令。文档生成器使用 Python 3.9 或更新版本。编译器、Vision 文字识别和模型测试需要装有 Xcode 的 Mac。

```sh
Scripts/build-docs
Scripts/validate-docs
Scripts/validate-assets --history --ocr
Scripts/validate-examples
swift test
```

[测试说明](Tests/README.md)包含可选的浏览器回归和人工检查路径。另见[设计规范](docs/DESIGN.md)、[素材登记](docs/assets/README.md)、[更新记录](CHANGELOG.md)、[贡献说明](CONTRIBUTING.md)与[许可范围](LICENSE-CONTENT.md)。

## 许可与署名

代码与示例使用 [MIT 许可](LICENSE)，原创教程和图形使用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。复用教程或图形时请署名 **lmmzzh**，附上许可链接并说明修改。详见[许可范围与署名示例](LICENSE-CONTENT.md)。

本项目由社区独立制作，与 Apple 无隶属关系。平台规则请参考 Apple 的[入门介绍](https://developer.apple.com/videos/play/tech-talks/111461/)和[自适应布局讲解](https://developer.apple.com/videos/play/tech-talks/111463/)。星体、时间与地点为虚构数据，示意图展示平面布局，实际交互要在设备上复核。
