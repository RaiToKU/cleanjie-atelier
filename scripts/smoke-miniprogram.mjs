import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MINI = path.join(ROOT, "miniprogram");
const moduleCache = new Map();

function resolveLocal(fromFile, request) {
  let target = path.resolve(path.dirname(fromFile), request);
  if (!fs.existsSync(target) && fs.existsSync(target + ".js")) target += ".js";
  if (!fs.existsSync(target) && fs.existsSync(path.join(target, "index.js"))) {
    target = path.join(target, "index.js");
  }
  if (!fs.existsSync(target)) throw new Error("无法解析模块 " + request + "（来自 " + fromFile + "）");
  return target;
}

function loadCommonJs(filePath) {
  const resolved = path.resolve(filePath);
  if (moduleCache.has(resolved)) return moduleCache.get(resolved).exports;
  const module = { exports: {} };
  moduleCache.set(resolved, module);
  const code = fs.readFileSync(resolved, "utf8");
  const localRequire = (request) => loadCommonJs(resolveLocal(resolved, request));
  const wrapper = vm.runInThisContext(
    "(function (require, module, exports, __filename, __dirname) {\n" + code + "\n})",
    { filename: resolved }
  );
  wrapper(localRequire, module, module.exports, resolved, path.dirname(resolved));
  return module.exports;
}

function createFakeCanvas() {
  const gradient = {
    addColorStop: function () {}
  };
  const contextTarget = {
    measureText: function (value) {
      return { width: String(value).length * 10 };
    },
    createLinearGradient: function () {
      return gradient;
    },
    createRadialGradient: function () {
      return gradient;
    }
  };
  const context = new Proxy(contextTarget, {
    get: function (target, property) {
      if (property in target) return target[property];
      if (typeof property === "symbol") return undefined;
      return function () {};
    }
  });
  const canvas = {
    width: 0,
    height: 0,
    _raf: null,
    _rafId: 0,
    getContext: function () {
      return context;
    },
    createImage: function () {
      return {
        complete: true,
        width: 1200,
        height: 1200,
        naturalWidth: 1200,
        naturalHeight: 1200,
        onload: null,
        onerror: null,
        set src(value) {
          this._src = value;
          if (typeof this.onload === "function") this.onload();
        },
        get src() {
          return this._src;
        }
      };
    },
    requestAnimationFrame: function (callback) {
      this._raf = callback;
      this._rafId += 1;
      return this._rafId;
    },
    cancelAnimationFrame: function () {
      this._raf = null;
    }
  };
  return canvas;
}

