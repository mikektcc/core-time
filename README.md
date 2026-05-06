# Core Time

短期間で伸ばしたいCoreに対して、集中した時間と集中度を記録するMVPです。

## セットアップ

1. Supabaseで新しいプロジェクトを作成します。
2. Supabase SQL Editorで `supabase/schema.sql` を実行します。
3. `.env.example` を参考に `.env.local` を作成します。
4. 依存関係を入れて起動します。

```bash
npm install
npm run dev
```

## Phase 1 実装範囲

- メールアドレス＋パスワード認証
- ホーム画面
- Core作成
- あとから記録
- Core詳細
- 基本集計
- 統計画面の初期版
- Coreレビューの初期版
- 設定画面
- 応援・投げ銭リンク、フィードバックリンク、たぬきのまなびやリンク

## 環境変数

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPPORT_URL=
NEXT_PUBLIC_FEEDBACK_URL=
NEXT_PUBLIC_TANUKI_URL=
```
