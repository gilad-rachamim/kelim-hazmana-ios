import SwiftUI
import WebKit
import Contacts
import ContactsUI

@main
struct HazmanaApp: App {
    init() { TestHooks.reset() }

    var body: some Scene {
        WindowGroup {
            HomeView().environment(\.layoutDirection, .rightToLeft).environment(\.locale, Locale(identifier: "he_IL"))
        }
    }
}

/// חי מ-hakelim.com כשיש רשת, ארוז (app://) כשאין. דף הבית תמיד ארוז.
final class HazmanaBridge: ShellCoordinator, CNContactPickerDelegate {
    var goHome: () -> Void = {}
    private static let inApp = ["/kelim/eruim/hazmana/", "/kelim/eruim/ishurim/"]

    static func resolve(_ path: String) -> String {
        "site/" + String(path.drop(while: { $0 == "/" }))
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
        // קישור מתוך העותק הארוז (app://) לדף שלא ארוז: בלי זה נפתח מסך ריק
        if url.scheme == "app", var parts = URLComponents(url: url, resolvingAgainstBaseURL: false) {
            let path = url.path + "/"
            if path == "/app-home/" { decisionHandler(.cancel); goHome(); return }
            if Self.inApp.contains(where: { path.hasPrefix($0) }) { return decisionHandler(.allow) }
            parts.scheme = "https"
            parts.host = "hakelim.com"
            if let web = parts.url { UIApplication.shared.open(web) }
            return decisionHandler(.cancel)
        }
        if isSite(url) {
            if url.path == "/app-home" || url.path == "/app-home/" {
                decisionHandler(.cancel)
                goHome()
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
              var parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return }
        // שומרים על ?e=…&t=… ועל #d=… גם בעותק שבאפליקציה
        parts.scheme = "app"
        parts.host = "localhost"
        if !parts.path.hasSuffix("/") { parts.path += "/" }
        let file = Bundle.main.resourceURL?.appendingPathComponent("Web/" + Self.resolve(parts.path) + "index.html")
        guard let local = parts.url, let file, FileManager.default.fileExists(atPath: file.path) else {
            let a = UIAlertController(title: nil, message: "הדף הזה צריך חיבור לאינטרנט.", preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "אישור", style: .default))
            top?.present(a, animated: true)
            return
        }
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
