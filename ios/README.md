# ジャン・マネー iPhone アプリの包み方（Xcode）

まずリポジトリの一番上で `python3 tools/release.py` を動かすと、アプリに入れる `release/game/` ができます（開発モードは切ってあり、three.js とフォントも入っているのでネット無しで動きます）。

1. Xcode で「New Project → iOS → App」（Interface: SwiftUI、Language: Swift）。名前は自由（例 JanMoney）。
2. できた `ContentView.swift` と `〇〇App.swift` を消し、このフォルダの `JanMoney/JanMoneyApp.swift` と `JanMoney/GameView.swift` をドラッグで入れる。
3. `release/game` フォルダを Xcode の左の一覧にドラッグ。出てくる画面で **「Create folder references」（青いフォルダ）** を選び、ターゲットにチェック。
4. ターゲットの General で Deployment は iOS 16 以上、Device Orientation は Portrait だけ。Info に `UIRequiresFullScreen = YES`、Status bar は隠す。
5. 実機をつないで ▶。

## リリースの前に
- `python3 tools/release.py` で作った `release/game/` を使う（`DEV_BUILD` は自動で `false` になる）。ゲームを直したら毎回作り直して、Xcode の `game` を入れかえる。
- 文字を足したら `python3 tools/fonts.py`（fonttools が必要）でフォントを作り直す。
- アイコン・起動画面は Assets に入れる。

## 広告（全面広告と、見るとごほうびの広告。バナーは無し）
ゲーム側はできています。出す場面：クエストの面クリア3回ごと・章のクリア・クエストから戻ったとき・20分以上の留守から戻って受け取ったあと（どれも前の広告から3分以上あける、開いて5分と遊び始め60回までは出さない、フィーバーやチケット中は出さない）。ごほうび広告は「留守の分を2倍で受け取る」「5分間2倍」「負けた戦いを続きから」。設定で全面広告を止める方法は2つ。「1日広告なし」はごほうび広告を1本見ると24時間、全面広告が止まります。「常に広告なし」は300円の買い切りで、ずっと止まります（データを消しても残る、「購入を復元」もあり）。どちらでも、ごほうび広告は自分で選んで見られます。

「常に広告なし」を売るには（Fumiakiさんの作業）：
1. App Store Connect のアプリで、App内課金の「非消耗型」を作る。商品IDは `jp.janmoney.noads`（変えるなら `GameView.swift` の `AdBridge.noAdsID` も同じに）、価格は300円。
2. 有料アプリ契約（銀行口座・税の情報）を App Store Connect で済ませる。
3. Xcode のターゲットの Signing & Capabilities で「In-App Purchase」を足す。
4. 試すときは Sandbox のテスト用アカウントか、Xcode の StoreKit Configuration ファイル（同じ商品IDで作る）で。

本物の広告を出すには（Fumiakiさんの作業）：
1. AdMob でアカウントとアプリを作り、全面広告とリワード広告の広告ユニットを作る。
2. Xcode の File → Add Package Dependencies で `https://github.com/googleads/swift-package-manager-google-mobile-ads` を入れる。
3. Info に `GADApplicationIdentifier`（AdMobのアプリID）、`SKAdNetworkItems`、`NSUserTrackingUsageDescription`（追跡の許可の説明）を足す。
4. `GameView.swift` の `AdBridge.show` を、AdMob の全面広告・リワード広告を出して `finish(id, true/false)` を返す形に書きかえる。最初はテスト用の広告ユニットIDで試す。
5. 同意（UMP）と追跡の許可（ATT）の画面を、起動時に出す。
