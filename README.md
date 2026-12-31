# eris-phaser

**Phaser 4 (v4.3.0) 互換の 2D ゲームエンジンを、100% 純 ErisScript（C コード・`unsafe` ゼロ）で [`eris-wgpu`](https://github.com/ErisScript/eris-wgpu)（WebGPU / `wgpu-native`）上に移植したライブラリです。**

![eris-phaser Phaser 4 Showcase rendered on Vulkan](docs/images/phaser4_showcase.png)

## 特長（Phaser 4 対応機能）

| サブシステム | 内容 |
| --- | --- |
| **Render Nodes** | `RenderNodeManager`・`defaultRenderNodes` / `customRenderNodes`・カスタムレンダーノード登録 |
| **6 モード Tint** | `MULTIPLY` / `FILL` / `ADD` / `SCREEN` / `OVERLAY` / `HARD_LIGHT`（実 WGSL シェーダ） |
| **Unified Filters** | `internal` / `external` フィルタリスト（`Blur` / `Glow` / `Bloom` / `ColorMatrix` / `Vignette` / `Pixelate` / `Quantize` / `GradientMap` / `Mask` / `Wipe` / `Blend` / `Shadow`） |
| **Lighting & Cone Lights** | `LightsManager` / `Light` / `addConeLight()`（z 高さ減衰＋スムーズコーン減衰） |
| **SpriteGPULayer** | 大量スプライトを **1 回の GPU draw call** で描画（テストで 150 体 = 1 draw call 検証済み） |
| **TilemapGPULayer** | タイルマップ全体を **1 枚のクアッド（1 draw call）** で描画（テストで 240 タイル = 1 draw call 検証済み） |
| **Gradient & Noise** | `LINEAR` / `BILINEAR` / `RADIAL` / `CONIC_SYMMETRIC` グラデーション、`VALUE` / `SIMPLEX_2D` / `CELL_2D`（Voronoi）GPU ノイズ |
| **PCT Atlas & Textures** | Phaser 4 Compact Texture (PCT) アトラスパーサ、SpriteSheet、手続きテクスチャ、純 ErisScript PNG 保存/読込 |
| **Shader / TileSprite / NineSlice** | `ShaderQuadConfig` カスタム WGSL、`TileSprite` アトラス＋`tileRotation`、`NineSlice` `tileX` / `tileY`、`Rectangle.setRounded()` |
| **Arcade Physics** | 重力・速度・加速度・ドラッグ・バウンス・ワールド境界・`collider` / `overlap`・`collideWithTilemapLayer` |
| **Scene / Camera / Tweens** | `SceneManager`、カメラ追従/ズーム/`fade`/`flash`/`shake`/`pan`/`zoomTo`/カメラフィルタ、`Tween` / `Timeline` / イージング 15 種 |
| **Input / Time / Audio / Actions** | キーボード・ポインタヒットテスト、`Clock.delayedCall`、16-bit PCM WAV 合成、`addEffectBloom` / `addEffectShine` / `addMaskShape` |
| **Math / Geom / Color** | `TAU` (`PI * 2`)、`Vector2`/`3`/`4`、`Matrix2D`、`Color`、`Geom` 交差判定、`RandomDataGenerator` |

## インストール

```toml
# eris.toml
[dependencies]
eris-phaser = "0.1.0"
eris-wgpu = "0.3.0"
```

```bash
eris install
WGPU_PKG_DIR="${ERIS_HOME:-$HOME/.eris}/store/registry/eris-wgpu-0.3.0"
bash "$WGPU_PKG_DIR/scripts/fetch-prebuilt.sh"
```

## クイックスタート

```ts
import {
  GameConfig,
  Game,
  Scene,
  GRADIENT_LINEAR,
  NOISE_SIMPLEX_2D,
  TINT_ADD,
  Tileset,
  createTilemapFrom2D,
  addEffectBloom,
  colorFromHex,
} from "eris-phaser";

const cfg = new GameConfig(800, 512);
cfg.title = "My Phaser 4 Game";
cfg.gravityY = 620.0;

const game = new Game(cfg);
const s = game.createScene("main");

// 1. Gradient Sky
const sky = s.add.gradient(400.0, 256.0, 800.0, 512.0, GRADIENT_LINEAR);
const skyG = sky.gradient;
if (skyG !== null) {
  skyG.setStops4(0x060918, 0x111a3e, 0x261f52, 0x4c2052);
}

// 2. Single-quad TilemapGPULayer & SpriteGPULayer
game.textures.createSolidHex("tiles", 32, 32, 0x22d3ee);
const map = createTilemapFrom2D([[0, 0, 1, 1]], 32, 32);
const tileset = new Tileset("main", "tiles", 32, 32, 1);
const mapLayer = map.createGPULayer(s.add, tileset, 0.0, 400.0);
mapLayer.setLighting(true);

// 3. Lighting + Cone Light + Unified Filters
s.lights.enable().setAmbientColor(0x445577);
s.lights.addConeLight(100.0, 320.0, 300.0, 0xfff3c4, 1.8, 0.2, 0.25, 0.55);
s.cameras.main.filters.addVignette(0.55, 0.45);

game.scene.start("main");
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
```

最新テスト結果（Linux x64 / Vulkan `llvmpipe`）: **61 passed, 0 failed**

## ディレクトリ構成

- `src/math.ers` — `TAU`・`Vector2/3/4`・`Matrix2D`・`Color`・`Geom`・`Easing`・`RandomDataGenerator`
- `src/events.ers` — `EventEmitter`・型付き `DataManager`
- `src/textures.ers` — `TextureManager`・`Texture`・`Frame`・Phaser 4 PCT Atlas パーサ
- `src/animations.ers` — `AnimationManager`・`Animation`・`AnimationState`
- `src/render_nodes.ers` — `RenderNodeManager`・6 モード Tint・`FilterList`・`LightsManager`・13 本の WGSL シェーダ
- `src/gameobjects.ers` — `GameObject`・`Group`・`GameObjectFactory`・`ArcadeBody`・Phaser 4 各種データ構造
- `src/physics.ers` — `ArcadeWorld`・`ArcadeFactory`・`ArcadeCollider`・タイルマップ衝突
- `src/cameras.ers` — `Camera`・`CameraManager`・追従/エフェクト/フィルタ
- `src/tweens.ers` — `Tween`・`Timeline`・`TweenManager`
- `src/tilemap.ers` — `Tilemap`・`Tileset`・`createGPULayer`
- `src/input_time_audio.ers` — `KeyboardPlugin`・`InputPlugin`・`Clock`・`SoundManager`（WAV 合成）・`Actions`
- `src/scene_game.ers` — `WgpuRenderer`・`Scene`・`SceneManager`・`Game`
- `src/png.ers` — 純 ErisScript PNG エンコーダ / デコーダ
- `src/lib.ers` — 公開エクスポート一式

## ライセンス

MIT
