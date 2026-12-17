# Orbit Notes · Deep sky / 深空沉浸

**B · Atlas** is the chosen design direction. The portrait study is a concept. Its labels, controls and bar positions have no authority over system behavior. All objects, observations and locations are fictional.

The [screen presets](playgrounds/devices.json) describe [full-screen app renders](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/). The browser scales the complete point grid uniformly. Pose changes swap display axes or partition the inner display at its center. Only content inside that frame can reflow. Reserved-region sizes and navigation examples remain illustrative. Use scene and container geometry in native code.

| Role / 角色 | Night / 深色 | Day / 浅色 |
|---|---|---|
| Canvas / 背景 | #040D1E | #F1F6FC |
| Surface / 面板 | #11213B | #FFFFFF |
| Ink / 主文字 | #F5FAFF | #081B33 |
| Secondary / 次文字 | #B7CBE2 | #435975 |
| Action / 操作 | #8CF5DD | #00675E |
| Secondary action / 次操作 | #ABE3FC | #185880 |
| Action text / 按钮文字 | #04212A | #FFFFFF |
| Art label / 图上标注 | White on ink navy | White on ink navy |

- **Hierarchy** — Use a system large title for the current object, monospaced digits for its time and a single filled plan action. Headings use bold system title styles. Body, captions and buttons use Dynamic Type. Use SF Symbols through system APIs only. No bundled fonts.
- **Space** — 4 pt grid, 12 pt between actions, 16 pt page gutter, 16 pt continuous card corners and 22 pt button corners. Aim for at least 44 × 44 pt targets. A long translation can wrap. A short window shrinks the illustration before body copy and keeps scrolling available.
- **Identity** — Carry the target ID, plan membership, selected tab, query, reading anchor, map point and scale outside disposable views. Keep time legible on its own dark field. On wide canvases use separate art and planning columns if their measured contents fit. Fall back to a stack.
- **Artwork** — A warm diagonal ring, an indigo cloud and an iron moon define the three targets. The imagery is decorative. Names, times, selection and actions remain native controls. Use the same artwork in day and night modes.

## 八类界面

| 场景 | 排版与检查 |
|---|---|
| 探索 | 主星体与时间为焦点。改变左右留白，比较两个中心，保留详情和计划入口。 |
| 收藏 | 限制阅读行宽。改变窗口后核对同一行和行内位置。 |
| 详情 | 星体图和记录分区，折成单栏仍可打开说明。 |
| 星图 | 区分自动取景和手动缩放，保留逻辑中心。 |
| 地点 | 保留输入，确认才更新地点，键盘出现时可取消或完成。 |
| 入门 | 短窗口先减少装饰高度，正文和继续按钮可滚动到达。 |
| 设置 | 长翻译、大字号下将值与开关重排，保留可访问名称。 |
| 导航 | 比较系统栏与自绘栏，核对占位、选中项及边缘触摸。 |

All pixel checks against runtime images must use a recorded device, pose, OS version, language, text size and framework. A browser diagram cannot verify system gestures or device geometry.
