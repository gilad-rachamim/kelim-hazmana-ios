import SwiftUI
import UserNotifications

private let plum = Color(red: 0.357, green: 0.07, blue: 0.278)
private let cream = Color(red: 0.984, green: 0.945, blue: 0.969)

struct ToolPage: Identifiable, Hashable {
    let id: String
    var url: URL { URL(string: "https://hakelim.com/kelim/eruim/\(id)/")! }
}

/// מסך הבית: ספירה לאחור לשמחה, ושני שלבים – מעצבים, ואז עוקבים מי בא.
struct HomeView: View {
    @AppStorage("eventName") private var name = ""
    @AppStorage("eventTime") private var time = 0.0
    @State private var path: [ToolPage] = []
    @AppStorage("seenGuide") private var seenGuide = false

    private var date: Binding<Date> {
        Binding(get: { time == 0 ? Date() : Date(timeIntervalSince1970: time) },
                set: { time = $0.timeIntervalSince1970; remind($0) })
    }
    private var daysLeft: Int? {
        guard time > 0 else { return nil }
        let cal = Calendar.current
        return cal.dateComponents([.day], from: cal.startOfDay(for: Date()),
                                  to: cal.startOfDay(for: Date(timeIntervalSince1970: time))).day
    }

    var body: some View {
        NavigationStack(path: $path) {
        ScrollView {
            VStack(spacing: 16) {
                VStack(spacing: 6) {
                    if let n = daysLeft, n >= 0 {
                        Text(n == 0 ? "היום!" : "\(n)").font(.system(size: 76, weight: .heavy, design: .serif))
                        Text(n == 0 ? "מזל טוב" : "ימים לשמחה").font(.title3)
                    } else {
                        Text("💌").font(.system(size: 60))
                        Text("מתי השמחה?").font(.title2.bold())
                    }
                    TextField("", text: $name, prompt: Text("של מי השמחה?").foregroundColor(.white.opacity(0.75))).multilineTextAlignment(.center).font(.headline)
                    DatePicker("תאריך", selection: date, displayedComponents: .date).labelsHidden()
                        .colorScheme(.dark)
                }
                .foregroundStyle(.white).frame(maxWidth: .infinity).padding(24)
                .background(plum, in: RoundedRectangle(cornerRadius: 28))

                step("1", "מעצבים הזמנה", "8 עיצובים, שמירה ושיתוף", "hazmana")
                step("2", "רואים מי בא", "קישור לאורחים ורשימת מוזמנים", "ishurim")
                Text("בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות. מיזם חסד, בלי כוונת רווח.")
                    .font(.footnote).multilineTextAlignment(.center).foregroundStyle(plum)
            }
            .padding(18)
        }
        .background(cream.ignoresSafeArea())
        .preferredColorScheme(.light)
        .navigationDestination(for: ToolPage.self) { p in ToolScreen(page: p) { path = [] } }
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { seenGuide = false } label: { Image(systemName: "questionmark.circle") }
                    .accessibilityLabel("איך זה עובד")
            }
        }
        }
        .tint(plum)
        .overlay { if !seenGuide { welcome.tint(plum) } }
    }

    /// הדרכה בפתיחה הראשונה: פתק אחד מעל מסך הבית.
    private var welcome: some View {
        ZStack {
            Color.black.opacity(0.55).ignoresSafeArea()
            VStack(spacing: 14) {
                Text("ברוכים הבאים 🎉").font(.title.bold())
                Text("בוחרים תאריך ורואים כמה ימים נשארו. אחר כך מעצבים הזמנה ועוקבים מי מגיע.")
                Text("כשתבחרו תאריך, האייפון ישאל אם להרשות תזכורת שבוע לפני השמחה.")
                    .font(.subheadline).foregroundStyle(.secondary)
                Button { seenGuide = true } label: { Text("יאללה").bold().frame(maxWidth: .infinity, minHeight: 44) }
                    .buttonStyle(.borderedProminent)
                Button("דלג") { seenGuide = true }
            }
            .multilineTextAlignment(.center).padding(24)
            .background(cream, in: RoundedRectangle(cornerRadius: 24)).padding(30)
        }
    }

    private func step(_ number: String, _ title: String, _ detail: String, _ id: String) -> some View {
        Button { path.append(ToolPage(id: id)) } label: {
            HStack(spacing: 14) {
                Text(number).font(.title2.bold()).foregroundStyle(.white)
                    .frame(width: 46, height: 46).background(plum, in: Circle())
                VStack(alignment: .leading) {
                    Text(title).font(.title3.bold())
                    Text(detail).font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer()
                Image(systemName: "chevron.forward")
            }
            .foregroundStyle(plum).padding(18)
            .background(.white, in: RoundedRectangle(cornerRadius: 22))
        }
    }

    /// תזכורת שבוע לפני השמחה: לשלוח שוב למי שעוד לא ענה.
    private func remind(_ day: Date) {
        let center = UNUserNotificationCenter.current()
        center.requestAuthorization(options: [.alert, .sound]) { ok, _ in
            center.removeAllPendingNotificationRequests()
            guard ok, let before = Calendar.current.date(byAdding: .day, value: -7, to: day), before > Date() else { return }
            let c = UNMutableNotificationContent()
            c.title = "שבוע לשמחה"
            c.body = "זה הזמן לשלוח שוב למי שעוד לא אישר הגעה."
            c.sound = .default
            var at = Calendar.current.dateComponents([.year, .month, .day], from: before)
            at.hour = 18
            center.add(UNNotificationRequest(identifier: "week", content: c,
                trigger: UNCalendarNotificationTrigger(dateMatching: at, repeats: false)))
        }
    }
}

struct ToolScreen: View {
    let page: ToolPage
    let close: () -> Void
    @State private var bridge = HazmanaBridge()

    var body: some View {
        WebShell(start: page.url, coordinator: bridge, script: HazmanaBridge.script, resolve: HazmanaBridge.resolve)
            .navigationTitle(page.id == "hazmana" ? "ההזמנה" : "המוזמנים")
            .navigationBarTitleDisplayMode(.inline)
            .onAppear { bridge.goHome = close }
    }
}
