import OSLog
import SwiftUI
import UniformTypeIdentifiers
import WebKit

let log = Logger(subsystem: "com.smetsson.bumper", category: "app")

/// Shows the web app that is bundled in the `web` folder.
struct WebScreen: UIViewRepresentable {
    func makeCoordinator() -> Bridge { Bridge() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundledFiles(), forURLScheme: "bumper")
        config.userContentController.add(context.coordinator, name: "bumper")
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.07, green: 0.063, blue: 0.059, alpha: 1)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        context.coordinator.web = web
        // The address must never change: the saved training belongs to it
        web.load(URLRequest(url: URL(string: "bumper://app/index.html")!))
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {}
}

/// Receives messages from native.js.
final class Bridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    weak var web: WKWebView?
    private let sounds = SoundPlayer()
    private let backup = BackupStore()
    private let lockScreen = LockScreen()

    override init() {
        super.init()
        backup.onChange = { [weak self] in self?.offerBackup() }
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "ready":
            log.notice("page ready")
            offerBackup()
        case "cues":
            let list = (body["list"] as? [[String: Any]] ?? []).compactMap(Cue.init)
            sounds.schedule(list)
        case "live":
            lockScreen.show((body["list"] as? [[String: Any]] ?? []).compactMap(LockScreen.Step.init), day: body["day"] as? String ?? "")
        case "test":
            let now = Date()
            sounds.schedule([Cue(time: now.addingTimeInterval(0.2), kind: .go, say: body["say"] as? String)])
        case "awake":
            UIApplication.shared.isIdleTimerDisabled = body["on"] as? Bool ?? false
        case "backup":
            if let text = body["text"] as? String { backup.save(text, sessions: body["count"] as? Int ?? 0) }
        case "copy":
            UIPasteboard.general.string = body["text"] as? String
        case "share":
            if let text = body["text"] as? String { share(text, name: body["name"] as? String ?? "bumper-backup.json") }
        default:
            break
        }
    }

    private func offerBackup() {
        guard let text = backup.best(), let json = try? JSONEncoder().encode(text) else { return }
        web?.evaluateJavaScript("self.foundBackup?.(\(String(decoding: json, as: UTF8.self)))")
    }

    private func share(_ text: String, name: String) {
        let file = FileManager.default.temporaryDirectory.appendingPathComponent((name as NSString).lastPathComponent)
        guard (try? text.write(to: file, atomically: true, encoding: .utf8)) != nil,
              let root = web?.window?.rootViewController else { return }
        root.present(UIActivityViewController(activityItems: [file], applicationActivities: nil), animated: true)
    }

    func webView(_ web: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, url.scheme != "bumper", url.scheme != "about" else { return decisionHandler(.allow) }
        if url.scheme == "https" { UIApplication.shared.open(url) }
        decisionHandler(.cancel)
    }

    /// iOS may drop the page when memory is low. The running session is saved, so loading again picks it up.
    func webViewWebContentProcessDidTerminate(_ web: WKWebView) { web.reload() }

    #if DEBUG
    /// Lets the automatic build check drive the app: runs the script in BUMPER_JS once the page has loaded.
    func webView(_ web: WKWebView, didFinish navigation: WKNavigation!) {
        guard let script = ProcessInfo.processInfo.environment["BUMPER_JS"] else { return }
        web.evaluateJavaScript(script) { _, error in
            if let error { log.error("BUMPER_JS failed: \(String(describing: error), privacy: .public)") }
        }
    }
    #endif
}

/// Serves the bundled web files at bumper://app/
final class BundledFiles: NSObject, WKURLSchemeHandler {
    func webView(_ web: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, let root = Bundle.main.resourceURL?.appendingPathComponent("web").standardizedFileURL else {
            return task.didFailWithError(URLError(.badURL))
        }
        let path = url.path.isEmpty || url.path == "/" ? "/index.html" : url.path
        let file = root.appendingPathComponent(path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
            log.error("missing file \(path, privacy: .public)")
            return task.didFailWithError(URLError(.fileDoesNotExist))
        }
        let type = file.pathExtension == "js" ? "text/javascript"
            : UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        let text = type.hasPrefix("text/") ? "\(type); charset=utf-8" : type
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                        headerFields: ["Content-Type": text, "Content-Length": "\(data.count)"])!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ web: WKWebView, stop task: WKURLSchemeTask) {}
}
