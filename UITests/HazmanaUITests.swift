import XCTest

final class HazmanaUITests: XCTestCase {
    private var app = XCUIApplication()
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() { continueAfterFailure = false }
    override func tearDown() { shot("end-" + name) }

    /// בלי רשת (הדפים מהאפליקציה); mock: שרת אישורי הגעה מדומה. שום בקשה לא מגיעה לשרת האמיתי.
    private func launch(reset: Bool = true, guide: Bool = false, offline: Bool = true, mock: Bool = false) {
        app.launchEnvironment = ["UITEST_RESET": reset ? "1" : "0"]
        if offline { app.launchEnvironment["UITEST_OFFLINE"] = "1" }
        if mock { app.launchEnvironment["UITEST_MOCK"] = "1" }
        app.launchArguments = guide ? [] : ["-seenGuide", "YES"]
        app.launch()
    }

    private func relaunch(guide: Bool = false, mock: Bool = false) {
        sleep(2) // לתת ל-UserDefaults ול-localStorage להישמר
        app.terminate()
        launch(reset: false, guide: guide, mock: mock)
    }

    private func shot(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name
        a.lifetime = .keepAlways
        add(a)
    }

    private func audit(_ name: String) {
        shot(name)
        do {
            try app.performAccessibilityAudit { issue in
                print("AUDIT \(name): \(issue.compactDescription) | \(issue.element?.label ?? "-")")
                return true // מדווחים, לא מפילים
            }
        } catch { print("AUDIT \(name): failed to run \(error)") }
    }

    private func text(_ part: String) -> XCUIElement {
        app.staticTexts.containing(NSPredicate(format: "label CONTAINS %@", part)).firstMatch
    }

    private func has(_ part: String, _ wait: TimeInterval = 25) -> Bool { text(part).waitForExistence(timeout: wait) }

