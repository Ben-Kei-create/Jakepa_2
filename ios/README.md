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
