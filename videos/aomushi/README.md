# あおむしは どうやって ちょうちょに なるの？

「あおむしは どうやって ちょうちょに なるの？」と きに なった こども（3〜6さいくらい）に、**たまご → あおむし → さなぎ → ちょうちょ と、おなじ こが からだを つくりかえて いく** ことを つたえる、約2分18秒の 動画です。モンシロチョウの おはなしです。
[かどまつの 動画](../kadomatsu) と おなじ、Three.js の フェルト人形の 3Dアニメです（1920×1080。1コマを 32かい すこしずつ ずらして かき、へいきんして なめらかに する）。

## シーン

1. キャベツばたけ — 「わあ！ みて！ あおむしさん！」
2. タイトル — あおむしは どうやって ちょうちょに なるの？
3. たまご — ちいさな たまごから「うまれたよー！」
4. もぐもぐ — たべて、かわを ぬいで、どんどん おおきく
5. さなぎに なる — いとで からだを とめて、さいごの かわを ぬぐ
6. じっと — 「さなぎさん、ねてるの？」
7. さなぎの なか — からだを つくりかえて いる
8. ひると よる — はねが すけて みえる
9. うか — 「でたー！」「はねが、しわしわだ」「ぴーん！」
10. とぶ — 「とべたよー！」
11. はなの みつ — ストローみたいな くち
12. おさらい — みーんな、おなじ こ
13. またねー！

## 内容の根拠（おとな向け）

| 動画での 言いかた | 根拠・注意 |
| --- | --- |
| ちいさな たまごから うまれる | モンシロチョウは キャベツなどの 葉に 卵を うむ。うまれた ばかりの 幼虫は 黄色っぽく、キャベツを 食べると 緑に なる（資料1） |
| かわを ぬいで おおきく なる | 幼虫は 脱皮を くりかえして 育つ（資料1。4回）。動画では 2回だけ 見せて いる |
| いとを だして からだを とめる | お尻と 胴を 糸で 支えて から、皮を ぬいで さなぎに なる（資料1・3） |
| じっと して いる | さなぎは ほとんど 動かない。期間は 約10日、20℃で 10〜12日（資料1・2） |
| からだを つくりかえて いる | さなぎの 中では 幼虫の 組織の 多くが 壊され、成虫の 体が つくられる。ただし **全部が ドロドロに なる わけでは なく**、のこる 組織や つくりかえられる 組織も ある（資料4・5）。だから「とける」とは 言って いない |
| はねが すけて みえる | 羽化が ちかいと、はねと 黒い 紋が 透けて 見える（資料1・2） |
| はねが ゆっくり のびる | 羽化した ばかりの はねは しわしわで、のびるのに 時間が かかる（資料1） |
| ストローみたいな くち | 成虫の 口は ストロー状で、花の みつを 吸う（資料1） |

- 資料1: [昆虫の 飼育資料（教育センター）](https://center.esnet.ed.jp/uploads/07shiryo/05rika/04_3031_konso.pdf)
- 資料2: [モンシロチョウの 飼育](https://center.fcs.ed.jp/file/90)
- 資料3: [小3 理科の 観察資料](https://www.higo.ed.jp/center2019/wysiwyg/file/download/1/917)
- 資料4: [National Geographic](https://www.nationalgeographic.com/animals/reference/science-of-metamorphosis-butterflies-caterpillars/)（検索結果の 要約での 確認）
- 資料5: [National Geographic（3Dスキャン）](https://www.nationalgeographic.com/science/article/3-d-scans-caterpillars-transforming-butterflies-metamorphosis)、[Scientific American](https://www.scientificamerican.com/article/caterpillar-butterfly-metamorphosis-explainer/)（検索結果の 要約での 確認。モンシロチョウだけの 話では ない）

### 絵の うそ

- 顔・ほっぺ・ことばは 創作です。さなぎにも 顔を つけて います。
- 大きさ: ほんとうの 卵は 1mmくらい。むしは 見やすい ように、とても 大きく かいて います。
- 日にち: 卵から ちょうちょまで ほんとうは 何週間も かかります。
- 卵は 葉の うらに ある ことが 多い ですが、見やすい ように おもてに 立てて います。
- さなぎの なかの 色の つぶは たとえです。ほんとうに こう 見える わけでは ありません。
- あおむしの 頭の つののような かざり、あしの かず、触角の 太さなどは かんたんに して います。

## つくりかた

Node.js 22 以上、uv（または Python 3 + numpy）、ffmpeg、macOS（BGM に 内蔵の GM 音源と Swift を つかう）が いります。

```bash
npm i
npm run voiceover   # ナレーション（../../.env の ELEVENLABS_API_KEY）
npm run plan        # 音声の ながさから 時間わりを つくる → src/timeline.json・src/envelope.json
npm run render      # BGM・効果音を つくって、out/あおむしは どうやって ちょうちょに なるの？.mp4 に かきだす
npm test
```

- せりふを かえたら、上の コマンドを じゅんばんに うごかす。絵・音楽・口の うごきも 新しい 長さに あう
- こえの ききとり しらべ: `uv run --no-project --with faster-whisper python scripts/check_voice.py f01`（faster-whisper large-v3 が いる）
- したがき: `SAMPLES=12 node scripts/stills.mjs out/stills emerge:16 inside:8`（ばめん:びょう。SAMPLES を つけないと ほんばんの 画質）

### なかみ

- `scripts/render.mjs` — 全編を 4つに わけて 書き出し、つなぐ
- `src/three/kit.ts` / `stage.ts` — フェルトの ざいりょう、カメラと しあげ
- `src/three/mushi.ts` — たまご・あおむし・さなぎ・から・ちょうちょ
- `src/three/puppets.ts` — おんなのこ
- `src/three/sets.ts` — キャベツばたけ・はっぱ・なのはな・くい
- `src/three/scenes.ts` — 13場面の うごき（2コマ打ち。とぶ 場面だけ 毎コマ）
- `src/lib/henshin.ts` — もこもこ あるき・かわぬぎ・はねの のび・はばたき（テスト つき）
- `scripts/make_music.py` — BGM（オリジナルの「へんしんの テーマ」）と 効果音
- 声: ElevenLabs `eleven_v4`
- [thumbnail.jpg](thumbnail.jpg) と [thumbnail_prompt.txt](thumbnail_prompt.txt)
