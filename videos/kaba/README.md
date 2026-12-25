# カバは なんで しっぽを ふりながら うんちを するの？

「カバは なんで しっぽを ふりながら うんちを するの？」と きに なった こども（3〜6さいくらい）に、**うんちの においで「ここは ぼくの ばしょだよ」と しらせて いる** ことを、わらって おぼえて もらう 約1分52秒の 動画です。
「サンタさんは どこから くるの？」と おなじ フェルト人形の 3Dアニメですが、Blender では なく Three.js で かくので、書き出しは 12分くらいで おわります（1920×1080。1コマを 32かい すこしずつ ずらして かき、へいきんして なめらかに する）。

## シーン

1. かわ — おみみが ぴこぴこ。ざばーっ！ カバさんだ
2. くるり → ぶるぶる — おしりを むけて、うんちが カメラに べちゃっ！
3. タイトル — かさを さした おんなのこの「なんで？」
4. ゆっくり — みじかくて ぺったんこの しっぽ。みぎ、ひだり、うちわみたいに ぱたぱた
5. どうして — 「ここは、ぼくの ばしょだよー！」うんちくんたちが においで しらせる
6. しらない カバさん — くんくん、「だれかの ばしょなんだね」
7. とおくの こえ — ブオー！ → もっと いっぱい ぶるぶる
8. おなまえ — もちものに なまえを かくのと にて いる
9. みずの なか — さかなや むしの ごはんにも なる
10. もしも おうちの トイレで したら… たいへーん！
11. またねー！

## 内容の根拠（おとな向け）

| 動画での 言いかた | 根拠・注意 |
| --- | --- |
| みじかくて ひらたい しっぽを 左右に ふって まきちらす | 「まき糞」と よばれる 習性（京都市動物園の 質問回答） |
| 「ここは、ぼくの ばしょだよ」と しらせて いる | なわばりを しめす ためと 考えられて いる。おもに おとなの オスの 行動。目的が ぜんぶ わかって いる わけでは ないので「〜なんだって」と いう 言いかたに した |
| しらない カバの こえを きくと もっと まきちらす | モザンビークで、録音した 声を きかせた 実験。おなじ 群れ・となりの 群れより、しらない 群れの 声に つよく 反応し、糞も よく まいた（Thévenet ほか 2022, Current Biology） |
| さかなや むしの ごはんにも なる | ケニアの 川で、カバの 糞の 栄養が 魚や 水生昆虫の 体に とりこまれて いた（McCauley ほか 2015, Ecosphere） |

- 陸に ある 糞の 山は、なわばりの しるしでは なく 道しるべ などの やくわりとも いわれ、はっきり して いない。
- 糞が ふえすぎると、かわいた 季節の 水たまりでは 魚や 虫が へる ことも ある（Stears ほか 2018）。
- 出典: [京都市動物園](https://zoo.city.kyoto.lg.jp/zoo/uploads/image/anone811.pdf) / [San Diego Zoo Wildlife Alliance Library](https://ielc.libguides.com/sdzg/factsheets/hippopotamus/behavior) / [EurekAlert（カバの 声の 研究）](https://www.eurekalert.org/news-releases/940749) / [Live Science](https://www.livescience.com/hippos-recognize-voices-spray-poop-for-strangers) / [UC Santa Barbara（川の 食物網）](https://news.ucsb.edu/2015/015281/life-force-african-rivers) / [PMC5984519](https://pmc.ncbi.nlm.nih.gov/articles/PMC5984519)。検索結果の 要約での 確認

### 絵の うそ

- しっぽは 見やすい ように ほんものより 大きく、うんちは かわいい つぶに した。ほんものは もっと びちゃびちゃ。
- しらない カバさんとの であいは やさしく えがいた。ほんものの オスは なわばりを めぐって はげしく けんかを する ことも ある。野生の カバは とても 危険な どうぶつ。
- 「ブオー」の 声は 合成した 効果音。

## つくりかた

Node.js 22.18 以上、uv（Python + numpy を よぶ）、ffmpeg、macOS（BGM に 内蔵の GM 音源と Swift を つかう）が いります。

```bash
npm i
npm run voiceover   # ナレーション（../../.env の ELEVENLABS_API_KEY）
npm run plan        # 音声の ながさから 時間わりを つくる → src/timeline.json・src/envelope.json
npm run render      # BGM・効果音を つくって、out/カバは なんで しっぽを ふりながら うんちを するの？.mp4 に かきだす
npm test
```

- せりふを かえたら、上の コマンドを じゅんばんに うごかす。絵・音楽・口の うごきも 新しい 長さに あう
- キーが ない ときの かりの 声: `npm run voiceover -- --say`（macOS の Kyoko）
- したがき: `node scripts/stills.mjs out/stills toilet:7 slow:6`（ばめん:びょう）

### なかみ

- `scripts/render.mjs` — 全編を 4つに わけて 書き出し、つなぐ（2コマ おなじ 絵は 1かいだけ かく）
- `src/three/stage.ts` — カメラと しあげ。きれいさは `SAMPLES`（へいきんする かず）で かえる。時間は その かずに だいたい ひれいする
- `src/three/kit.ts` — フェルトの ざいりょう（けばだち）と、ねんどの ように なめらかに つなぐ かたち
- `src/three/puppets.ts` / `sets.ts` / `scenes.ts` — 人形・セット・13場面の うごき。ふだんは 2コマ打ち（12fps）、ぶるぶるの 場面は 24fps
- `src/KabaVideo.tsx` — 3Dの うえに 文字・レンズの べちゃ・音を かさねる（Remotion）
- `scripts/make_music.py` — BGM（オリジナルの「カバの テーマ」）と 効果音
- 声: ElevenLabs `eleven_v4`（ナレーター Sameno、おんなのこ shunshun、カバさん Koichi）
- [thumbnail.jpg](thumbnail.jpg) と [thumbnail_prompt.txt](thumbnail_prompt.txt)
