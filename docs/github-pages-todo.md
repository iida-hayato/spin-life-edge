# GitHub Pages 公開 TODO

公開に向けて実施すべき作業を整理したチェックリスト。リポジトリの状態が変わったらここを更新してください。

## 最小構成

- [x] Vite の `base: './'` 設定で相対パスを有効化（`vite.config.ts`）
- [x] GitHub Actions で `gh-pages` への自動デプロイを設定（`.github/workflows/deploy.yml`）
- [ ] リポジトリ設定で GitHub Pages の公開ブランチを `GitHub Actions` に変更（要: GitHub UI 操作）
- [ ] 初回デプロイ完了後に公開 URL を README に追記（要: Actions 成果の確認）

## 動作確認

- [ ] `npm ci && npm run build` がローカルで成功することを確認
- [ ] GitHub Actions でビルドが成功することを確認（`Actions > Deploy to GitHub Pages`）
- [ ] 公開されたページで描画・リセット操作（`R` キー）が動作することを確認

## 将来の改善（任意）

- [ ] 画面上にルール概要や操作説明を表示
- [ ] README にスクリーンショット／GIF を追加
- [ ] ビルド成果物を `docs/` に残してローカルプレビューを簡易化