    private func button(_ part: String) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label CONTAINS %@", part)).firstMatch
    }

    private func link(_ part: String) -> XCUIElement {
        app.webViews.links.matching(NSPredicate(format: "label CONTAINS %@", part)).firstMatch
    }

    private func field(_ part: String) -> XCUIElement {
        app.webViews.textFields.matching(NSPredicate(format: "label CONTAINS %@", part)).firstMatch
    }

    /// גולל עד שהאלמנט באמצע המסך ואפשר ללחוץ עליו (מעל הסרגל התחתון ומעל המקלדת).
    private func reveal(_ e: XCUIElement, _ name: String) {
        XCTAssertTrue(e.waitForExistence(timeout: 25), "missing \(name)")
        let screen = app.windows.firstMatch.frame.height
        for _ in 0..<25 {
            var bottom = screen - 120
            if app.keyboards.firstMatch.exists { bottom = app.keyboards.firstMatch.frame.minY - 10 }
            let f = e.frame
            if e.isHittable && f.midY > 90 && f.midY < bottom { return }
            let up = f.midY >= bottom // האלמנט למטה: גוללים למעלה
            app.coordinate(withNormalizedOffset: CGVector(dx: 0.04, dy: up ? 0.45 : 0.3))
                .press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.04, dy: up ? 0.2 : 0.55)))
        }
        XCTAssertTrue(e.isHittable, "not hittable: \(name)")
    }

    private func tap(_ e: XCUIElement, _ name: String) {
        reveal(e, name)
        e.tap()
    }

    /// לשונית בתוך הדף: WebKit לא תמיד מחזיר נקודת לחיצה, לוחצים על מרכז הקישור.
    private func webTab(_ title: String) {
        let e = app.webViews.links[title].firstMatch
        XCTAssertTrue(e.waitForExistence(timeout: 25), "missing tab \(title)")
        sleep(1)
        e.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
    }

    private func openTool(_ title: String, _ heading: String) {
        tap(button(title), title)
        XCTAssertTrue(has(heading), "tool did not open: \(title)")
    }

    private func openHazmana() { openTool("מעצבים הזמנה", "הזמנה דיגיטלית בחינם") }
    private func openIshurim() { openTool("רואים מי בא", "אישורי הגעה לחתונה") }

    private func allow() {
        for label in ["Allow", "אישור", "לאשר"] {
            let b = springboard.buttons[label]
            if b.waitForExistence(timeout: 5) { b.tap(); return }
        }
    }

    /// בוחר יום 15 בלוח השנה הפתוח.
    private func pickDay(nextMonth: Bool, closeAt: CGFloat = 0.96) {
        let cal = app.datePickers
        let day = cal.buttons.matching(NSPredicate(format: "label MATCHES %@", "(.*\\D)?15(\\D.*)?")).firstMatch
        if nextMonth {
            let next = app.buttons.matching(NSPredicate(format: "label IN %@", ["Next Month", "החודש הבא"])).firstMatch
            XCTAssertTrue(next.waitForExistence(timeout: 10), "calendar did not open")
            next.tap()
        }
        XCTAssertTrue(day.waitForExistence(timeout: 10), "no day in calendar")
        day.tap()
        sleep(1)
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: closeAt)).tap() // סוגר את הלוח
        sleep(1)
    }

    private func fillNewEvent() {
        let host = field("שם האירוע")
        tap(host, "event name")
        host.typeText("החתונה של אורי")
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.04, dy: 0.2)).tap() // סוגר מקלדת
        let label = app.webViews.staticTexts["תאריך"].firstMatch
        reveal(label, "date label")
        label.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 1)).withOffset(CGVector(dx: 0, dy: 34)).tap()
        shot("date-open")
        pickDay(nextMonth: true)
    }

    private var daysNumber: String {
        app.staticTexts.matching(NSPredicate(format: "label MATCHES %@", "[0-9]+")).firstMatch.label
    }

    func testWelcomeShowsOnce() {
        launch(guide: true)
        XCTAssertTrue(has("ברוכים הבאים"))
        audit("0-guide")
        tap(app.buttons["יאללה"], "start")
        XCTAssertTrue(has("מתי השמחה?"))
        relaunch(guide: true)
        XCTAssertTrue(has("מתי השמחה?"))
        XCTAssertFalse(text("ברוכים הבאים").exists)
        tap(app.buttons["איך זה עובד"], "help")
        XCTAssertTrue(has("ברוכים הבאים"))
    }

    func testCountdownSurvivesRelaunch() {
        launch()
        let name = app.textFields.firstMatch
        tap(name, "name")
        name.typeText("אורי\n") // Enter סוגר את המקלדת; אחרת היא חוזרת כשהלוח נסגר
        let picker = app.datePickers.firstMatch
        tap(picker, "date")
        // בטקסט גדול במסך קטן יש בתחתית כפתור "רואים מי בא": סוגרים את הלוח בנגיעה למעלה, במקום ריק
        pickDay(nextMonth: true, closeAt: 0.07)
        allow()
        XCTAssertTrue(has("ימים לשמחה"), "no countdown")
        let days = daysNumber
        XCTAssertTrue((1...80).contains(Int(days) ?? 0), "days=\(days)")
        audit("1-countdown")
        relaunch()
        XCTAssertTrue(has("ימים לשמחה"))
        XCTAssertEqual(daysNumber, days)
        XCTAssertEqual(app.textFields.firstMatch.value as? String, "אורי")
    }

    func testToolsAndBackNativeAndWebTabs() {
        launch()
        openHazmana()
        audit("2-hazmana")
        app.navigationBars.buttons.element(boundBy: 0).tap()
        XCTAssertTrue(has("מתי השמחה?"), "native back")
        openIshurim()
        audit("3-ishurim")
        webTab("הזמנה")
        XCTAssertTrue(has("הזמנה דיגיטלית בחינם"), "web tab to invitation")
        webTab("מוזמנים")
        XCTAssertTrue(has("אישורי הגעה לחתונה"), "web tab to guests")
        webTab("בית")
        XCTAssertTrue(has("מתי השמחה?"), "web tab home")
    }

    func testInvitationFormPersistsAndShares() {
        launch()
        openHazmana()
        tap(button("לנקות ולהתחיל"), "clear demo")
        let groom = field("שם החתן")
        tap(groom, "groom")
        groom.typeText("אורי")
        XCTAssertEqual(groom.value as? String, "אורי")
        relaunch()
        openHazmana()
        XCTAssertTrue(field("שם החתן").waitForExistence(timeout: 20))
        XCTAssertEqual(field("שם החתן").value as? String, "אורי", "form not saved")
        tap(button("שליחת התמונה"), "share image")
        let sheet = app.otherElements["ActivityListView"]
        XCTAssertTrue(sheet.waitForExistence(timeout: 20), "no share sheet")
        shot("4-share")
    }

    func testOfflineCreateShowsError() {
        launch()
        openIshurim()
        // בלי שרת הדף מסתיר את הטופס ומסביר, במקום מסך ריק
        XCTAssertTrue(has("לא זמין כרגע", 40), "no offline explanation")
        audit("5-offline-error")
    }

    func testCreateEventWithMockServer() {
        launch(mock: true)
        openIshurim()
        fillNewEvent()
        tap(button("ליצור קישור לאישורי הגעה"), "create")
        XCTAssertTrue(has("אורח לדוגמה"), "dashboard did not load")
        audit("6-dashboard")
        relaunch(mock: true)
        openIshurim()
        XCTAssertTrue(has("אורח לדוגמה"), "event not saved")
    }

    func testRsvpFromInvitationOpensGuestList() {
        launch(mock: true)
        openHazmana()
        let groom = field("שם החתן")
        tap(groom, "groom")
        groom.typeText("ם")
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.04, dy: 0.2)).tap()
        tap(button("להפעיל אישורי הגעה"), "rsvp on")
        tap(link("ניהול אישורי הגעה ורשימת מוזמנים"), "manage link (target=_blank)")
        XCTAssertTrue(has("אורח לדוגמה"), "guest list did not open")
        audit("7-from-invitation")
    }

    func testGuestPreviewOfflineExplains() {
        launch()
        openHazmana()
        tap(link("איך האורחים יראו?"), "guest preview")
        XCTAssertTrue(app.alerts.staticTexts["הדף הזה צריך חיבור לאינטרנט."].waitForExistence(timeout: 20), "preview does nothing")
    }

    func testKeyboardDoesNotHideCreateButton() {
        launch(mock: true)
        openIshurim()
        let host = field("שם האירוע")
        tap(host, "event name")
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 10))
        let go = button("ליצור קישור לאישורי הגעה")
        reveal(go, "create with keyboard")
        shot("8-keyboard")
        if app.keyboards.firstMatch.exists { XCTAssertLessThanOrEqual(go.frame.midY, app.keyboards.firstMatch.frame.minY) }
        XCTAssertTrue(go.isHittable)
    }

    /// פעם אחת מול האתר החי (בלי מדידה): הדף נטען והניווט עובד גם עם רשת.
    func testLiveSiteOpens() {
        launch(offline: false, mock: true)
        openHazmana()
        audit("9-live")
        app.navigationBars.buttons.element(boundBy: 0).tap()
        XCTAssertTrue(has("מתי השמחה?"))
    }
}
