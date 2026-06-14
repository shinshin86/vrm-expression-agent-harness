# VRM Expression Agent Harness

![VRM Expression Agent Harness demo](docs/assets/vrm-expression-demo-logo.jpg)

Codex や Claude Code にVRMの中身を調べてもらいながら、モデルごとに表情を拡張していくためのリポジトリです。

このリポジトリは、VRMをまとめて自動変換するツールではありません。VRMは同じ形式のファイルでも、モデルによって顔メッシュの作り、モーフ名、既存表情、左右の向き、ライセンス、表情の品質がかなり違います。

そのため、このリポジトリでは「この処理を流せば必ず変換できる」というプログラムを用意するのではなく、AIエージェントが次の流れで作業できるようにしています。

1. 元のVRMを壊さずに調べる
2. 使えそうな既存モーフを見つける
3. 追加できる表情と、材料不足で難しい表情を分ける
4. そのモデル専用の変換スクリプトを書く
5. 生成したVRMが壊れていないか検証する
6. WebUIで実際の見た目を確認する
7. セルフレビューを繰り返して、必要なら作り直す

## 想定している使い方

自分のVRMに対して、AITuber用途でコードから動かしやすい表情を増やしたいときに使います。

たとえば、次のような表情名で呼べるようにすることを目指します。

- 感情表情: `happy`, `angry`, `sad`, `relaxed`, `surprised`
- リップシンク: `aa`, `ih`, `ou`, `ee`, `oh`
- まばたき: `blink`, `blinkLeft`, `blinkRight`
- 部位別の制御: `jawOpen`, `mouthSmileLeft/Right`, `eyeWideLeft/Right`, `browInnerUp` など

ただし、元のVRMに材料となるモーフやジオメトリがない表情は、無理に作らせません。その場合は `unsupported` として、できない理由を記録します。

## すぐに試す手順

### 1. リポジトリをクローンする

```sh
git clone <this-repo-url>
cd vrm-expression-agent-harness
```

### 2. 自分のVRMをローカルの作業フォルダに置く

VRMファイルは公開リポジトリにコミットしないでください。

```sh
mkdir -p workspaces/my-model/input
cp /path/to/your-avatar.vrm workspaces/my-model/input/avatar.vrm
```

### 3. Codex または Claude Code に依頼する

このリポジトリを開いた状態で、次のプロンプトを貼り付けてください。

```text
You are working inside the VRM Expression Agent Harness repository.
Read AGENTS.md first, then follow docs/agent-operating-manual.md exactly.
Also read docs/success-contract.md and harness/self-review-loop.md.

Target VRM:
workspaces/my-model/input/avatar.vrm

Goal:
Create an AITuber-friendly extended VRM with code-addressable expressions.

Required workflow:
- inspect the VRM without mutating it,
- identify VRM version, license metadata, face mesh, existing expression clips, and morph target names,
- classify desired expressions as already_available, aliasable, derivable, or unsupported,
- write a model-specific script only after inspection,
- derive new morphs only from existing morph target deltas and vertex positions,
- never overwrite the input VRM,
- verify GLB/VRM structure,
- generate an expression manifest,
- run at least three self-review passes using harness/self-review-loop.md,
- prepare the output so I can load it in webui/ and inspect all expressions,
- evaluate the result with the event-driven WebUI, not only with raw sliders,
- make the WebUI buttons `happy`, `angry`, `sad`, `relaxed`, `surprised`, `困り顔`, `ドヤ顔`, `ウインク`, `ぎょっ`, and the one-shot motions `笑い`, `ぷんぷん`, `うるうる` look natural when the model supports them,
- document recommended preset intensities and any one-shot motion recipes in EXPRESSIONS.md,
- lower recommended intensities or mark expressions as experimental/unsupported if they look too strong or broken in WebUI,
- assume webui/public/idle_loop.vrma is used for the preview and check the face and upper-body framing with that idle motion.

Expected outputs under workspaces/my-model/output/:
- avatar_extended.vrm
- EXPRESSIONS.md
- INSPECTION.md
- PLAN.md
- VERIFY.md
- SELF_REVIEW.md
- scripts used for this specific model
- preset and motion notes in EXPRESSIONS.md
```

### 4. WebUIで見た目を確認する

AIエージェントが `workspaces/my-model/output/avatar_extended.vrm` を生成したら、ローカルWebUIで確認します。

```sh
cd webui
npm install
npm run dev
```

表示されたViteのURLを開き、ファイルピッカーまたは `?model=/models/avatar_extended.vrm` で生成済みVRMを読み込んでください。デフォルト画面は、元のデモに近い `emote`、`gesture`、`speak`、ワンショットアニメのイベント操作UIです。細かい確認が必要な場合だけ、QA用の表情スライダーを開いてください。

WebUIには、プレビュー時に腕が広がったポーズのままになりにくいよう、待機モーション用の `idle_loop.vrma` を同梱しています。このファイルは pixiv の ChatVRM 由来のMITライセンス配布物です。詳細は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を確認してください。

## リポジトリ構成

```text
AGENTS.md                         AIエージェント向け基本ルール
README.md                         英語README
README.ja.md                      日本語README
docs/                             詳細手順、成功条件、公開時の注意、WebUI説明
docs/prompts/                     Codex / Claude Code 用プロンプト
harness/                          チェックリスト、セルフレビュー、完了条件
templates/                        INSPECTION / PLAN / EXPRESSIONS などのテンプレート
webui/                            ローカル確認用WebUI
THIRD_PARTY_NOTICES.md            同梱している第三者配布物の表記
```

## このリポジトリの考え方

このリポジトリの目的は、変換処理を一つに決め打ちすることではありません。VRMごとに中身を確認しながら、AIエージェントが安全に判断して作業できるようにすることです。

モデルによって、作れる表情と作れない表情は変わります。だからエージェントには、まず内部構造を調べさせ、そのモデルに合った計画とスクリプトを作らせます。

もし表情の見た目が弱い場合は、次のどれかを選ばせます。

- 導出方法を改善する
- 推奨intensityを低めにする
- VRMに焼き込まず、WebUIやランタイム側の合成レシピとして扱う
- 無理に入れず、未対応として明記する

## 公開時の注意

以下はコミットしないでください。

- ユーザー所有のVRM / VRMA / GLB / GLTF
- 生成済みVRM
- 生のAIエージェント会話ログ
- ローカル絶対パス
- ユーザー名やセッションID
- 非公開情報を含むスクリーンショット

生成されたVRMは、元モデルのライセンスを引き継ぎます。元モデルが再配布禁止の場合、生成したVRMも公開しないでください。
