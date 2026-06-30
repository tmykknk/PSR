[sample.webm](https://github.com/user-attachments/assets/3ab56f84-8781-4909-87c9-4561ecae6113)

練習がてら作ったのもあり、かなりクオリティ低めです。

# Why

これまで Gemini 一辺倒だったので、重い腰を上げて Claude, Codex を使って何か作ってみようと思い立ったのがきっかけです。  
テーマに悩んだ挙句、音楽が好きなので Spotify の再生回数を可視化したかったのもあり、このようなアプリになりました。  

ちなみに最初は GitHub のプロフィールに加えるウィジェットにと考えていましたが、初期段階で予想以上に明後日の方向に行ってしまいました。  
最初の要件定義や仕様の設計が重要だと改めて感じました。精進します。

# How

1. Claude を試す
2. 割と完成度高いコードと skills ができあがる
3. 再生回数を表示させたかったが Spotify API にないことが発覚
4. Claude の上限が来たので Gemini にバトンタッチする
5. Last.fm の API 使えばできるアルヨ言われる
6. skills 一式渡して修正してみる
7. Zed で Codex (Chat GPT のサブスクリプションで) 試す
8. 無料枠でいいところまで実装してくれた
9. Codex の上限が来たので一旦終了
10. 翌日 Claude に skills 再確認してもらって
11. chatGPT Plus が1ヶ月無料なので加入して Codex 再開
12. あーだこーだで制作終了（もういいかなと思って）

# Issues

- アーティストのサムネは Last.fm からは取得できない -> Wikipedia API とか色々試したが諦めました
- Vercel などにデプロイ検討 -> 完成度が低いのでデプロイは見送り

そして、これより下は AI が書いた内容です。

---

# Personal Spotify Ranking

Spotify の再生履歴を Last.fm に scrobble しているユーザー向けの、個人用音楽ランキングダッシュボードです。Last.fm API から期間別のトップ曲・トップアーティストと再生数を取得し、ブラウザだけで表示します。

このアプリは Next.js の Static Export 前提で作られており、API Routes、SSR、データベース、サーバー側の secret は使いません。Last.fm のユーザー名と API key は画面上の設定フォームから入力し、ブラウザの `localStorage` に保存します。

## Features

- Last.fm の `user.gettoptracks` / `user.gettopartists` による再生数ランキング表示
- 期間切り替え: 直近1週間、1ヶ月、3ヶ月、半年、1年、全期間
- Tracks / Artists タブ切り替え
- 曲サムネイルは Last.fm のアルバム情報から補完
- アーティストサムネイルは Last.fm の artist 情報から補完し、取得できない場合はフォールバック画像を表示
- ランキング項目クリックで Spotify 検索を開く
- Last.fm API key とユーザー名を `localStorage` に保存
- 静的ホスティングにデプロイ可能

## Requirements

- Node.js
- pnpm `11.8.0` 以降
- Last.fm API key
- Last.fm username
- Spotify の再生履歴をランキングに反映したい場合は、Spotify から Last.fm への scrobble 設定

Last.fm API key は Last.fm の API account ページで発行します。

## Setup

依存関係をインストールします。

```bash
pnpm install
```

開発サーバーを起動します。

```bash
pnpm dev
```

ブラウザで開きます。

```text
http://127.0.0.1:3000
```

初回表示時に、画面の設定フォームへ Last.fm username と API key を入力してください。保存後、値はそのブラウザの `localStorage` に保持されます。

## Optional Local Defaults

ローカル開発時だけ初期値をプリセットしたい場合は `.env.local` を作成できます。

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_LASTFM_API_KEY=your_lastfm_api_key
NEXT_PUBLIC_LASTFM_USER=your_lastfm_username
```

`NEXT_PUBLIC_*` はブラウザに公開される値です。本番用の secret としては扱わないでください。このアプリでは本番運用時も画面の設定フォームと `localStorage` 利用を前提にしています。

## Quality Checks

TypeScript の型チェックを実行します。

```bash
pnpm typecheck
```

本番用の静的ビルドを確認します。

```bash
pnpm build
```

## Static Build And Deploy

```bash
pnpm build
```

ビルド後、静的ファイルは `out/` に出力されます。`out/` の内容を Vercel、Cloudflare Pages、GitHub Pages などの静的ホスティングへ配置できます。

## Notes

- Spotify API は使用していません。Spotify の OAuth や Client Secret は不要です。
- Spotify の曲 ID やアーティスト ID は Last.fm から取得できないため、Spotify へのリンクは検索 URL です。
- Last.fm の画像 API は空の画像 URL を返す場合があります。その場合はアプリ側のフォールバック画像を表示します。
- Last.fm API key はブラウザから Last.fm に送信され、同じブラウザを使える人には見えます。個人用の read-only API key として扱ってください。
