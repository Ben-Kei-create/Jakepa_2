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
        // セーブはアプリ自身のファイルにも写す（下の SaveStore）。WebView の localStorage だけだと、
        // アップデートや端末の空き容量しだいで消えることがあるため。起動時はファイルの分をゲームに渡す
        config.userContentController.add(SaveStore.shared, name: "save")
        config.userContentController.add(HapticBridge.shared, name: "haptic")   // 振動（Haptics.swift）
        config.userContentController.addUserScript(SaveStore.shared.bootScript())

        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "LaunchBg") ?? .black   // 起動画面と同じ色で、黒く光らないように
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

// ── セーブの控え ──
// ゲームが save() するたびに同じ中身を受け取り、Application Support/JanMoney/save.json に書く（前の分は save.bak）。
// 起動時は globalThis.__nativeSave に入れて渡し、ゲームは localStorage と比べて新しい方を使う。
// アプリをアップデートしてもこのフォルダは残る（消えるのはアプリを削除したときだけ）。
// iCloud にも控えたいときは useICloud を true にし、Xcode で iCloud（Key-value storage）を足す。
final class SaveStore: NSObject, WKScriptMessageHandler {
    static let shared = SaveStore()
    static let useICloud = false
    private let dir: URL = {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let d = base.appendingPathComponent("JanMoney", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }()
    private var file: URL { dir.appendingPathComponent("save.json") }
    private var bak: URL { dir.appendingPathComponent("save.bak") }
    private var pending: String?
    private var work: DispatchWorkItem?
    private let q = DispatchQueue(label: "janmoney.save")

    override init() {
        super.init()
        // 閉じる・裏に回るときは待たずに書く
        NotificationCenter.default.addObserver(forName: UIApplication.willResignActiveNotification, object: nil, queue: nil) { [weak self] _ in self?.flush() }
        NotificationCenter.default.addObserver(forName: UIApplication.willTerminateNotification, object: nil, queue: nil) { [weak self] _ in self?.flush() }
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let s = message.body as? String, s.count < 4_000_000, s.hasPrefix("{") else { return }
        q.async {
            self.pending = s
            self.work?.cancel()
            let w = DispatchWorkItem { [weak self] in self?.write() }
            self.work = w
            self.q.asyncAfter(deadline: .now() + 0.5, execute: w)   // 続けて来ても0.5秒に1回だけ書く
        }
    }

    func flush() { q.sync { self.work?.cancel(); self.write() } }

    private func write() {
        guard let s = pending, let data = s.data(using: .utf8) else { return }
        pending = nil
        let fm = FileManager.default
        if fm.fileExists(atPath: file.path) { try? fm.removeItem(at: bak); try? fm.copyItem(at: file, to: bak) }
        try? data.write(to: file, options: .atomic)
        if SaveStore.useICloud && data.count < 900_000 { NSUbiquitousKeyValueStore.default.set(s, forKey: "save") }
    }

    private func read() -> String? {
        var best: String? = nil, bestLast = -1.0
        var list: [String] = []
        for u in [file, bak] { if let d = try? Data(contentsOf: u), let s = String(data: d, encoding: .utf8) { list.append(s) } }
        if SaveStore.useICloud, let s = NSUbiquitousKeyValueStore.default.string(forKey: "save") { list.append(s) }
        for s in list {   // こわれていない中で、いちばん新しいもの
            guard let d = s.data(using: .utf8), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { continue }
            let last = (o["last"] as? NSNumber)?.doubleValue ?? 0
            if last > bestLast { best = s; bestLast = last }
        }
        return best
    }

    func bootScript() -> WKUserScript {
        var src = "globalThis.__nativeSaveOk = true;"
        if let s = read(), let lit = try? JSONSerialization.data(withJSONObject: [s]), let arr = String(data: lit, encoding: .utf8) {
            src += "globalThis.__nativeSave = (\(arr))[0];"
        }
        return WKUserScript(source: src, injectionTime: .atDocumentStart, forMainFrameOnly: true)
    }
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
// お金で買えるもの（StoreKit 2、どれも「非消耗型」＝1回買えばずっと。データを消しても「購入を復元」で戻る）
//   noads … 「常に広告なし」300円
//   x2    … 「ずっと2倍」360円（稼ぎがいつでも2倍）
//   pack  … 「最初のパック」120円（買ってから24時間2倍＋招き猫。1回だけ）
// App Store Connect で同じ商品IDの「非消耗型」を3つ作ること。値段はそちらで決めたものがゲームに出る。
final class AdBridge: NSObject, WKScriptMessageHandler {
    // ← App Store Connect で作った商品IDに合わせる
    static let ids: [String: String] = ["noads": "jp.janmoney.noads", "x2": "jp.janmoney.x2", "pack": "jp.janmoney.starter"]
    weak var web: WKWebView?
    private var updates: Task<Void, Never>?

    override init() {
        super.init()
        // ほかの端末で買った・あとで決済が通った、などを受け取る
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let t) = result {
                    if t.revocationDate == nil { self?.paid(t) }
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
            let kind = body["kind"] as? String ?? ""
            switch kind {
            case "check":   Task { await check() }       // 起動時：値段と、買ってあるもの
            case "restore": Task { await restore() }     // 「購入を復元」を押した
            default:
                if let id = AdBridge.ids[kind] { Task { await buy(id) } }   // noads / x2 / pack を押した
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
    private func kind(of id: String) -> String? { AdBridge.ids.first { $0.value == id }?.key }

    private func owned() async -> [Transaction] {
        var list: [Transaction] = []
        for await result in Transaction.currentEntitlements {
            if case .verified(let t) = result, t.revocationDate == nil, kind(of: t.productID) != nil { list.append(t) }
        }
        return list
    }

    private func check() async {
        if let ps = try? await Product.products(for: Array(AdBridge.ids.values)) {
            for p in ps { if let k = kind(of: p.id) { price(k, p.displayPrice) } }
        }
        for t in await owned() { paid(t) }
    }

    private func buy(_ id: String) async {
        guard let p = try? await Product.products(for: [id]).first else { return }
        do {
            switch try await p.purchase() {
            case .success(let result):
                if case .verified(let t) = result { paid(t); await t.finish() }
            default: break   // キャンセル・保留（ペアレンタルコントロールなど）
            }
        } catch {}
    }

    private func restore() async {
        try? await AppStore.sync()
        let list = await owned()
        if list.isEmpty { js("__iapNone()") } else { for t in list { paid(t) } }
    }

    // ゲームに知らせる。at は買った時刻（ミリ秒）。パックの24時間はここから数える
    private func paid(_ t: Transaction) {
        guard let k = kind(of: t.productID) else { return }
        let at = Int(t.purchaseDate.timeIntervalSince1970 * 1000)
        js("__iapPaid('\(k)', \(at))")
    }

    private func price(_ k: String, _ s: String) {
        let q = s.replacingOccurrences(of: "\\", with: "").replacingOccurrences(of: "'", with: "")
        js("__iapPrice('\(k)', '\(q)')")
    }

    private func js(_ code: String) {
        DispatchQueue.main.async { self.web?.evaluateJavaScript(code) }
    }
}
