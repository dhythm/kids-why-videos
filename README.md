# kids-why-videos

こどもの「なんで？」に こたえる、モーショングラフィックス動画の シリーズです。
文字は ひらがなを すこしだけにして、絵と うごきで つたえます。

| 動画 | フォルダ |
| --- | --- |
| ロケットで つきへ いこう！ | [videos/rocket-to-moon](videos/rocket-to-moon) |
| なんで ごはんが うんちに なるの？ | [videos/gohan-to-unchi](videos/gohan-to-unchi) |
| うかぶ？ しずむ？ やさいと くだものの ふしぎ | [videos/floating-vegetables](videos/floating-vegetables) |
| カンガルーは どうして ぴょんぴょん はねるの？ | [videos/kangaroo](videos/kangaroo) |
| にわとりの たまごは どうやって できるの？ | [videos/niwatori-tamago](videos/niwatori-tamago) |
| おさけって なーに？ | [videos/osake](videos/osake) |
| うずしおって なあに？ | [videos/uzushio](videos/uzushio) |
| くものすって どうやって つくるの？ | [videos/kumonosu](videos/kumonosu) |
| しゅわって なあに？ | [videos/shuwa](videos/shuwa) |
| たねは どこに あるの？（かぼちゃと ネギ） | [videos/tane](videos/tane) |
| ヨーグルトを たべると、どうして うんちが でやすく なるの？ | [videos/yogurt](videos/yogurt) |
| なっとうは どうして ネバネバ なの？ | [videos/natto](videos/natto) |
| ばんそうこうは なんで はるの？ | [videos/bansoko](videos/bansoko) |
| あそぶ じかんは どこに いったの？ | [videos/jikan](videos/jikan) |
| はなぢは どうして でるの？ | [videos/hanaji](videos/hanaji) |
| マヨネーズの いれものは、みずを いれても どうして うくの？ | [videos/mayo](videos/mayo) |
| はなくそは どうして できるの？ | [videos/hanakuso](videos/hanakuso) |
| あめは どうして ふるの？ どこへ いくの？ | [videos/ame](videos/ame) |
| ふゆは どうして てが カサカサ するの？ | [videos/kansou](videos/kansou) |
| うどんは なんで のびるの？ | [videos/udon](videos/udon) |
| おすもうさんと おふろに はいると、どうして おゆが あふれるの？ | [videos/ofuro](videos/ofuro) |
| おはかって なあに？ | [videos/ohaka](videos/ohaka) |
| ミミズって どんな いきもの？ | [videos/mimizu](videos/mimizu) |
| あかちゃんは おなかの なかで どうやって おおきく なるの？ | [videos/akachan](videos/akachan) |
| サンタさんは どこから くるの？ | [videos/santa](videos/santa) |
| トカゲの しっぽは どうして きれても へいきなの？ | [videos/tokage](videos/tokage) |
| カバは なんで しっぽを ふりながら うんちを するの？ | [videos/kaba](videos/kaba) |
| かどまつと しめなわって なあに？ | [videos/kadomatsu](videos/kadomatsu) |
| おはなは どうやって さくの？ | [videos/ohana](videos/ohana) |
| あおむしは どうやって ちょうちょに なるの？ | [videos/aomushi](videos/aomushi) |
| だいずは どうやって なっとうに なるの？ | [videos/daizu](videos/daizu) |
| おそらの くもは なんで いろが かわるの？ | [videos/kumo-iro](videos/kumo-iro) |
| じんじゃと おてらは なにが ちがうの？ | [videos/jinja-otera](videos/jinja-otera) |

## 使いかた

```bash
npm i                                      # ルートで 1 回（全部の動画の依存を入れる）
npm run dev -w videos/niwatori-tamago      # プレビュー
npm run render -w videos/niwatori-tamago   # 書き出し
npm test                                   # 全部の動画の テスト
```

動画ごとの くわしい説明は、それぞれの フォルダの README を見てください。
動画ごとに Remotion の バージョンが ちがっても、npm workspaces が それぞれに あわせて 入れます。

それぞれの 動画は、もとの リポジトリから コミット履歴ごと 取りこんでいます（`git subtree`）。

## YouTube への投稿

Codex に「`$youtube-upload` で `videos/udon` の完成版とサムネイルを投稿前にプレビューして」と頼めます。
プレビューでは YouTube に送信しません。投稿には Google の認証が必要です。

別の Mac で使うときは、Node.js 24.2 以降で次のコマンドを実行し、
[初回設定](.agents/skills/youtube-upload/references/setup.md) に沿って投稿先を指定します。
ルートの `youtube-upload.json` は Git 管理外です。認証用の JSON はリポジトリの外に保存してください。

```bash
npm ci --prefix .agents/skills/youtube-upload --omit=dev --ignore-scripts
```
