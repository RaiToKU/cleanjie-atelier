import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MINI = path.join(ROOT, "miniprogram");
const SHARED_SOURCES = ["cleaning-content.js", "synth-audio.js", "game-core.js"];
const SKIN_ASSETS = ["skin-nose.jpg", "skin-cheek.jpg", "skin-forehead.jpg", "skin-back.jpg"];
const FX_ASSETS = [
  "strand-blackhead.png",
  "strand-deep.png",
  "strand-deep-outer.png",
  "strand-pimple.png",
  "strand-whitehead.png",
  "strand-milia.png",
  "strand-sebum.png",
  "strand-glitter.png",
  "strand-hair.png"
];

function copyChecked(source, target) {
  if (!fs.existsSync(source)) {
    throw new Error("缺少同步源文件：" + source);
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
  return fs.statSync(target).size;
}

const copied = [];
for (const file of SHARED_SOURCES) {
  const target = path.join(MINI, "shared", file);
  const size = copyChecked(path.join(ROOT, "shared", file), target);
  copied.push({ file: "shared/" + file, size });
}

for (const file of SKIN_ASSETS.concat(FX_ASSETS)) {
  const publicSource = path.join(ROOT, "public", "assets", file);
  const source = fs.existsSync(publicSource) ? publicSource : path.join(ROOT, "assets", file);
  const target = path.join(MINI, "assets", file);
  const size = copyChecked(source, target);
  copied.push({ file: "assets/" + file, size });
}

const total = copied.reduce((sum, item) => sum + item.size, 0);
console.log("已同步 " + copied.length + " 个文件到 miniprogram/，共 " + (total / 1024).toFixed(1) + " KB");
for (const item of copied) {
  console.log("  " + item.file + "  " + (item.size / 1024).toFixed(1) + " KB");
}
