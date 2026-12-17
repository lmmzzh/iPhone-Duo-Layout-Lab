import SwiftUI
import WebKit

struct GuideReader: UIViewRepresentable {
    let chapter: Int
    let lab: Int
    let chinese: Bool
    let kit: Bool
    func makeCoordinator() -> ReaderPolicy { ReaderPolicy() }

    func makeUIView(context: Context) -> WKWebView {
        let view = WKWebView()
        view.navigationDelegate = context.coordinator
        if let file = Bundle.main.url(forResource: "index", withExtension: "html") {
            var parts = URLComponents(url: file, resolvingAgainstBaseURL: false)
            parts?.query = "native=1&lab=\(lab)&lang=" + (chinese ? "zh" : "en") + "&kit=" + (kit ? "ui" : "swift")
            parts?.fragment = String(format: "ch%02d", chapter)
            view.loadFileURL(parts?.url ?? file, allowingReadAccessTo: file)
        }
        return view
    }
    func updateUIView(_ view: WKWebView, context: Context) {}
}

final class ReaderPolicy: NSObject, WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if url.isFileURL { decisionHandler(.allow); return }
        if action.navigationType == .linkActivated, url.scheme == "https", url.host == "developer.apple.com" {
            UIApplication.shared.open(url)
        }
        decisionHandler(.cancel)
    }
}
