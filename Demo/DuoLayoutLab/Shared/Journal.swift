import Foundation

struct JournalRow: Identifiable {
    let id: String
    let target: Target
    let number: Int
    static let archive = (1...36).map { number in
        JournalRow(id: String(format: "r%02d", number),
                   target: Target.sky[(number - 1) % Target.sky.count], number: number)
    }
}

extension OrbitStore {
    var journal: [JournalRow] {
        Target.sky.filter { state.plan.contains($0.id) }.map { JournalRow(id: $0.id, target: $0, number: 0) }
            + JournalRow.archive
    }
    func heading(_ row: JournalRow) -> String {
        let prefix = row.number == 0 ? text("Tonight", "今晚") : text("Night", "观测夜") + " \(row.number)"
        return prefix + "  ·  " + row.target.name + "  ·  " + row.target.time
    }
    func caption(_ row: JournalRow) -> String {
        if knobs.longText || row.number.isMultiple(of: 4) {
            return chinese ? row.target.noteZH : row.target.note
        }
        return state.site
    }
}
