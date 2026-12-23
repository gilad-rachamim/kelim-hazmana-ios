import SwiftUI
import WebKit
import Contacts
import ContactsUI

@main
struct HazmanaApp: App {
    private let bridge = HazmanaBridge()

    var body: some Scene {
        WindowGroup {
            ZStack {
                Color(red: 0.357, green: 0.07, blue: 0.278).ignoresSafeArea()
                WebShell(start: HazmanaBridge.home, coordinator: bridge, script: HazmanaBridge.script,
                         resolve: HazmanaBridge.resolve)
            }
        }
    }
}

/// חי מ-hakelim.com כשיש רשת, ארוז (app://) כשאין. דף הבית תמיד ארוז.
final class HazmanaBridge: ShellCoordinator, CNContactPickerDelegate {
    static let home = URL(string: "app://localhost/app-home/index.html")!
    private static let inApp = ["/app-home/", "/kelim/eruim/hazmana/", "/kelim/eruim/ishurim/"]

    static func resolve(_ path: String) -> String {
        let p = String(path.drop(while: { $0 == "/" }))
        return p.hasPrefix("app-home/") ? p : "site/" + p
    }

    static var script: String {
        let shim = """
        (function () {
          if (location.protocol !== 'app:' && !/^(www\\.)?hakelim\\.com$/.test(location.hostname)) return;
          function post(a) { window.webkit.messageHandlers.app.postMessage(a); }
          window.HakelimApp = {
            share: function (n, m, b, t) { post({ op: 'share', name: n, data: b, text: t }); },
            save: function (n, m, b) { post({ op: 'share', name: n, data: b, text: '' }); },
            pickContacts: function () { post({ op: 'contacts' }); }
          };
        })();
        """
        let inapp = Bundle.main.url(forResource: "inapp", withExtension: "js", subdirectory: "Web")
            .flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? ""
        return shim + "\n" + inapp
    }

    private func isSite(_ u: URL) -> Bool { u.scheme == "https" && (u.host == "hakelim.com" || u.host == "www.hakelim.com") }

    override func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                          decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if action.targetFrame?.isMainFrame == false { return decisionHandler(.allow) }
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        if isSite(url) {
            if url.path == "/app-home" || url.path == "/app-home/" {
                decisionHandler(.cancel)
                webView.load(URLRequest(url: Self.home))
                return
            }
            if Self.inApp.contains(where: { (url.path + "/").hasPrefix($0) }) { return decisionHandler(.allow) }
        }
        super.webView(webView, decidePolicyFor: action, decisionHandler: decisionHandler)
    }

    @objc(webView:didFailProvisionalNavigation:withError:)
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        guard let url = (error as NSError).userInfo[NSURLErrorFailingURLErrorKey] as? URL, isSite(url),
              (error as NSError).code != NSURLErrorCancelled,
              let local = URL(string: "app://localhost" + url.path + (url.path.hasSuffix("/") ? "" : "/")) else { return }
        webView.load(URLRequest(url: local))
    }

    override func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
        let origin = message.frameInfo.securityOrigin
        guard origin.protocol == "app" || origin.host.hasSuffix("hakelim.com"),
              let m = message.body as? [String: Any], let op = m["op"] as? String else { return }
        switch op {
        case "share":
            guard let d = Data(base64Encoded: m["data"] as? String ?? "") else { return }
            let file = FileManager.default.temporaryDirectory.appendingPathComponent(safeName(m["name"] as? String ?? "file"))
            do { try d.write(to: file) } catch { return }
            let text = m["text"] as? String ?? ""
            share(text.isEmpty ? [file] : [file, text])
        case "contacts":
            // בורר המערכת: בלי הרשאת גישה לאנשי הקשר, רק מי שנבחרו מגיעים לדף
            let picker = CNContactPickerViewController()
            picker.delegate = self
            picker.predicateForEnablingContact = NSPredicate(format: "phoneNumbers.@count > 0")
            top?.present(picker, animated: true)
        default: break
        }
    }

    func contactPicker(_ picker: CNContactPickerViewController, didSelect contacts: [CNContact]) {
        send(contacts.compactMap { c in
            guard let tel = c.phoneNumbers.first?.value.stringValue else { return nil }
            let name = CNContactFormatter.string(from: c, style: .fullName) ?? tel
            return ["name": [name], "tel": [tel]]
        })
    }

    func contactPickerDidCancel(_ picker: CNContactPickerViewController) { send([]) }

    private func send(_ list: [[String: [String]]]) {
        guard let json = try? JSONSerialization.data(withJSONObject: list),
              let s = String(data: json, encoding: .utf8) else { return }
        web?.evaluateJavaScript("window.__picked&&window.__picked(\(s))")
    }
}
