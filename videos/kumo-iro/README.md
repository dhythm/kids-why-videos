# おそらの くもは なんで いろが かわるの？

「しろい くも、くろい くも、ピンクの くも。なんで いろが ちがうの？」と きに なった こども（3〜6さいくらい）に、**くもは どれも おなじ、ちいさな つぶの あつまり。ひかりの とどきかたで、いろが かわって みえる** と つたえる、約2分10秒の 動画です。
[あおむしの 動画](../aomushi) と おなじ、Three.js の フェルト人形の 3Dアニメです（1920×1080。1コマを 32かい すこしずつ ずらして かき、へいきんして なめらかに する）。

「あめは どうして ふるの？」は、べつの 動画 [あめは どうして ふるの？ どこへ いくの？](../ame) に あります。

## シーン

1. おかの うえ — 「しろい くも！ くろい くも！ ピンクの くも！」
2. タイトル — おそらの くもは なんで いろが かわるの？
3. くもの なかへ
4. つぶつぶ — みずや こおりの つぶが いーっぱい
5. ぴかっ！ — ひかりが つぶに ぶつかって ちらばる
6. しろい くも — 「ぼく、まっしろ！」
7. くろい くも — もくもく ぶあつく なると、ひかりが したまで とどきにくい。「よごれて ないよー！」
8. くもの うえ — おなじ くもなのに「うえは、まっしろ だ！」
9. あめ — ザーザー
10. ゆうがた — おひさまは ひくい ところ
11. ながい みち — あおい ひかりは とちゅうで ちらばり、あかや オレンジが のこる
12. オレンジと ピンクの くも — 「きれーい！」
13. おさらい — みーんな、おなじ つぶつぶ
14. またねー！

## 内容の根拠（おとな向け）

| 動画での 言いかた | 根拠・注意 |
| --- | --- |
| みずや こおりの つぶの あつまり | 雲は 小さな 水や 氷の つぶで できて いる（資料5） |
| ひかりが ちらばるから しろく みえる | 雲の つぶは、どの 色の 光も 同じ くらい 散らす（ミー散乱）。色が まざった ままなので 白く 見える（資料2・3） |
| ぶあつく なると、ひかりが したまで とどきにくい → くろい | 厚い 雲ほど 光が 上へ はね返され、底に 届く 光が へる（資料1・2・3）。よごれて いる わけでは ない（資料1） |
| うえは まっしろ | 雲の 上がわは いつも 太陽の 光を うけるので 白い（資料4） |
| つぶが くっついて おもく なると、あめが ふる | 厚い 雲は 雨の もとの つぶを たくさん もつ（資料1）。くわしくは [ame](../ame) |
| ゆうがたの ひかりは ながい みちを とおる | 太陽が 低いと、光は 大気の 中を 長く 通る（資料4） |
| あおい ひかりは ちらばり、あかや オレンジが のこる | 青い 光は 空気で 散らされやすく（レイリー散乱）、赤〜オレンジが 残る。その 光を 雲が 散らすので、雲も その 色に 見える（資料2・3） |

- 資料1: [気象庁 はれるんライブラリー「黒い雨雲は、よごれているの?」](https://www.jma.go.jp/jma/kids/kids/faq/a1_03.html)
- 資料2: [香港天文台 Colours of Clouds](https://www.hko.gov.hk/en/education/earth-science/optical-phenomena/00349-colours-of-clouds.html)
- 資料3: [NOAA（空と 雲の 色）](https://noaa.gov/node/10326)
- 資料4: [Met Office Why are clouds white?](https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/why-are-clouds-white)
- 資料5: [Scientific American Why do clouds turn gray before it rains?](https://www.scientificamerican.com/article/why-do-clouds-turn-gray-b/)

どれも 検索結果に 出た 本文の 抜粋で 確認しました（ページ全体は 読んで いません）。

### 絵の うそ

- 雲・つぶ・おひさまの 顔は 創作です。つぶの 大きさも、ほんとうは 目に 見えない くらい 小さいです（色も すきとおって います）。
- 光は つぶつぶの 玉では ありません。色ごとの 玉は たとえです。青は「ぜんぶ」散らばる わけでは なく、散らばりやすい だけです。
- 雲は こんなに 低い ところには なく、ひとつの 雲が すぐに 色を かえる わけでも ありません。
- 「くろい くも」は、ほんとうは こい 灰色です。暗く 見えるのは、まわりの 明るい 空と くらべて という ことも あります（資料3）。
- ふうせんで 雲の 上へは 行けません。

## つくりかた

Node.js 22 以上、uv（または Python 3 + numpy）、ffmpeg、macOS（BGM に 内蔵の GM 音源と Swift を つかう）が いります。

```bash
npm i
npm run voiceover       # ナレーション（../../.env の ELEVENLABS_API_KEY）
npm run plan            # 音声の ながさから 時間わりを つくる → src/timeline.json・src/envelope.json
sh scripts/finish.sh    # BGM・本番の 書き出し・サムネイル（Codex CLI）を つづけて つくる
npm test
```

- 書き出しだけ: `npm run render` ／ サムネイルだけ: `sh scripts/finish.sh thumb`
- せりふを かえたら、上の コマンドを じゅんばんに うごかす
- こえの ききとり しらべ: `uv run --no-project --with faster-whisper python scripts/check_voice.py f01`（faster-whisper large-v3 が いる）
- したがき: `SAMPLES=6 SCALE=0.5 node scripts/stills.mjs out/stills dark:11 path:9`（ばめん:びょう。なにも つけないと ほんばんの 画質）

### なかみ

- `scripts/render.mjs` — 全編を 4つに わけて 書き出し、つなぐ
- `src/three/kumo.ts` — くもくん（いろ・あつさが かわる）・つぶ・おひさま・ひかりの つぶ
- `src/three/sets.ts` — おか・そら（はれ・あめ・ゆうがた）・くもの なか・かさ
- `src/three/scenes.ts` — 14場面の うごき（2コマ打ち。ひかりと あめの 場面だけ 毎コマ）
- `src/lib/hikari.ts` — ひかりの はねかえり・ながい みち（テスト つき）
- `scripts/make_music.py` — BGM（オリジナルの「そらの テーマ」）と 効果音
- 声: ElevenLabs `eleven_v4`
- [thumbnail_prompt.txt](thumbnail_prompt.txt)（`thumbnail.jpg` は `finish.sh` で できる）
