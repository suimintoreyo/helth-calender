# Health Tracker — アプリケーション仕様書

## 1. プロジェクト概要

日々の体重・体脂肪率を記録し、グラフやカレンダーで推移を可視化するヘルスケア Web アプリケーション。
複数ユーザーに対応し、それぞれが自分のデータを管理できる。

---

## 2. 技術スタック

| カテゴリ | 技術 | 補足 |
|---|---|---|
| フレームワーク | Next.js 14 (App Router) | TypeScript |
| スタイリング | Tailwind CSS | — |
| 認証 | NextAuth.js | メール＋パスワード認証（Credentials Provider） |
| ORM | Prisma | — |
| データベース | SQLite | ローカルファイル `dev.db` |
| グラフ描画 | Recharts | 折れ線グラフ |
| カレンダー | 自作 or ライブラリ（後日選定） | 月間カレンダー表示 |

---

## 3. 機能一覧

### 3.1 認証

- メールアドレス＋パスワードによるユーザー登録・ログイン
- NextAuth.js の Credentials Provider を使用
- ログイン済みユーザーのみダッシュボードにアクセス可能
- 未ログイン時はログイン画面にリダイレクト

### 3.2 データ登録

- 1日1回、以下のデータを登録する
  - **体重**（kg）— 必須
  - **体脂肪率**（%）— 任意
  - **メモ**（自由記述）— 任意
- BMI は身長と体重から **自動計算** して保存（身長はプロフィールに設定）
- 同日に再度登録した場合は上書き更新（upsert）
- デフォルトの日付は当日、過去日の修正入力も可能

### 3.3 グラフ表示

- Recharts による折れ線グラフ
- 表示項目（トグルで切り替え可能）
  - 体重の推移
  - 体脂肪率の推移
  - BMI の推移
- 表示期間の切り替え：直近 1 週間 / 1 ヶ月 / 3 ヶ月 / 全期間
- 目標体重を設定している場合、グラフ上に目標ラインを水平線で表示

### 3.4 BMI 自動計算

- ユーザーのプロフィールに身長（cm）を登録
- データ登録時に `BMI = 体重(kg) ÷ 身長(m)²` で自動算出
- BMI の判定ラベルを表示
  - 18.5 未満：低体重
  - 18.5〜25 未満：普通体重
  - 25〜30 未満：肥満（1度）
  - 30〜35 未満：肥満（2度）
  - 35 以上：肥満（3度以上）

### 3.5 目標体重の設定・表示

- 目標体重（kg）を 1 つ設定可能
- ダッシュボード上部に「現在の体重」「目標体重」「残り ○ kg」を表示
- グラフに目標ラインとして反映

### 3.6 カレンダー表示

- 月間カレンダー形式で記録の有無を表示
- 記録がある日にはドットやアイコンでマーキング
- 日付をクリックするとその日の記録詳細を表示（体重・体脂肪率・BMI・メモ）
- 月の切り替え（前月・翌月）に対応

---

## 4. データベース設計

### 4.1 User テーブル

| カラム | 型 | 制約 | 説明 |
|---|---|---|---|
| id | String | PK, cuid | ユーザーID |
| name | String? | — | 表示名 |
| email | String | unique | メールアドレス |
| password | String | — | ハッシュ化済みパスワード |
| height | Float? | — | 身長（cm） |
| createdAt | DateTime | default(now()) | 登録日時 |
| updatedAt | DateTime | @updatedAt | 更新日時 |

### 4.2 Record テーブル

| カラム | 型 | 制約 | 説明 |
|---|---|---|---|
| id | String | PK, cuid | レコードID |
| userId | String | FK → User.id | ユーザーID |
| date | DateTime | @@unique(userId, date) | 記録日 |
| weight | Float | — | 体重（kg） |
| bodyFat | Float? | — | 体脂肪率（%） |
| bmi | Float? | — | BMI（自動計算） |
| memo | String? | — | メモ |

### 4.3 Goal テーブル

| カラム | 型 | 制約 | 説明 |
|---|---|---|---|
| id | String | PK, cuid | 目標ID |
| userId | String | FK → User.id, unique | ユーザーID（1人1つ） |
| targetWeight | Float | — | 目標体重（kg） |