function createHarness() {
  const canvas = createFakeCanvas();
  const storage = new Map();
  const storageWrites = [];
  const vibrations = [];
  const pageDefinitions = [];
  let appDefinition = null;

  const query = {
    in: function () {
      return this;
    },
    select: function () {
      return this;
    },
    fields: function () {
      return this;
    },
    exec: function (callback) {
      callback([
        {
          node: canvas,
          width: 390,
          height: 844,
          left: 0,
          top: 0,
          right: 390,
          bottom: 844
        }
      ]);
    }
  };

  globalThis.wx = {
    getWindowInfo: function () {
      return {
        windowWidth: 390,
        windowHeight: 844,
        screenHeight: 844,
        pixelRatio: 2,
        statusBarHeight: 47,
        safeArea: { top: 47, bottom: 810, left: 0, right: 390, width: 390, height: 763 }
      };
    },
    getStorageSync: function (key) {
      return storage.get(key) || "";
    },
    setStorageSync: function (key, value) {
      storage.set(key, value);
      storageWrites.push({ key: key, value: value });
    },
    createSelectorQuery: function () {
      return Object.create(query);
    },
    createWebAudioContext: function () {
      return null;
    },
    vibrateShort: function (options) {
      vibrations.push(options);
    }
  };
  globalThis.App = function (definition) {
    appDefinition = definition;
  };
  globalThis.Page = function (definition) {
    pageDefinitions.push(definition);
  };

  return {
    canvas: canvas,
    storageWrites: storageWrites,
    vibrations: vibrations,
    getAppDefinition: function () {
      return appDefinition;
    },
    getPageDefinition: function () {
      return pageDefinitions[0];
    }
  };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const harness = createHarness();
loadCommonJs(path.join(MINI, "app.js"));
loadCommonJs(path.join(MINI, "pages", "index", "index.js"));

assert(harness.getAppDefinition(), "app.js 未注册 App");
const definition = harness.getPageDefinition();
assert(definition, "index.js 未注册 Page");

const instance = Object.assign({}, definition, {
  data: Object.assign({}, definition.data),
  setData: function (next, callback) {
    Object.assign(this.data, next);
    if (typeof callback === "function") callback();
  }
});

instance.onLoad();
instance.onShow();
instance.onReady();
assert(instance.data.ready === true && instance.data.error === "", "小程序首屏未就绪：" + instance.data.error);
assert(instance._game, "游戏实例未创建");
assert(harness.canvas.width === 780 && harness.canvas.height === 1688, "Canvas 物理分辨率未按 DPR 设置");
assert(typeof harness.canvas._raf === "function", "Canvas 动画循环未启动");

function state() {
  return instance._game.getTextState();
}

function tap(x, y) {
  const touch = { identifier: 7, clientX: x, clientY: y };
  instance.onTouchStart({ changedTouches: [touch], touches: [touch] });
  instance.onTouchEnd({ changedTouches: [touch], touches: [] });
  instance._game.advanceTime(32);
}

function tapHit(id) {
  const current = state();
  const hit = current.hits.find((item) => item.id === id);
  assert(hit, "小程序状态缺少点击项 " + id);
  tap(hit.cx, hit.cy);
}

let current = state();
assert(current.screen === "home", "小程序初始页不是首页");
assert(current.view.w === 390 && current.view.h === 844, "小程序画布逻辑尺寸异常");
assert(current.view.dpr === 2, "小程序 DPR 信息未传入引擎");

tapHit("home-start");
current = state();
assert(current.modal === "pick", "触摸开始清洁未打开选客面板");
tapHit("pick-tab-amount");
tapHit("pick-amount-many");
current = state();
assert(current.homeAmount === "many", "小程序数量切换未生效");
tapHit("pick-start");
current = state();
assert(current.screen === "play" && current.modal === "tutorial", "触摸开始护理未进入首局教学");

tapHit("tutorial-next");
current = state();
assert(current.modal === "tutorial", "第一步教学未保持打开");
tapHit("tutorial-next");
tapHit("tutorial-close");
current = state();
assert(current.modal === null && current.run && current.run.phase === 0, "触摸关闭教学失败");
assert(current.run.total === 9, "数量倍率未应用到首局（6 颗加量应约 9 颗），实际 " + current.run.total);
assert(harness.storageWrites.length > 0, "本地存档未写入 wx storage");
const saved = JSON.parse(harness.storageWrites[harness.storageWrites.length - 1].value);
assert(saved.profile.tutorialSeen === true, "存档未记录教学状态");

const spot = current.run.spots[0];
const startTouch = { identifier: 9, clientX: spot.x, clientY: spot.y };
instance.onTouchStart({ changedTouches: [startTouch], touches: [startTouch] });
instance._game.advanceTime(1200);
const movedTouch = { identifier: 9, clientX: spot.x + 8, clientY: spot.y + 4 };
instance.onTouchMove({ changedTouches: [movedTouch], touches: [movedTouch] });
instance.onTouchEnd({ changedTouches: [movedTouch], touches: [] });
current = state();
assert(current.run.softened >= 1, "触摸热敷未软化角栓");

instance.onHide();
assert(instance._running === false && harness.canvas._raf === null, "onHide 未停止动画循环");
instance.onShow();
assert(instance._running === true && typeof harness.canvas._raf === "function", "onShow 未恢复动画循环");
assert(harness.canvas.width === 780 && harness.canvas.height === 1688, "onShow 后画布尺寸被重置");

const frame = harness.canvas._raf;
harness.canvas._raf = null;
frame(Date.now() + 16);
assert(typeof harness.canvas._raf === "function", "动画帧未继续调度");

instance.onUnload();
assert(instance._running === false, "onUnload 未停止动画循环");

console.log("PASS 小程序入口与共享引擎冒烟测试");
console.log("  Canvas 物理尺寸 780×1688（390×844 @2x）");
console.log("  已覆盖：require 加载、触摸首局/教学/热敷、本地存档、隐藏恢复与卸载");
