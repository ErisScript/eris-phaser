# eris-phaser

**Phaser 4 (v4.3.0) 準拠の設計・API スタイルで、100% 純 ErisScript（C コード・`unsafe` ゼロ）により [`eris-wgpu`](https://github.com/ErisScript/eris-wgpu)（WebGPU / `wgpu-native`）上へ実装した 2D ゲームエンジンです。**

![eris-phaser v0.2.0 Vampire Survivors-style Horde Survival Showcase rendered on Vulkan](docs/images/phaser4_showcase.png)

> **ショーケース実測値**（`examples/phaser4_showcase.ers`、Linux x64 / Vulkan ソフトウェアラスタライザ `llvmpipe`、`800×512`）:
> - **ライブエンティティ総数: 1,348 体**（敵 1,000 + XP ジェム 260 + 弾 80 + 聖書オービット 8）
> - **GPU draw call: 合計 14**（敵・ジェム・弾の 3 つの `SpriteGPULayer` が各 **1 draw call**、400 タイルの `TilemapGPULayer` が **1 draw call**）
> - 60 フレーム実行時間: `6,797 ms`（`113.3 ms/frame` — CPU ソフトウェア `llvmpipe` 上。単体 `SpriteGPULayer` 1,000 スプライトは **1 draw call**）

> **「Phaser 4 準拠」について**: 本ライブラリは Phaser 4 のクラス継承型シーン（`class MyScene extends Scene`）、プラグイン構成（`this.load` / `this.add` / `this.physics` / `this.sound` / `this.scene` 等）、レンダリング概念（Render Nodes / Unified Filters / `SpriteGPULayer` / `TilemapGPULayer`）を参考に ErisScript 向けに設計したエンジンであり、JavaScript/TypeScript 版 Phaser 4 のソースコードをそのまま実行できるものではありません。

## 特長（Phaser 4 準拠サブシステム）

| サブシステム | 主なクラス / API |
| --- | --- |
| **Scene 継承 & ライフサイクル** | `class MyScene extends Scene` + `constructor() { super("key"); }`、仮想メソッド `init()` / `preload()` / `create()` / `update(time, delta)` / `shutdown()` |
| **ScenePlugin (`this.scene`)** | `start` / `launch` / `stop` / `pause` / `resume` / `restart` / `sleep` / `wake` / `switchScene` / `get` / `isActive` / `isPaused` / `isSleeping` / `isVisible` / `bringToTop` / `sendToBack` / `moveUp` / `moveDown` |
| **LoaderPlugin (`this.load`)** | `setBaseURL` / `setPath` / `setPrefix`、`image` / `spritesheet` / `atlasPCT` / `audio` (WAV) / `json` / `text` / `binary` / `wgsl` / `glsl` / `tilemapCSV` / `tilemapTiledJSON`、`start` / `reset` / `progress` / `events` |
| **CacheManager (`this.cache`)** | `json` / `text` / `binary` / `shader` / `tilemap` キャッシュの `add*` / `get*` / `has*` / `remove*` / `clearAll` |
| **DisplayList (`this.children`)** | `add` / `remove` / `removeAll` / `exists` / `getByName` / `getAll` / `bringToTop` / `sendToBack` / `moveUp` / `moveDown` / `swap` / `count` |
| **Factory / Creator (`this.add` / `this.make`)** | `image` / `sprite` / `text` / `bitmapText` / `tileSprite` / `nineSlice` / `rectangle` / `circle` / `arc` / `ellipse` / `triangle` / `line` / `star` / `polygon` / `zone` / `graphics` / `container` / `layer` / `particles` / `renderTexture` / `dynamicTexture` / `gradient` / `noise` / `spriteGPULayer` / `tilemapGPULayer` / `shader` / `captureFrame` / `stamp`（`this.make` は `DisplayList` 未登録生成） |
| **GameObject** | デフォルト引数対応、`setOrigin` / `setScale` / `setScrollFactor` / `setFillStyle` / `setStrokeStyle` / `setRounded` / `setCrop` / `toggleFlipX/Y` / `play()` / `stopAnim()` / `getBounds` / `getCenter` / 物理ショートカット（`setVelocity` / `setBounce` / `setCollideWorldBounds` / `disableBody` / `enableBody` / `refreshBody` 等） |
| **Render Nodes & Tint** | `RenderNodeManager`・`defaultRenderNodes` / `customRenderNodes`、6 モード Tint（`MULTIPLY` / `FILL` / `ADD` / `SCREEN` / `OVERLAY` / `HARD_LIGHT`） |
| **Unified Filters** | `internal` / `external` フィルタリスト（`Blur` / `Glow` / `Bloom` / `ColorMatrix` / `Vignette` / `Pixelate` / `Quantize` / `GradientMap` / `Mask` / `Wipe` / `Blend` / `Shadow`） |
| **Lighting & Cone Lights** | `LightsManager` / `Light` / `addConeLight()`（z 高さ減衰 + スムーズコーン減衰） |
| **SpriteGPULayer** | 大量スプライトを **1 回の GPU draw call** で描画（テストで **1,000 体 = 1 draw call** 検証済み） |
| **TilemapGPULayer** | タイルマップ全体を **1 枚のクアッド（1 draw call）** で描画（テストで **240 タイル = 1 draw call** 検証済み） |
| **Gradient & Noise** | `LINEAR` / `BILINEAR` / `RADIAL` / `CONIC_SYMMETRIC`、`VALUE` / `SIMPLEX_2D` / `CELL_2D`（Voronoi）GPU ノイズ |
| **Arcade Physics (`this.physics`)** | 重力・加速度・ドラッグ・バウンス・ワールド境界、`collider` / `overlap` / `colliderTilemap`（自動解決）、`moveTo` / `moveToObject` / `accelerateTo` / `velocityFromAngle` / `closest` / `furthest` / `pause` / `resume` |
| **Camera (`this.cameras`)** | 追従・`setDeadzone`・`setFollowOffset`・`ignore`・ズーム・`fadeIn`/`fadeOut`/`flash`/`shake`/`pan`/`zoomTo`/`resetFX`・カメラフィルタ |
| **Tweens / Time / Input / Scale** | `Tween` / `Timeline` / `addTo` / `pauseAll` / `resumeAll` / `killAll`、`Clock` (`paused` / `timeScale` / `addTimer` / `delayedCall`)、`KeyboardPlugin` (`addKeys` / `justDown` / `justUp`)、`ScaleManager` (`this.scale`) |
| **SoundManager (`this.sound`)** | 16-bit PCM WAV エンコード/デコード（`encodeWav16` / `decodeWav16` / `addWav`）、`play` / `pauseAll` / `resumeAll` / `stopByKey` / `stopAll` / `setRate` / `setDetune` / `loop` |
| **Math / Geom / Color / Actions** | `TAU` (`PI * 2`)、`Vector2/3/4`、`Matrix2D`、`Color`、`Geom` 交差判定、`RandomDataGenerator`、`actionGridAlign` / `actionPlaceOnCircle` / `addEffectBloom` / `addEffectShine` / `addMaskShape` |

## インストール

```toml
# eris.toml
[dependencies]
eris-phaser = "0.2.0"
eris-wgpu = "0.3.0"
```

```bash
eris install
WGPU_PKG_DIR="${ERIS_HOME:-$HOME/.eris}/store/registry/eris-wgpu-0.3.0"
bash "$WGPU_PKG_DIR/scripts/fetch-prebuilt.sh"
```

## クイックスタート（`class MyScene extends Scene`）

```ts
import { GameConfig, Game, Scene, GpuSpriteLayerData, Tileset, createTilemapFrom2D } from "eris-phaser";

class SurvivorScene extends Scene {
  constructor() {
    super("SurvivorScene");
  }

  preload(): void {
    this.load.image("hero", "assets/hero.png");
    this.load.spritesheet("enemies", "assets/enemies.png", 16, 16);
    this.load.audio("gem", "assets/gem.wav");
  }

  create(): void {
    // 1. TilemapGPULayer (1 draw call)
    const map = createTilemapFrom2D([[1, 1, 1, 1]], 32, 32);
    const tileset = new Tileset("dungeon", "hero", 32, 32, 1);
    map.createGPULayer(this.add, tileset, 0.0, 0.0).setLighting();

    // 2. SpriteGPULayer (1,000 entities in 1 draw call)
    const horde = this.add.spriteGPULayer("enemies");
    const gl = horde.gpuSprites;
    if (gl !== null) {
      const data: GpuSpriteLayerData = gl;
      for (let i = 0; i < 1000; i++) {
        data.addSimple(400.0, 256.0, 1.0, 0xffffff, 1.0);
      }
    }

    // 3. Player + Physics + Lights + Camera Filter + Sound
    const hero = this.physics.add.sprite(400.0, 256.0, "hero");
    hero.setCollideWorldBounds().setBounce(0.2);
    this.lights.enable().setAmbientColor(0x8888aa);
    this.lights.addLight(400.0, 256.0, 260.0, 0xffedd5, 1.4);
    this.cameras.main.filters.addVignette(0.55, 0.36);
    this.sound.play("gem", 0.6);
  }

  update(time: float64, delta: float64): void {
    // Per-frame AI / input / combat updates
  }
}

const cfg = new GameConfig(800, 512);
cfg.title = "My Horde Survival Game";
cfg.addScene(new SurvivorScene());

const game = new Game(cfg);
game.runHeadless(60);
game.captureScreenshot("out.png");
game.destroy();
```

## ビルド & テスト

```bash
ERIS_HOME="$HOME/.eris"
WGPU_PKG_DIR="$ERIS_HOME/store/registry/eris-wgpu-0.3.0"

eris build tests/test_phaser.ers --release \
  -I "$WGPU_PKG_DIR/native" -I "$WGPU_PKG_DIR/native/vendor" \
  -L "$WGPU_PKG_DIR/prebuilt/linux-x86_64" \
  --link eris_wgpu --link wgpu_native -o /tmp/test_phaser
LD_LIBRARY_PATH="$WGPU_PKG_DIR/prebuilt/linux-x86_64" /tmp/test_phaser

# Vampire Survivors 風ショーケース（1,348 エンティティ）
eris build examples/phaser4_showcase.ers --release \
  -I "$WGPU_PKG_DIR/native" -I "$WGPU_PKG_DIR/native/vendor" \
  -L "$WGPU_PKG_DIR/prebuilt/linux-x86_64" \
  --link eris_wgpu --link wgpu_native -o /tmp/phaser4_showcase
LD_LIBRARY_PATH="$WGPU_PKG_DIR/prebuilt/linux-x86_64" /tmp/phaser4_showcase out.png
```

最新テスト結果（Linux x64 / Vulkan `llvmpipe`）: **100 passed, 0 failed**

## ディレクトリ構成

- `src/math.ers` — `TAU`・`Vector2/3/4`・`Matrix2D`・`Color`・`Geom`・`Easing`・`RandomDataGenerator`
- `src/events.ers` — `EventEmitter`・型付き `DataManager`
- `src/textures.ers` — `TextureManager`・`Texture`・`Frame`・Phaser 4 形式 PCT Atlas パーサ
- `src/animations.ers` — `AnimationManager`・`Animation`・`AnimationState`
- `src/render_nodes.ers` — `RenderNodeManager`・6 モード Tint・`FilterList`・`LightsManager`・13 本の WGSL シェーダ
- `src/gameobjects.ers` — `GameObject`・`Group`・`DisplayList`・`GameObjectFactory` (`this.add`)・`GameObjectCreator` (`this.make`)・`ArcadeBody`
- `src/physics.ers` — `ArcadeWorld`・`ArcadeFactory`・`ArcadePhysicsPlugin`・自動タイルマップ衝突
- `src/cameras.ers` — `Camera`・`CameraManager`（追従 / deadzone / ignore / エフェクト / フィルタ）
- `src/tweens.ers` — `Tween`・`Timeline`・`TweenManager`
- `src/tilemap.ers` — `Tilemap`・`Tileset`・`createGPULayer`
- `src/input_time_audio.ers` — `KeyboardPlugin`・`InputPlugin`・`Clock`・`SoundManager`（WAV エンコード/デコード）・`Actions`
- `src/loader_cache.ers` — `CacheManager`・`LoaderPlugin`（画像/スプライトシート/PCT/WAV/JSON/Text/Binary/WGSL/CSV/Tiled JSON）
- `src/scene_game.ers` — `WgpuRenderer`・`ScaleManager`・`Scene`（継承対応）・`ScenePlugin`・`SceneManager`・`Game`
- `src/png.ers` — 純 ErisScript PNG エンコーダ / デコーダ
- `src/lib.ers` — 公開エクスポート一式

## Web 対応（WebAssembly + WebGPU / Canvas2D）

`eris-phaser` v0.3.0 は `Game.startWeb()` / `Game.stepWebFrame(deltaMs)` / `Game.stopWeb()` により、ブラウザの `requestAnimationFrame` ループでそのまま動作します。

```bash
bash scripts/build-web.sh          # -> web/survivors_demo.wasm (1,348 entities)
node web/test_web.mjs              # Node.js 自動テスト
python3 -m http.server 8080 --directory web
```

## ライセンス

MIT

### Same code on desktop and Web

`game.run()` blocks on desktop and, on the Web, registers the frame callback and returns (see `examples/web_survivors_demo.ers`).
Requires eris-wgpu 0.4.0 and ErisScript >= v1.4.3.
