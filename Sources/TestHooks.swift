import Foundation
import UserNotifications
import WebKit
import Network

/// ווים לבדיקות אוטומטיות. בבנייה של אפל (Release) אין להם שום השפעה.
enum TestHooks {
#if DEBUG
    /// "היום" קבוע לבדיקות (שבת/חג משנים את המסך). UITEST_NOW = yyyy-MM-dd
    static var now: Date? = date(ProcessInfo.processInfo.environment["UITEST_NOW"])

    static func date(_ s: String?) -> Date? {
        guard let s else { return nil }
        let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd HH:mm"
        return f.date(from: s + " 12:00")
    }

    static func reset() {
        guard ProcessInfo.processInfo.environment["UITEST_RESET"] == "1", let id = Bundle.main.bundleIdentifier else { return }
        UserDefaults.standard.removePersistentDomain(forName: id)
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
    }

    /// איפוס אחסון הדפים (localStorage) – פעם אחת בכל הפעלה.
    static var webReset = ProcessInfo.processInfo.environment["UITEST_RESET"] == "1"

    /// שרת אישורי הגעה מדומה (UITEST_MOCK): שום בקשה לא מגיעה לשרת האמיתי.
    static var mockScript: String? {
        guard ProcessInfo.processInfo.environment["UITEST_MOCK"] == "1" else { return nil }
        return """
        (function () {
          var real = window.fetch, KEY = 'uitest-rsvp';
          function db() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
          function res(o, s) { return Promise.resolve(new Response(JSON.stringify(o), { status: s || 200, headers: { 'Content-Type': 'application/json' } })); }
          window.fetch = function (u, o) {
            var url = String(u && u.url || u);
            if (!/^https:\\/\\/(rsvp\\.hakelim\\.com|eruim-rsvp\\.)/.test(url)) return real.apply(this, arguments);
            var p = new URL(url).pathname.split('/'), all = db(), id = p[2], op = p[3], body = {};
            try { body = JSON.parse(o && o.body) || {}; } catch (e) {}
            function save() { localStorage.setItem(KEY, JSON.stringify(all)); }
            if (!id) {
              id = 'test' + (Object.keys(all).length + 1);
              all[id] = { d: body.d || {}, g: [], v: 1 }; save();
              return res({ id: id, tok: 'tok123' });
            }
            var ev = all[id];
            if (!ev) return res({ error: 'האירוע לא נמצא' }, 404);
            if (op === 'admin') return res({ d: ev.d, v: 2, answers: { a1: { n: 'אורח לדוגמה', c: 3, ok: 1, note: '', ts: Date.now() } } });
            if (op === 'list') {
              (body.ops || []).forEach(function (x) { if (x.op === 'add') ev.g.push(x.g); });
              if (body.ops) { ev.v++; save(); }
              return res({ v: ev.v, g: ev.g, sides: ['', ''] });
            }
            if (op === 'update') { ev.d = body.d || ev.d; save(); }
            if (op === 'delete') { delete all[id]; save(); }
            return res({ ok: 1, kept: 1 });
          };
        })();
        """
    }
#else
    static func reset() {}
#endif

    /// טוען את הדף. בבדיקות: בלי רשת (UITEST_OFFLINE), או בלי שום מדידה וסטטיסטיקה.
    static func load(_ web: WKWebView, _ request: URLRequest) {
#if DEBUG
        let env = ProcessInfo.processInfo.environment
        if env["UITEST_OFFLINE"] == "1" {
            web.configuration.websiteDataStore.proxyConfigurations =
                [ProxyConfiguration(httpCONNECTProxy: .hostPort(host: "127.0.0.1", port: 1))]
        }
        if webReset {
            webReset = false
            web.configuration.websiteDataStore.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(),
                                                          modifiedSince: .distantPast) { load(web, request) }
            return
        }
        if env["UITEST_RESET"] != nil {
            let blocked = ["googletagmanager", "google-analytics", "doubleclick", "workers\\\\.dev", "script\\\\.google", "track\\\\.js", "vercel", "rsvp\\\\.hakelim"]
            let rules = "[" + blocked.map { "{\"trigger\":{\"url-filter\":\"\($0)\"},\"action\":{\"type\":\"block\"}}" }.joined(separator: ",") + "]"
            WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "uitest", encodedContentRuleList: rules) { list, _ in
                guard let list else { return } // בלי החסימה לא טוענים, כדי לא לשלוח כלום
                web.configuration.userContentController.add(list)
                web.load(request)
            }
            return
        }
#endif
        web.load(request)
    }
}

/// הרגע הנוכחי (בבדיקות אפשר לקבע תאריך).
func appNow() -> Date {
#if DEBUG
    if let d = TestHooks.now { return d }
#endif
    return Date()
}
