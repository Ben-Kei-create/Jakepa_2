import UIKit
import CoreHaptics
import WebKit

// ── 振動（触覚） ──
// ゲームの buzz('種類') が webkit.messageHandlers.haptic に {k: 種類, v: 強さ0〜1} を送ってくる。
// 軽いものは UIKit のフィードバック、大きい出来事は Core Haptics の「型」で鳴らす。
// WKWebView の中では navigator.vibrate が効かないので、この橋が要る。設定で振動をオフにするとゲーム側で送らない。
final class HapticBridge: NSObject, WKScriptMessageHandler {
    static let shared = HapticBridge()

    private var engine: CHHapticEngine?
    private let selection = UISelectionFeedbackGenerator()
    private let notice = UINotificationFeedbackGenerator()
    private var impacts: [UIImpactFeedbackGenerator.FeedbackStyle: UIImpactFeedbackGenerator] = [:]

    // 型の1つぶ：t = 一瞬の「コッ」、c = 少し続く「ブーン」
    private enum E { case t(Double, Float, Float); case c(Double, Double, Float, Float) }

    private override init() {
        super.init()
        if CHHapticEngine.capabilitiesForHardware().supportsHaptics {
            engine = try? CHHapticEngine()
            engine?.playsHapticsOnly = true
            engine?.isAutoShutdownEnabled = true            // 使わないときは止めて電池を守る
            engine?.resetHandler = { [weak self] in try? self?.engine?.start() }
        }
        selection.prepare(); notice.prepare()
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let k = body["k"] as? String else { return }
        let v = Float((body["v"] as? NSNumber)?.doubleValue ?? 1)
        play(k, max(0.1, min(1, v)))
    }

    private func impact(_ s: UIImpactFeedbackGenerator.FeedbackStyle, _ i: Float) {
        let g = impacts[s] ?? UIImpactFeedbackGenerator(style: s)
        impacts[s] = g
        g.impactOccurred(intensity: CGFloat(i))
        g.prepare()
    }

