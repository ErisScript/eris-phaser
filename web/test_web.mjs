import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { loadErisWgpuApp } from "./eris_wgpu_web.js";

const wasmPath = path.join(import.meta.dirname, "survivors_demo.wasm");
const bytes = fs.readFileSync(wasmPath);

const app = await loadErisWgpuApp(bytes, { preferWebGPU: false });
assert.equal(app.runtime.backend, "software");
assert.equal(Number(app.exports.web_entity_count()), 1348, "expected 1,348 live entities");

const draws0 = Number(app.step(16.666));
assert.ok(draws0 >= 3, `expected >= 3 draw calls, got ${draws0}`);
assert.ok(Number(app.exports.web_draw_calls()) >= 3);

// Move player right with KEY_RIGHT / KEY_D and render 2 more frames
app.runtime.pushEvent(1, 133, 0);
app.step(16.666);
app.runtime.pushEvent(2, 133, 0);
const draws1 = Number(app.step(16.666));
assert.ok(draws1 >= 3, `expected >= 3 draw calls on frame 3, got ${draws1}`);

console.log(`PASS eris-phaser web test: bytes=${bytes.length} entities=1348 draws=${draws1}`);
