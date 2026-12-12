import SwiftUI
import WebKit
import UniformTypeIdentifiers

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
// 今は広告SDKが入っていないので、null（広告の仕組みなし）を返す → ゲームは全面広告を出さず、ごほうびはそのまま渡す。
// AdMob を入れたら show の中を書きかえ、見終わったら finish(id, true)、途中で閉じた・出せなかったら finish(id, false)。
final class AdBridge: NSObject, WKScriptMessageHandler {
    weak var web: WKWebView?

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        switch message.name {
        case "ads":
            show(kind: body["kind"] as? String ?? "", why: body["why"] as? String ?? "", id: (body["id"] as? NSNumber)?.intValue ?? 0)
        case "iap":
            // 「広告なし」を有料にするとき（game.js の NOADS_IAP = true）：StoreKit で買えたら
            // web?.evaluateJavaScript("__noAdsPaid()") を呼ぶ
            break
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
        DispatchQueue.main.async { self.web?.evaluateJavaScript("__adDone(\(id), \(v))") }
    }
}
