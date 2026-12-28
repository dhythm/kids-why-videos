# AGENTS.md

## 共通制作テクニック（グローバルスキル）

動画・MV制作の 一般的な 手順・演出・実装・検証 テクニックは、グローバルスキル **`video-craft`**
（[dhythm/video-craft-skills](https://github.com/dhythm/video-craft-skills)）を 参照する こと。

- Antigravity: `~/.gemini/config/skills/video-craft/SKILL.md`
- Claude Code: `~/.claude/skills/video-craft/SKILL.md`
- Codex / Open Agents: `~/.agents/skills/video-craft/SKILL.md`

スキルが 見つからない ときは、video-craft-skills を clone して `./install.sh` を 実行すると、
上の 各パスへ シンボリックリンクが つくられる。

```bash
git clone https://github.com/dhythm/video-craft-skills.git
cd video-craft-skills && ./install.sh
```

この リポジトリの AGENTS.md には、シリーズ 固有の ルール（コミットの まとめかた など）
だけを 書く。スキルの 内容と ぶつかる ときは、この AGENTS.md を 優先する。

## 動画づくりの はんい

- 動画を つくる ときは、YouTube 用の サムネイルを つくる ところまで やる。
  たのまれなくても、動画の 書き出しの あとに サムネイルを つくって から おわりに する。

## 絵づくりと 書き出しの めやす

- 紙芝居の ような 平らな 絵では なく、**手ざわりの ある 3Dアニメ**（いまは フェルト人形）を 基本に する。
  Three.js で かき、時間の かかる Blender は たのまれた とき だけ つかう。
- 解像度は **1920×1080** を 基本に する。きれいさは、解像度より 毛並み・輪郭・影の こまかさで 出す。
- 書き出しは **十数分** を めやすに する。大きく こえそうな ときや、解像度・容量を ふやしたい ときは、書き出す まえに 時間と 容量を つたえて えらんで もらう。
- 時間を へらす ために、見た目を 粗く しない。書き出す まえに、寄りの 絵を **等倍** で 見て、毛・輪郭・色の さかいめを たしかめる。
- つくりかたは `video-craft` の `references/threejs-felt-puppet-rendering.md` を 見る。

## 書き出す 動画の ファイルなまえ

- さいごに つくる 動画ファイルは、YouTube に アップロード した ときの ページの なまえに なる。
  だから `ame.mp4` / `udon.mp4` の ような ディレクトリの なまえ では なく、
  **台本の タイトルと 一字一句 おなじ なまえ** に する。
  れい：`videos/udon/out/うどんは なんで のびるの？.mp4`
- `npm run render` の 出力先が `out/<なまえ>.mp4` の ままなら、書き出しの あとに
  `\mv -f` で タイトルの なまえに かえる（または render の 出力先を タイトルの なまえに する）。
- `out/` は `.gitignore` で 外して ある ので、この ファイルは コミット しない。

## サムネイル

サムネイルは GPT Image gen（Codex の 内蔵 `image_gen`）で つくる。SVG の `Thumbnail` だけで すませない。

### だれが どう つくるか

- **Codex が 作業する とき**：じぶんの 内蔵 `image_gen` を そのまま つかう。
  ほかの エージェントや CLI、API キーの いる スクリプトに たのまない。
- **Claude が 作業する とき**：Codex CLI（`codex exec`）を よびだして、Codex の 内蔵 `image_gen` に つくらせる。
  `OPENAI_API_KEY` は いらない（Codex の ログインを つかう）。

### おく ファイル（`videos/<なまえ>/`）

- `thumbnail.jpg` — YouTube アップロード用（1280×720）。コミットする 画像は これだけ
- `thumbnail_prompt.txt` — 生成方法、画風の 参照、プロンプト（調整した ときは その プロンプトも）

生成した ままの PNG（1個 約2MB）は リポジトリに 入れない。JPG に 変換したら 消す（`.gitignore` で `videos/*/thumbnail*.png` を 外して ある）。
もとの PNG が いる ときは `~/.codex/generated_images/` から とる。

README の サムネイルの 行も あわせて なおす。

### プロンプトの きまり

- 16:9 の よこなが。タイトルは 上半分に 2行、ふとい まるい ひらがな、白い ふちどり。
  文字は 台本の タイトルと 一字一句 おなじに して、ほかの 文字は 入れない。
- 画風は、まえの 動画の `thumbnail.jpg` を 参照画像に して そろえる（あたたかい ガッシュの えほん風）。
- 下半分に、こどもと その 動画の しゅやくを 大きく。スマホの 小さい 表示でも わかる ように する。
- できあがったら 画像を ひらいて、タイトルの 誤字・文字の 見切れ・手や 顔の くずれを たしかめる。
  だめなら プロンプトを なおして つくりなおす。

### Claude から Codex CLI を よぶ 手順

```bash
# プロンプトは ファイルに 書き、標準入力で わたす（さいごの「-」が 標準入力の しるし）
{ printf '%s\n\n' "Use the built-in image_gen tool exactly once to generate one image from the following prompt, passing the prompt as written. Do not write or edit any files and do not run shell commands. After it is generated, reply with only the saved file path."; cat prompt.txt; } \
  | codex exec --skip-git-repo-check -s read-only -i ../hanakuso/thumbnail.jpg - 2>&1 | tail -15

# 画像は ~/.codex/generated_images/ に できる。そこから じかに JPG に する（PNG は リポジトリに おかない）
ffmpeg -v error -y -i ~/.codex/generated_images/<セッション>/<ファイル>.png \
  -vf "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720" -q:v 2 thumbnail.jpg
```

生成は 1〜3分 かかる。タイムアウトは 長め（10分）に する。

### とまらない ための 注意

- **上書きの 確認で とまる**：この 環境の `cp` / `mv` / `rm` は、上書き・削除の まえに 確認を きいて くる ことが ある。
  エージェントは 答えられないので、そこで ずっと とまる。
  `\cp -f` / `\mv -f` / `\rm -f` の ように、エイリアスを さけて 強制の オプションを つける。
  ffmpeg には `-y` を つける。いらない コピーは そもそも 書かない。
- **`-i` が プロンプトを のみこむ**：`codex exec -i <画像> "プロンプト"` と 書くと、`-i` は 複数の ファイルを とるので、
  プロンプトまで 画像の パスと して よまれ、「No prompt provided via stdin」で 失敗する。
  プロンプトは 上の ように 標準入力で わたし、引数の さいごに `-` を おく。
- **入力まちに しない**：対話に なりうる コマンドは、標準入力を つないだ ままに しない。
  Codex に プロンプトを わたす とき いがいは `< /dev/null` を つける。
- **1分 たっても 出力が ない とき**：まつ まえに 出力を よんで、確認の 質問で とまって いないか たしかめる。
  とまって いたら 止めて、原因を なおして から やりなおす。
- **Codex に リポジトリを さわらせない**：`-s read-only` で よび、ファイルの コピーや 変換は よんだ がわで やる。

## YouTube への 投稿

- この リポジトリの 動画を YouTube に アップロード する ときは、**かならず「子ども向け」に する**。
  `youtube-upload` スキルの `upload` には、いつも `--made-for-kids yes` を つける
  （つけないと 申告されず、「子ども向けでは ない」あつかいに なる）。
- `--execute` の まえの プレビューで `selfDeclaredMadeForKids` が `true` に なって いる こと、
  アップロードの あとの `status` で `madeForKids` が `true` に なって いる ことを たしかめる。

## コミット

- 動画（`videos/<なまえ>/`）を コミット する ときは、その ディレクトリの 未コミット ファイルを ぜんぶ ふくめる。
  サムネイル（`thumbnail.jpg` / `thumbnail_prompt.txt` など）のように、
  べつの インスタンス（べつの セッション・エージェント）や ユーザーが つくった ファイルでも、
  おなじ 動画の ディレクトリに あれば いっしょに コミット する。
- べつの 動画の ディレクトリに ある 未コミット ファイルは、たのまれて いなければ ふくめない。

## 反映の しかた

- この リポジトリでは **PR を つくらない**。ユーザーが 確認して「反映して」と 言ったら、`origin/main` に じかに push する。
- 確認や 指示が ない うちは push しない。
- push の まえに `origin/main` の さいしんと 合わせて、`npm test` が 通る ことを たしかめる。強制 push は しない。
