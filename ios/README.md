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
- アイコン・起動画面：Xcode が作った `Assets.xcassets` を消し、このフォルダの `JanMoney/Assets.xcassets` を入れる（1024pxのアイコン1枚から全部の大きさが作られる。起動画面の色 LaunchBg はゲームの最初の画面と同じ紫）。アイコンを描き直すときは `python3 tools/make_icon.py 出力.png`。
- `JanMoney/PrivacyInfo.xcprivacy` もドラッグで入れてターゲットにチェック（Apple が求めるプライバシーの記録。今は「追跡なし・収集なし」）。
- Info に `ios/Info-additions.plist` の上の4つ（起動画面の色、全画面、ステータスバーを隠す、暗号の申告）を足す。下の3つは広告を入れるとき。
- App Store に入れる文・年齢区分・「Appのプライバシー」の答え・スクリーンショットの撮り方・出す順番は `docs/app-store.md`、プライバシーポリシーの下書きは `docs/privacy-policy.md`（連絡先を書き足して、どこかに置いてURLを作る）。

## 振動（触覚）
`JanMoney/Haptics.swift` もドラッグで入れる（ターゲットにチェック）。WKWebView の中ではブラウザの振動が効かないので、ゲームの合図をこのファイルが受けて iPhone の本物の触覚で鳴らします。掛け声（最初は・グー → ジャン → ケン → ポン）は声と同じテンポでだんだん強く、当たり・大当たり・超大当たり・お金が化けたとき・宝箱・フィーバー・クエストの攻撃や撃破などは、それぞれ別の手ざわりです。最初は音オフ・振動オン（設定で変えられる）。振動は実機でだけ感じられます（Simulator では鳴りません）。

## セーブ（アップデートしても消えないように）
ゲームは保存のたびに、WebView の localStorage と、アプリ自身のファイル（Application Support/JanMoney/save.json、1つ前は save.bak）の両方に書きます。起動時はこわれていない一番新しいものを使うので、アップデートで localStorage が消えてもファイルから戻ります。アプリのファイルはアップデートでは消えず、iPhoneのバックアップ（iCloud／パソコン）にも入ります。消えるのはアプリを削除したときだけです。保存の形には版番号（SAVE_VER）があり、新しい版は古いセーブをそのまま読みます。
アプリを削除して入れ直したときや機種変更でも残したいときは（あなたの作業・任意）：`GameView.swift` の `SaveStore.useICloud` を true にし、Xcode の Signing & Capabilities で iCloud を足して「Key-value storage」にチェックを入れる。
大事な確認：アップデートのときは、アプリの Bundle ID を変えないこと（変えると別のアプリ扱いになり、セーブも課金も引き継がれません）。

## 広告（全面広告と、見るとごほうびの広告。バナーは無し）
ゲーム側はできています。出す場面：クエストの面クリア3回ごと・章のクリア・クエストから戻ったとき・20分以上の留守から戻って受け取ったあと（どれも前の広告から3分以上あける、開いて5分と遊び始め60回までは出さない、フィーバーやチケット中は出さない）。ごほうび広告は「留守の分を2倍で受け取る」「5分間2倍」「負けた戦いを続きから」。設定で全面広告を止める方法は2つ。「1日広告なし」はごほうび広告を1本見ると24時間、全面広告が止まります。「常に広告なし」は300円の買い切りで、ずっと止まります（データを消しても残る、「購入を復元」もあり）。ほかに「ずっと2倍」（360円の買い切り、稼ぎがいつも2倍）と「最初のパック」（120円・1回だけ、買ってから24時間2倍＋招き猫の置物）を設定の「課金」の欄で売ります（ショップには出しません）。値段は仮です。どちらでも、ごほうび広告は自分で選んで見られます。

お金で買えるもの3つを売るには（あなたの作業）：
1. App Store Connect のアプリで、App内課金の「非消耗型」を3つ作る。商品IDと価格は `jp.janmoney.noads`（常に広告なし・300円）、`jp.janmoney.x2`（ずっと2倍・360円）、`jp.janmoney.starter`（最初のパック・120円）。IDを変えるなら `GameView.swift` の `AdBridge.ids` も同じに。ゲームにはApp Store Connectで決めた値段が出ます。
2. 有料アプリ契約（銀行口座・税の情報）を App Store Connect で済ませる。
3. Xcode のターゲットの Signing & Capabilities で「In-App Purchase」を足す。
4. 試すときは Sandbox のテスト用アカウントか、Xcode の StoreKit Configuration ファイル（同じ3つの商品IDで作る）で。

本物の広告を出すには（あなたの作業）：
1. AdMob でアカウントとアプリを作り、全面広告とリワード広告の広告ユニットを作る。
2. Xcode の File → Add Package Dependencies で `https://github.com/googleads/swift-package-manager-google-mobile-ads` を入れる。
3. Info に `GADApplicationIdentifier`（AdMobのアプリID）、`SKAdNetworkItems`、`NSUserTrackingUsageDescription`（追跡の許可の説明）を足す。
4. `GameView.swift` の `AdBridge.show` を、AdMob の全面広告・リワード広告を出して `finish(id, true/false)` を返す形に書きかえる。最初はテスト用の広告ユニットIDで試す。
5. 追跡の許可（ATT）は `JanMoneyApp.swift` の `askTracking` を true にすれば起動時に1回聞く（今は広告が無いので false）。ヨーロッパなどで出すなら Google の同意（UMP）も入れる。UMP を使うときは、UMP が ATT も聞くので `askTracking` は false のままでよい。
6. 広告を入れたら、App Store Connect の「Appのプライバシー」を `docs/app-store.md` の「AdMob を入れたあと」に答えなおす。
