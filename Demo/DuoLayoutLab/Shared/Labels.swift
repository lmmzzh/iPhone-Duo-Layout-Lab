import Foundation

extension OrbitStore {
    var reminder: String {
        knobs.longText
        ? text("Remind me when the selected target reaches its best viewing position above the western ridge",
               "当所选天体越过西侧山脊，到达今晚的最佳观测位置时提醒我")
        : text("Observation reminders", "观测提醒")
    }
    var chooseLabel: String { text("Observation site", "观测地点") }
    var searchLabel: String { text("Try Cedar", "试试 Cedar") }
    var saveLabel: String { text("Done", "完成") }
    var cancelLabel: String { text("Cancel", "取消") }
}