    func play(_ k: String, _ v: Float) {
        switch k {
        // 指先の手ごたえ
        case "sel", "grab": selection.selectionChanged(); selection.prepare()
        case "tap":   impact(.light, 0.6)
        case "coin":  impact(.light, 0.4)
        case "soft":  impact(.soft, 0.8)
        case "poke":  impact(.soft, 1)
        case "tick":  impact(.rigid, 0.45)
        case "kiai":  impact(.rigid, v)                     // 連打するほど強くなる
        case "thud":  impact(.heavy, 0.9)
        case "hit":   impact(.rigid, 1)
        // 掛け声：最初は・グー → ジャン → ケン → ポン と、だんだん強く
        case "c0":    impact(.soft, 0.35)
        case "cJ":    impact(.rigid, 0.5)
        case "cK":    impact(.rigid, 0.72)
        case "cP":    impact(.heavy, v)
        case "cA":    pattern([.t(0, 0.5, 0.6), .t(0.09, 0.5, 0.6)])
        // 当たり・はずれ・あいこ
        case "win":   pattern([.t(0, 0.65, 0.5), .t(0.08, 1, 0.7)])
        case "lose":  pattern([.t(0, 0.5, 0.1), .t(0.13, 0.3, 0.1)])
        case "aiko":  pattern([.t(0, 0.45, 0.8), .t(0.07, 0.45, 0.8), .t(0.14, 0.45, 0.8)])
        case "crit":  pattern([.t(0, 1, 0.9), .c(0.02, 0.25, 0.6, 0.3), .t(0.3, 1, 1)])
        case "big":   pattern([.t(0, 1, 0.6), .t(0.1, 0.8, 0.6), .t(0.2, 1, 0.8), .c(0.2, 0.3, 0.5, 0.2)])
        case "jackpot":                                      // だだだだっと速くなって、最後にドン
            var e: [E] = []; var t = 0.0; var gap = 0.11
            for i in 0..<9 { e.append(.t(t, 0.35 + Float(i) * 0.07, 0.6)); t += gap; gap = max(0.04, gap * 0.82) }
            e.append(.c(t, 0.35, 0.7, 0.3)); e.append(.t(t + 0.05, 1, 1)); e.append(.t(t + 0.4, 0.9, 0.8))
            pattern(e)
        // 積もったお金が集まって、化ける
        case "merge": pattern([.t(0, 0.3, 0.5), .t(0.12, 0.45, 0.5), .t(0.21, 0.6, 0.5), .t(0.28, 0.75, 0.6), .t(0.33, 0.9, 0.7)])
        case "transform": pattern([.c(0, 0.2, 0.3, 0.1), .c(0.2, 0.2, 0.55, 0.2), .c(0.4, 0.12, 0.8, 0.3), .t(0.52, 1, 1), .t(0.66, 0.7, 0.6)])
        // 宝箱
        case "rup":   pattern([.t(0, 0.6, 0.9), .t(0.06, 0.9, 1)])
        case "chest": pattern([.t(0, 0.8 * v, 0.5), .c(0.05, 0.3, 0.5 * v, 0.2), .t(0.35, v, 0.9)])
        // チャンス・フィーバー（胸のどきどき）
        case "heart": pattern([.t(0, 0.7, 0.2), .t(0.14, 0.45, 0.2)])
        case "geki":  pattern([.t(0, 1, 0.3), .t(0.14, 0.7, 0.3), .t(0.5, 1, 0.3), .t(0.64, 0.7, 0.3)])
        case "fever": pattern([.t(0, 0.9, 0.3), .t(0.1, 0.6, 0.3), .t(0.35, 0.9, 0.3), .t(0.45, 0.6, 0.3), .t(0.7, 1, 0.5), .t(0.8, 0.8, 0.5)])
        // 買った・開いた・ごほうび
        case "buy", "ok": notice.notificationOccurred(.success); notice.prepare()
        case "warn":  notice.notificationOccurred(.warning); notice.prepare()
        case "fail":  notice.notificationOccurred(.error); notice.prepare()
        case "unlock": pattern([.t(0, 0.6, 0.8), .t(0.1, 0.8, 0.8), .c(0.2, 0.25, 0.7, 0.5), .t(0.45, 1, 1)])
        case "fanfare": pattern([.t(0, 0.7, 0.7), .t(0.12, 0.7, 0.7), .t(0.24, 0.7, 0.7), .t(0.42, 1, 0.9), .c(0.42, 0.4, 0.6, 0.4)])
        case "rebirth": pattern([.c(0, 0.3, 0.25, 0.1), .c(0.3, 0.3, 0.5, 0.2), .c(0.6, 0.3, 0.8, 0.3), .t(0.9, 1, 1), .c(0.92, 0.5, 0.4, 0.2), .t(1.4, 0.8, 0.9)])
        case "boot":  pattern([.t(0, 0.8, 0.4), .c(0.05, 0.4, 0.6, 0.2), .t(0.45, 1, 0.8)])
        // クエスト
        case "hurt":  pattern([.t(0, 1, 0.2), .t(0.1, 0.4, 0.1)])
        case "ko":    pattern([.t(0, 1, 1), .c(0.02, 0.5, 0.8, 0.3), .t(0.6, 1, 0.7)])
        case "clear": pattern([.t(0, 0.8, 0.8), .t(0.15, 0.8, 0.8), .t(0.3, 1, 1), .c(0.3, 0.5, 0.5, 0.5)])
        default:      impact(.light, 0.6)
        }
    }

    private func pattern(_ list: [E]) {
        guard let engine else { fallback(list); return }
        let events: [CHHapticEvent] = list.map {
            switch $0 {
            case let .t(at, i, s):
                return CHHapticEvent(eventType: .hapticTransient, parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: i),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: s)], relativeTime: at)
            case let .c(at, d, i, s):
                return CHHapticEvent(eventType: .hapticContinuous, parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: i),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: s)], relativeTime: at, duration: d)
            }
        }
        do {
            try engine.start()
            let player = try engine.makePlayer(with: CHHapticPattern(events: events, parameters: []))
            try player.start(atTime: CHHapticTimeImmediate)
        } catch { fallback(list) }
    }

    // Core Haptics が使えない機種では、一瞬の「コッ」だけを順に打つ
    private func fallback(_ list: [E]) {
        for e in list {
            if case let .t(at, i, _) = e {
                DispatchQueue.main.asyncAfter(deadline: .now() + at) { [weak self] in self?.impact(i > 0.8 ? .heavy : .medium, i) }
            }
        }
    }
}
