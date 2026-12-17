import UIKit

@MainActor
func makeDetails(_ store: OrbitStore) -> UIViewController {
    func notes() -> ScrollController {
        let details = ScrollController(store)
        details.loadViewIfNeeded()
        let action = details.planAction()
        let rows = [OrbitUI.label(store.current.name, .title1, bold: true),
                    OrbitUI.label(store.state.site, .headline, color: .aurora),
                    OrbitUI.label(store.note), action]
        rows.forEach { details.column.addArrangedSubview($0) }
        return details
    }
    let art = ScrollController(store)
    art.loadViewIfNeeded()
    let image = OrbitUI.photo(store.current)
    image.heightAnchor.constraint(equalToConstant: 260).isActive = true
    art.column.addArrangedSubview(image)
    art.column.addArrangedSubview(OrbitUI.label(store.current.name + " · " + store.current.time, .title1, bold: true))
    art.column.addArrangedSubview(OrbitUI.button(store.detailLabel) { [weak art] in
        let detail = notes()
        detail.column.addArrangedSubview(OrbitUI.button(store.text("Done", "完成")) { [weak detail] in
            detail?.dismiss(animated: true)
        })
        art?.present(detail, animated: true)
    })
    return skyArrangement(art: art, notes: notes())
}
