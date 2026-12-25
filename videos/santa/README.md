# サンタさんは どこから くるの？

「サンタさんは どこから くるの？」と きに なった こども（3〜6さいくらい）に、**フィンランドの「みみの やま」** を やさしく おしえる、約2分36秒の 動画です。
これまでの シリーズと ちがい、フェルト人形の コマどり風の 3Dアニメで つくって います。

## シーン

1. まど — おんなのこの こえが、ちいさな ほしに なる
2. まち — ほしが ふわふわ そらへ
3. ちきゅう — うみと もりを こえて、きたへ。ついたよ、フィンランド！
4. もり — トナカイさんが はっくしょーん！ ゆきだるまに
5. オーロラ — ひかりの カーテン
6. みみの やま — コルヴァトゥントゥリ。サンタさんの すんで いる ところ
7. こえ — せかいじゅうの こどもの こえが みみに あつまる
8. サンタさんの いえ — ほしが おみみに ちょこん。「フィンランドの、みみの やまから、いくんだよ」
9. じゅんび → そら → よる — そりで しゅっぱつ。しーっ
10. あさ — いっしょに「ヒュヴァー ヨウルア！」
11. おわかれ — ちゃんと きこえたよ。またね！

## 内容の根拠（おとな向け）

サンタクロースは 言い伝えなので、動画では「〜なんだって」と いう 言いかたに して います。

| 動画での 言いかた | 根拠・注意 |
| --- | --- |
| フィンランドの みみの やまに すんで いる | フィンランドの 言い伝え。1927年に ラジオの 司会者 Markus Rautio が コルヴァトゥントゥリを 家だと しょうかいした。山は 実在し、ロシアとの 国境に ある |
| 「みみの やま」と いう いみ | Korvatunturi は「耳の 山」と いう いみ |
| せかいじゅうの こどもの こえが きこえる | 耳の かたちなので 子どもの ねがいが きこえる、と いう はなしが ある |
| こびとさん | フィンランドの トントゥ（tonttu） |
| ヒュヴァー ヨウルア | Hyvää joulua（よい クリスマスを）。[ˈhyvæː ˈjouluɑ] |

- サンタクロースの モデルと される 聖ニコラウスは、いまの トルコに あった 町ミラの 司教。「出身地」は 国や 言い伝えで ちがい、アメリカなどでは 北極と いわれる。
- サンタさんへの 手紙が とどく 公式の 住所や サンタクロース村は、ふもとでは なく ロヴァニエミに ある。
- 出典: [Korvatunturi（Wikipedia）](https://en.wikipedia.org/wiki/Korvatunturi) / [thisisFINLAND](https://finland.fi/?p=3963) / [Joulupukki（Wikipedia）](https://en.wikipedia.org/wiki/Joulupukki) / [Saint Nicholas（Wikipedia）](https://en.wikipedia.org/wiki/Saint_Nicholas) / [Merry Christmas in Finnish（FinnishPod101）](https://www.finnishpod101.com/blog/2017/12/14/how-to-say-merry-christmas-in-finnish/)。聖ニコラウスと あいさつは 検索結果の 要約での 確認

### 絵の うそ

- ほんものの 山の みねは、うさぎの 耳の かたちでは ありません。
- フィンランドの 言い伝えの トナカイは、もともと 空を とびません。そらを とぶのは アメリカなどの おはなしです。
- 日本から フィンランドへの みちや、木・家の おおきさは おおまかな 絵です。

## つくりかた

Node.js 22 以上、Python 3 + numpy、ffmpeg、Blender 5.2、macOS（BGM に 内蔵の GM 音源と Swift を つかう）が いります。

```bash
npm i
npm run voiceover   # ナレーション（../../.env の ELEVENLABS_API_KEY）
npm run plan        # 音声の ながさから 時間わりを つくる → src/timeline.json・src/envelope.json
npm run shots       # Blender で 13場面を かきだす → public/shots/*.mp4（M4 Pro で 約2時間）
npm run render      # BGM・効果音を つくって、out/サンタさんは どこから くるの？.mp4 に かきだす
npm test
```

- 1つの 場面だけ なおす: `scripts/render-shots.sh forest`
- したがき: `blender -b --python blender/render.py -- forest --at 3,9.7 --scale 50 --out /tmp/pv`
- Blender は 1本で メモリを 10GB ほど つかうので、同時に うごかさない
- せりふを かえて 時間わりが かわったら、`npm run shots` も やりなおす

### なかみ

- `blender/` — 人形・セット・13場面の うごき。モデルは ぜんぶ コードで つくる。ふだんは 2コマ打ち（12fps）、町・地球・こえ・そらは 24fps
- `blender/world.json` — 地形は [Natural Earth](https://www.naturalearthdata.com/)（パブリックドメイン）
- `src/` — 場面を つなぎ、文字（`src/captions.ts`）と 音を かさねる（Remotion）
- `scripts/make_music.py` — BGM（オリジナルの「ほしの テーマ」、ジングルベル、きよしこの夜）と 効果音
- 声: ElevenLabs `eleven_v4`（ナレーター Sameno、おんなのこ shunshun、サンタさん Koichi）
- [thumbnail.jpg](thumbnail.jpg) と [thumbnail_prompt.txt](thumbnail_prompt.txt)
