# Jakepa_2（ジャン・マネー）

じゃんけん×クリッカー×2Dドットクエストのスマホ向けゲーム。

- `index.html` 画面と見た目
- `game.js` じゃんけん・お金・ショップ・裏ショップ・デザイン（three.js）
- `quest.js` クエスト（2Dドットのじゃんけんバトル、第1章「いえ」・第2章「学校」）
- `jan.js` / `mane.js` キャラの3Dモデル（glb を base64 で埋め込み）
- `tools/gen.py` キャラのモデルを作るスクリプト（Blockbench の .bbmodel と .glb を出す）

ブラウザで動かすときは、このフォルダを静的サーバーで配信して `index.html` を開く（例：`python3 -m http.server`）。

## リリース前に必ずやること

- 隠し開発モードを消す：`game.js` の `DEV_BUILD` を `false` にするか、「開発モード」の部分を全部削除する。
