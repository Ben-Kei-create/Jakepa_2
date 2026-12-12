# ジャン・マネー iPhone アプリの包み方（Xcode）

ゲーム本体は `game/` のまま。ネットにつながなくても動くように、three.js とフォントは `game/lib` と `game/fonts` に入っています。

1. Xcode で「New Project → iOS → App」（Interface: SwiftUI、Language: Swift）。名前は自由（例 JanMoney）。
2. できた `ContentView.swift` と `〇〇App.swift` を消し、このフォルダの `JanMoney/JanMoneyApp.swift` と `JanMoney/GameView.swift` をドラッグで入れる。
3. リポジトリの `game` フォルダを Xcode の左の一覧にドラッグ。出てくる画面で **「Create folder references」（青いフォルダ）** を選び、ターゲットにチェック。
4. ターゲットの General で Deployment は iOS 16 以上、Device Orientation は Portrait だけ。Info に `UIRequiresFullScreen = YES`、Status bar は隠す。
5. 実機をつないで ▶。

## リリースの前に
- `game/game.js` の `DEV_BUILD` を `false` にする（隠し開発モードを消す）。
- 文字を足したら `python3 tools/fonts.py`（fonttools が必要）でフォントを作り直す。
- アイコン・起動画面は Assets に入れる。
