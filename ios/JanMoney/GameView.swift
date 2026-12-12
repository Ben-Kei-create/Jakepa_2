import SwiftUI
import WebKit
import UniformTypeIdentifiers
import StoreKit

// game フォルダ（index.html など）をアプリに入れて、app://game/ で開く。
// file:// で開くと JavaScript のモジュールが読めないため、自前のスキームで渡す。
struct GameView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: "app")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()   // セーブ（localStorage）を残す
        let ads = AdBridge()                    // 広告と「広告なし」の購入の入口（下）
        config.userContentController.add(ads, name: "ads")
        config.userContentController.add(ads, name: "iap")

        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures = false
        #if DEBUG
        if #available(iOS 16.4, *) { web.isInspectable = true }  // Mac の Safari から中身を見られる
        #endif
        ads.web = web
        web.load(URLRequest(url: URL(string: "app://game/index.html")!))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.resourceURL!.appendingPathComponent("game", isDirectory: true)

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var path = url.path
        if path.isEmpty || path == "/" { path = "/index.html" }
        let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        guard file.path.hasPrefix(root.standardizedFileURL.path),
              let data = try? Data(contentsOf: file) else {
            task.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        let ext = file.pathExtension.lowercased()
        let mime: String
        switch ext {
        case "js", "mjs": mime = "text/javascript"
        case "html": mime = "text/html"
        case "woff2": mime = "font/woff2"
        default: mime = UTType(filenameExtension: ext)?.preferredMIMEType ?? "application/octet-stream"
        }
        let res = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                  headerFields: ["Content-Type": mime, "Content-Length": "\(data.count)", "Cache-Control": "no-cache"])!
        task.didReceive(res)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

// ゲームから広告を頼まれる。kind は "full"（全面広告）か "reward"（見るとごほうび）、why は出す場面。
// why が "dayoff" のごほうび広告は「1日広告なし」（見終わると24時間、全面広告が止まる）。
// 今は広告SDKが入っていないので、null（広告の仕組みなし）を返す → ゲームは全面広告を出さず、ごほうびはそのまま渡す。
// AdMob を入れたら show の中を書きかえ、見終わったら finish(id, true)、途中で閉じた・出せなかったら finish(id, false)。
//
// 「常に広告なし」は 300円の買い切り（非消耗型）。StoreKit 2 で買う・復元する。
// App Store Connect で同じ商品ID・価格（300円）の「非消耗型」を作ること。
final class AdBridge: NSObject, WKScriptMessageHandler {
    static let noAdsID = "jp.janmoney.noads"   // ← App Store Connect で作った商品IDに合わせる
    weak var web: WKWebView?
    private var updates: Task<Void, Never>?

    override init() {
        super.init()
        // ほかの端末で買った・あとで決済が通った、などを受け取る
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let t) = result {
                    if t.productID == AdBridge.noAdsID && t.revocationDate == nil { self?.paid() }
                    await t.finish()
                }
            }
        }
    }
    deinit { updates?.cancel() }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        switch message.name {
        case "ads":
            show(kind: body["kind"] as? String ?? "", why: body["why"] as? String ?? "", id: (body["id"] as? NSNumber)?.intValue ?? 0)
        case "iap":
            switch body["kind"] as? String {
            case "check":   Task { await check() }     // 起動時：値段と、買ってあるか
            case "noads":   Task { await buy() }       // 「常に広告なし」を押した
            case "restore": Task { await restore() }   // 「購入を復元」を押した
            default: break
            }
        default:
            break
        }
    }

    func show(kind: String, why: String, id: Int) {
        // TODO: kind == "full" なら GADInterstitialAd、"reward" なら GADRewardedAd を出す
        finish(id, nil)
    }

    func finish(_ id: Int, _ ok: Bool?) {
        let v = ok.map { $0 ? "true" : "false" } ?? "null"
        js("__adDone(\(id), \(v))")
    }

    // ── 購入（StoreKit 2） ──
    private func product() async -> Product? {
        try? await Product.products(for: [AdBridge.noAdsID]).first
    }

    private func owned() async -> Bool {
        for await result in Transaction.currentEntitlements {
            if case .verified(let t) = result, t.productID == AdBridge.noAdsID, t.revocationDate == nil { return true }
        }
        return false
    }

    private func check() async {
        if let p = await product() { price(p.displayPrice) }
        if await owned() { paid() }
    }

    private func buy() async {
        guard let p = await product() else { return }
        do {
            switch try await p.purchase() {
            case .success(let result):
                if case .verified(let t) = result { paid(); await t.finish() }
            default: break   // キャンセル・保留（ペアレンタルコントロールなど）
            }
        } catch {}
    }

    private func restore() async {
        try? await AppStore.sync()
        if await owned() { paid() } else { js("__iapNone()") }
    }

    private func paid() { js("__noAdsPaid()") }

    private func price(_ s: String) {
        let q = s.replacingOccurrences(of: "\\", with: "").replacingOccurrences(of: "'", with: "")
        js("__noAdsPrice('\(q)')")
    }

    private func js(_ code: String) {
        DispatchQueue.main.async { self.web?.evaluateJavaScript(code) }
    }
}
