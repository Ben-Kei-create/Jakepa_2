import SwiftUI
import AppTrackingTransparency

@main
struct JanMoneyApp: App {
    // 追跡の許可（ATT）の画面を出すか。AdMob を入れて、Info に NSUserTrackingUsageDescription を足したら true にする。
    // 今は広告が無いので false のまま（許可を聞く理由が無いのに聞くと、審査で断られることがある）。
    static let askTracking = false
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
                .background(Color("LaunchBg"))
                .onChange(of: phase) { p in if p == .active { JanMoneyApp.askTrackingOnce() } }
        }
    }

    // アプリが前に出てから少し待って1回だけ聞く（起動直後すぐだと画面が出ないことがある）
    static func askTrackingOnce() {
        guard askTracking, ATTrackingManager.trackingAuthorizationStatus == .notDetermined else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
            ATTrackingManager.requestTrackingAuthorization { _ in }
        }
    }
}