### リレーション

- User → Record：1 対 多（1人が複数の日次記録を持つ）
- User → Goal：1 対 1（1人に目標は1つ）

---

## 5. API 設計

すべて Next.js App Router の Route Handlers で実装する。
認証済みリクエストのみ受け付ける。

### 認証

| メソッド | パス | 説明 |
|---|---|---|
| POST | `/api/auth/signup` | ユーザー新規登録 |
| POST | `/api/auth/[...nextauth]` | NextAuth.js ハンドラ（ログイン・ログアウト） |

### 記録

| メソッド | パス | 説明 |
|---|---|---|
| GET | `/api/records` | 記録一覧の取得（クエリ: period） |
| POST | `/api/records` | 記録の登録・更新（upsert） |
| DELETE | `/api/records/:id` | 記録の削除 |

### 目標

| メソッド | パス | 説明 |
|---|---|---|
| GET | `/api/goals` | 目標体重の取得 |
| PUT | `/api/goals` | 目標体重の設定・更新 |

### プロフィール

| メソッド | パス | 説明 |
|---|---|---|
| GET | `/api/profile` | ユーザー情報の取得 |
| PUT | `/api/profile` | ユーザー情報の更新（身長など） |

---

## 6. 画面構成

### 6.1 ログイン画面 `/login`

- メールアドレス・パスワード入力フォーム
- 新規登録リンク
- ログインボタン

### 6.2 新規登録画面 `/signup`

- 名前・メールアドレス・パスワード入力フォーム
- 身長（任意、後からプロフィールでも設定可能）
- 登録ボタン

### 6.3 ダッシュボード `/dashboard`

メインのページ。以下のセクションで構成する。

- **サマリーカード**：現在の体重 / 目標体重 / 残りkg / 今日のBMI
- **データ登録フォーム**：体重・体脂肪率・メモの入力欄（日付選択付き）
- **グラフエリア**：期間切り替え付き折れ線グラフ
- **カレンダーエリア**：月間カレンダー（記録のある日をマーキング）

### 6.4 プロフィール画面 `/profile`

- 名前・身長の編集
- 目標体重の設定
- アカウント情報の表示

---

## 7. 開発ステップ

| ステップ | 内容 | 状態 |
|---|---|---|
| 1 | プロジェクト初期化 + Prisma + SQLite セットアップ | ✅ 完了 |
| 2 | NextAuth.js で認証（ログイン・新規登録） | 未着手 |
| 3 | データ登録画面（体重・体脂肪率・BMI 自動計算） | 未着手 |
| 4 | グラフ表示（Recharts 折れ線グラフ） | 未着手 |
| 5 | カレンダー表示 | 未着手 |
| 6 | 目標体重の設定・表示 | 未着手 |

---

## 8. ディレクトリ構成

```
health-tracker/
├── prisma/
│   └── schema.prisma          # DBスキーマ定義
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts
│   │   │   │   └── signup/route.ts
│   │   │   ├── records/route.ts
│   │   │   ├── goals/route.ts
│   │   │   └── profile/route.ts
│   │   ├── dashboard/page.tsx  # メイン画面
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── profile/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx            # ルート（→ ダッシュボードへリダイレクト）
│   ├── components/
│   │   ├── RecordForm.tsx      # データ登録フォーム
│   │   ├── WeightChart.tsx     # 折れ線グラフ
│   │   ├── Calendar.tsx        # カレンダー
│   │   ├── SummaryCards.tsx    # サマリーカード
│   │   ├── GoalSetting.tsx    # 目標体重設定
│   │   └── Navbar.tsx          # ナビゲーションバー
│   ├── lib/
│   │   ├── prisma.ts           # Prismaクライアント
│   │   ├── auth.ts             # NextAuth設定
│   │   └── utils.ts            # BMI計算・日付ユーティリティ
│   └── types/
│       └── index.ts            # 型定義
├── .env                        # 環境変数
├── package.json
└── tsconfig.json
```

---

## 9. 非機能要件・補足

- パスワードは bcrypt でハッシュ化して保存する
- SQLite はローカルファイルとして保存（デプロイ時は別DB検討）
- レスポンシブ対応（モバイルでも使いやすいレイアウト）
- 日本語 UI
