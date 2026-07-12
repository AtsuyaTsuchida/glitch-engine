# GLITCH ENGINE

[English](#english) | [日本語](#日本語)

---

## English

An Electron desktop app that applies **audio-reactive glitch and color FX** to a video.
The image pipeline is a WebGL2 fragment-shader chain; the analysis is Web Audio. You can render the processed result out to WebM.

### Run (development)
```sh
cd ~/dev/glitch-engine
npm install
npm start          # electron .
```

### Build (macOS, arm64)
```sh
npm run dist       # → dist/  (electron-builder)
```

### Features
- Load a video file, drive glitch / RGB-split / color FX from the audio spectrum in real time.
- WebGL2 shader stack for the effects, Web Audio `AnalyserNode` for the reactive envelope.
- Bundled `ffmpeg-static` for WebM export.

### Structure
- `index.html` — the whole app (WebGL2 shaders + Web Audio).
- `main.js` / `preload.js` — Electron shell.
- `package.json` — scripts and electron-builder config.

> `node_modules/` is git-ignored; run `npm install` to restore it.

---

## 日本語

動画に**音声反応のグリッチ／カラーFX**をかける Electron デスクトップアプリ。
映像処理は WebGL2 フラグメントシェーダーのチェーン、解析は Web Audio。処理結果は WebM に書き出せる。

### 起動（開発）
```sh
cd ~/dev/glitch-engine
npm install
npm start          # electron .
```

### ビルド（macOS arm64）
```sh
npm run dist       # → dist/  （electron-builder）
```

### 特徴
- 動画を読み込み、音声スペクトルからグリッチ／RGBずらし／カラーFX をリアルタイム駆動。
- エフェクトは WebGL2 シェーダースタック、反応エンベロープは Web Audio `AnalyserNode`。
- WebM 書き出し用に `ffmpeg-static` を同梱。

### 構成
- `index.html` — アプリ本体（WebGL2 シェーダー＋Web Audio）。
- `main.js` / `preload.js` — Electron シェル。
- `package.json` — スクリプトと electron-builder 設定。

> `node_modules/` は git 管理外。`npm install` で復元してください。
