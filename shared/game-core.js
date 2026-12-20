(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./cleaning-content.js"));
  } else {
    root.CleaningAtelier = factory(root.CleaningContent);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (C) {
  const PROFILE_SLOT = "cleanjie-atelier-profile-v1";
  const GRID_COLS = 7;
  const GRID_ROWS = 9;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    const p = 1 - clamp(t, 0, 1);
    return 1 - p * p * p;
  }

  function easeInOutQuad(t) {
    const v = clamp(t, 0, 1);
    return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
  }

  function hashString(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seed) {
    let value = seed >>> 0;
    return function () {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dateKey(date) {
    const value = date || new Date();
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function parseDateKey(key) {
    if (!key) return null;
    const parts = key.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function dayDiff(nextKey, previousKey) {
    const next = parseDateKey(nextKey);
    const previous = parseDateKey(previousKey);
    if (!next || !previous) return 999;
    return Math.round((next.getTime() - previous.getTime()) / 86400000);
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds || 0));
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return minutes > 0 ? minutes + "分" + rest + "秒" : rest + "秒";
  }

  function formatClock(seconds) {
    const total = Math.max(0, Math.floor(seconds || 0));
    return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
  }

  function rgba(hex, alpha) {
    const value = String(hex || "").replace("#", "");
    if (value.length < 6) return "rgba(0,0,0," + alpha + ")";
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
  }

  function mixHex(a, b, t) {
    function parts(hex) {
      const value = hex.replace("#", "");
      return [
        parseInt(value.slice(0, 2), 16),
        parseInt(value.slice(2, 4), 16),
        parseInt(value.slice(4, 6), 16)
      ];
    }
    const pa = parts(a);
    const pb = parts(b);
    const result = pa.map(function (value, index) {
      return Math.round(lerp(value, pb[index], clamp(t, 0, 1)));
    });
    return "#" + result.map(function (value) { return pad(value.toString(16)); }).join("");
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  const PAPER_DOTS = (function () {
    const rng = seededRandom(20261220);
    const dots = [];
    for (let i = 0; i < 42; i += 1) {
      dots.push({
        x: rng(),
        y: rng(),
        r: 0.55 + rng() * 1.25,
        alpha: 0.014 + rng() * 0.022
      });
    }
    return dots;
  })();

  function rrPath(context, x, y, width, height, radius) {
    const r = Math.max(0, Math.min(radius || 0, Math.abs(width) / 2, Math.abs(height) / 2));
    context.beginPath();
    context.moveTo(x + r, y);
    context.lineTo(x + width - r, y);
    context.quadraticCurveTo(x + width, y, x + width, y + r);
    context.lineTo(x + width, y + height - r);
    context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    context.lineTo(x + r, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.closePath();
  }

  function starPath(context, cx, cy, outer, inner, points, rotation) {
    const count = points || 5;
    const start = rotation == null ? -Math.PI / 2 : rotation;
    context.beginPath();
    for (let i = 0; i < count * 2; i += 1) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = start + (i * Math.PI) / count;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
  }

  function createGame(options) {
    const opts = options || {};
    const canvas = opts.canvas;
    const ctx = opts.ctx || (canvas && canvas.getContext("2d"));
    if (!ctx) throw new Error("A 2D canvas context is required");

    const storage = opts.storage || {
      get: function () { return null; },
      set: function () {}
    };
    const audio = opts.audio || {
      play: function () {},
      unlock: function () {},
      setMuted: function () {}
    };
    const haptics = opts.haptics || function () {};
    const imageFactory = opts.imageFactory || function () {
      return new Image();
    };
    const assetBase = opts.assetBase || "/assets/";
    const manualTime = !!opts.manualTime;
    const onState = typeof opts.onState === "function" ? opts.onState : function () {};

    const images = {};
    const view = {
      w: 430,
      h: 858,
      dpr: 1,
      safeTop: 10,
      safeBottom: 10,
      u: 1,
      compact: false
    };
    const hand = {
      x: 0,
      y: 0,
      lastX: 0,
      lastY: 0,
      vx: 0,
      vy: 0,
      down: false,
      seen: false,
      startX: 0,
      startY: 0,
      moved: false
    };

    let save = null;
    let run = null;
    let hits = [];
    let hitCounter = 0;
    let down = null;
    let ui = null;
    let time = 0;
    let emitTimer = 0;
    let stateDirty = true;
    let drawCache = null;

    function defaultSave() {
      return {
        version: 1,
        profile: {
          name: "小澄",
          coins: 180,
          xp: 0,
          streak: 1,
          lastVisit: "",
          dailyStreak: 0,
          lastDailyDate: "",
          dailyRewardDate: "",
          totalSpots: 0,
          totalCleared: 0,
          totalSeconds: 0,
          bestCombo: 0,
          perfectCount: 0,
          zenCount: 0,
          lastZenScene: "nose",
          tutorialSeen: false,
          cases: {},
          album: {},
          achievements: {},
          upgrades: { warmth: 0, comfort: 0, membrane: 0, calm: 0 },
          themes: ["ivory"],
          theme: "ivory",
          settings: { sound: true, haptics: true }
        }
      };
    }

    function hydrateSave(raw) {
      const fresh = defaultSave();
      if (!raw || typeof raw !== "object") return fresh;
      const profile = raw.profile || {};
      fresh.profile = Object.assign(fresh.profile, profile);
      fresh.profile.cases = Object.assign({}, profile.cases || {});
      const validAlbum = {};
      Object.keys(profile.album || {}).forEach(function (id) {
        if (C.SPECIMENS.some(function (item) { return item.id === id; })) {
          validAlbum[id] = profile.album[id];
        }
      });
      fresh.profile.album = validAlbum;
      fresh.profile.achievements = Object.assign({}, profile.achievements || {});
      fresh.profile.upgrades = Object.assign({ warmth: 0, comfort: 0, membrane: 0, calm: 0 }, profile.upgrades || {});
      fresh.profile.settings = Object.assign({ sound: true, haptics: true }, profile.settings || {});
      fresh.profile.themes = Array.isArray(profile.themes) && profile.themes.length ? profile.themes.slice() : ["ivory"];
      if (!fresh.profile.themes.includes(fresh.profile.theme)) fresh.profile.theme = "ivory";
      return fresh;
    }

    function loadSave() {
      let raw = null;
      try {
        raw = opts.fresh ? null : storage.get(PROFILE_SLOT);
        if (typeof raw === "string") raw = JSON.parse(raw);
      } catch (error) {
        raw = null;
      }
      const loaded = hydrateSave(raw);
      const today = dateKey();
      const profile = loaded.profile;
      let checkin = 0;
      if (profile.lastVisit !== today) {
        const gap = profile.lastVisit ? dayDiff(today, profile.lastVisit) : 999;
        profile.streak = gap === 1 ? Math.max(1, profile.streak || 1) + 1 : 1;
        profile.lastVisit = today;
        profile.coins += 20;
        checkin = 20;
      }
      save = loaded;
      return checkin;
    }

    function commit() {
      stateDirty = true;
      try {
        storage.set(PROFILE_SLOT, deepClone(save));
      } catch (error) {
        return;
      }
    }

    function theme() {
      return C.THEMES[save.profile.theme] || C.THEMES.ivory;
    }

    function defaultUi() {
      return {
        screen: "home",
        previousScreen: "home",
        modal: null,
        scrollY: 0,
        maxScroll: 0,
        contentTop: 0,
        contentBottom: 0,
        caseFilter: "全部",
        toast: null,
        toastLife: 0,
        result: null,
        resultAge: 0,
        pauseReturnTo: "home",
        tutorialStep: 0,
        modalAge: 0,
        lastResultUnlock: false
      };
    }

    function init() {
      const checkin = loadSave();
      ui = defaultUi();
      audio.setMuted(!save.profile.settings.sound);
      if (checkin > 0) {
        showToast("今日签到 · 净肤币 +" + checkin);
        commit();
      }
      loadImages();
      stateDirty = false;
      onState(getPublicState());
    }

    function loadImages() {
      Object.keys(C.SCENES).forEach(function (sceneKey) {
        const img = imageFactory();
        images[sceneKey] = img;
        img.onload = function () {
          stateDirty = true;
        };
        img.onerror = function () {
          stateDirty = true;
        };
        img.src = assetBase + C.SCENES[sceneKey].file;
      });
    }

    function showToast(text, seconds) {
      ui.toast = text;
      ui.toastLife = seconds || 2.3;
    }

    function sound(name, energy) {
      if (save && save.profile.settings.sound) audio.play(name, energy);
    }

    function haptic(kind) {
      if (!save || !save.profile.settings.haptics) return;
      try {
        haptics(kind || "light");
      } catch (error) {
        return;
      }
    }

    function resize(width, height, dpr, safeTop, safeBottom) {
      view.w = Math.max(280, width || view.w);
      view.h = Math.max(520, height || view.h);
      view.dpr = Math.max(1, dpr || 1);
      view.safeTop = safeTop == null ? 10 : safeTop;
      view.safeBottom = safeBottom == null ? 10 : safeBottom;
      view.u = clamp(view.w / 430, 0.76, 1.12);
      view.compact = view.h < 740;
      if (run) placeRunSpots();
      stateDirty = true;
    }

    function setScreen(screen) {
      ui.previousScreen = ui.screen;
      ui.screen = screen;
      ui.modal = null;
      ui.scrollY = 0;
      ui.maxScroll = 0;
      hits = [];
      down = null;
      hand.down = false;
      stateDirty = true;
    }

    function navigate(screen) {
      if (!["home", "cases", "album", "shop", "journal"].includes(screen)) return;
      if (ui.screen === "play" && run) {
        ui.pauseReturnTo = screen;
        openModal("pause");
        return;
      }
      sound("tap");
      setScreen(screen);
    }

    function openModal(type, data) {
      ui.modal = Object.assign({ type: type }, data || {});
      ui.modalAge = 0;
      hand.down = false;
      if (run) run.hand.active = false;
      stateDirty = true;
    }

    function closeModal() {
      if (!ui.modal) return;
      if (ui.modal.type === "tutorial" && save && !save.profile.tutorialSeen) {
        save.profile.tutorialSeen = true;
        commit();
      }
      if (ui.modal.type === "pause" && ui.modal.exitTo) {
        const target = ui.modal.exitTo;
        run = null;
        ui.modal = null;
        setScreen(target);
        return;
      }
      ui.modal = null;
      stateDirty = true;
    }

    function completedCaseCount() {
      return C.CASES.filter(function (item) {
        return !!save.profile.cases[item.id];
      }).length;
    }

    function caseUnlocked(index) {
      if (index <= 0) return true;
      const previous = C.CASES[index - 1];
      return !!(previous && save.profile.cases[previous.id]);
    }

    function featuredCase() {
      for (let i = 0; i < C.CASES.length; i += 1) {
        if (caseUnlocked(i) && !save.profile.cases[C.CASES[i].id]) {
          return { item: C.CASES[i], index: i, label: i === 0 ? "今日预约" : "下一份预约" };
        }
      }
      const fallbackIndex = C.CASES.length - 1;
      return { item: C.CASES[fallbackIndex], index: fallbackIndex, label: "回流预约" };
    }

    function startFeatured() {
      const featured = featuredCase();
      startCase(featured.item.id);
    }

    function dailyDefinition() {
      const today = dateKey();
      const base = C.CASES[hashString(today) % C.CASES.length];
      const types = base.types.concat([base.types.length % 2 === 0 ? "glitter" : "deep"]);
      return Object.assign({}, base, {
        id: "daily-" + today,
        no: "DAILY",
        group: "每日",
        title: "今日微距 · " + today.slice(5).replace("-", "."),
        patient: "今天限定",
        concern: "每日种子 · 仅此一份",
        desc: "今天的小清理只属于今天。带上一点耐心，看看会遇见哪位小住客。",
        types: types,
        reward: 120,
        pool: ["sesame", "golden", "crescent", "twin", "milkcaps", "pearl", "spiral", "amber", "sakura", "stardust", "meteor", "moon"],
        tip: "每日微距的首次完成会额外获得 60 净肤币。"
      });
    }

    function zenDefinition(sceneKey) {
      const scene = C.SCENES[sceneKey] || C.SCENES.nose;
      const types = scene.zenTypes.slice();
      return {
        id: "zen-" + sceneKey,
        no: "FREE",
        group: "自由",
        scene: sceneKey,
        title: "自由护理 · " + scene.short,
        patient: "只属于你的时间",
        concern: "不限时 · 不计星级",
        desc: "没有目标，也没有催促。让手和呼吸慢慢落在同一个节奏里。",
        types: types,
        reward: 20,
        pool: ["sesame", "golden", "crescent", "twin", "milkcaps", "pearl", "spiral", "amber", "sakura", "stardust", "meteor", "moon"],
        tip: "自由护理同样会掉落图鉴，也会记录进手账。"
      };
    }

    function startDaily() {
      const def = dailyDefinition();
      buildRun(def, -1, "daily", dateKey());
      openRun();
    }

    function startZen(sceneKey) {
      const def = zenDefinition(sceneKey || "nose");
      buildRun(def, -1, "zen", def.id + "-" + time + "-" + Math.floor(Math.random() * 100000));
      save.profile.lastZenScene = def.scene;
      ui.modal = null;
      openRun();
    }

    function startCase(id) {
      const index = C.CASES.findIndex(function (item) { return item.id === id; });
      if (index < 0) return;
      if (!caseUnlocked(index)) {
        showToast("先完成上一份预约，再接待这位客人");
        sound("error");
        return;
      }
      const def = C.CASES[index];
      buildRun(Object.assign({}, def), index, "case", def.id);
      openRun();
    }

    function openRun() {
      ui.previousScreen = ui.screen;
      ui.screen = "play";
      ui.scrollY = 0;
      ui.modal = null;
      ui.result = null;
      ui.maxScroll = 0;
      hits = [];
      down = null;
      if (!save.profile.tutorialSeen && run.mode === "case" && run.caseDef.id === "nose-dew") {
        ui.modal = { type: "tutorial" };
        ui.modalAge = 0;
      } else {
        showRunHint(run.phase === 0 ? "用热毛巾在皮肤上来回拖动，让角栓慢慢变软" : run.caseDef.tip, 3.6);
      }
      sound("tap");
    }

    function buildRun(def, caseIndex, mode, seedText) {
      const seed = hashString(seedText + ":" + mode);
      const rng = seededRandom(seed);
      const fxRng = seededRandom(seed ^ 0x9e3779b9);
      const spots = createSpots(def, rng);
      const maxMaskCooldown = 15 - save.profile.upgrades.membrane * 2.5;
      run = {
        caseDef: def,
        caseIndex: caseIndex,
        mode: mode,
        seed: seed,
        rng: fxRng,
        phase: 0,
        tool: "towel",
        careStep: 0,
        spots: spots,
        score: 0,
        combo: 0,
        comboTimer: 0,
        maxCombo: 0,
        elapsed: 0,
        clearCount: 0,
        warmth: 0,
        redness: 0,
        cleanDone: false,
        finishing: false,
        pressure: 0,
        pressureTarget: null,
        mask: null,
        maskCooldown: 0,
        maskCooldownMax: maxMaskCooldown,
        tonerGrid: new Array(GRID_COLS * GRID_ROWS).fill(0),
        creamGrid: new Array(GRID_COLS * GRID_ROWS).fill(0),
        hand: { active: false, targetId: null, mode: "", startX: 0, startY: 0, rubbing: false },
        hint: { text: "", life: 0, max: 1, tone: "normal" },
        particles: [],
        floaters: [],
        warmZones: [],
        trail: [],
        result: null,
        phasePulse: 0,
        lastZoneAt: -1,
        lastTrailAt: -1,
        lastSteamSound: -1,
        lastWaterSound: -1,
        tutorialGlow: 0
      };
      placeRunSpots();
    }

    function createSpots(def, rng) {
      const scene = C.SCENES[def.scene] || C.SCENES.nose;
      const types = def.types.slice();
      const count = types.length;
      const box = scene.box;
      const boxAspect = ((box.x1 - box.x0) * view.w) / Math.max(1, (box.y1 - box.y0) * 680);
      const cols = Math.max(2, Math.ceil(Math.sqrt(count * clamp(boxAspect, 0.55, 1.25))));
      const rows = Math.ceil(count / cols);
      const cells = [];
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) cells.push([col, row]);
      }
      for (let i = cells.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        const temp = cells[i];
        cells[i] = cells[j];
        cells[j] = temp;
      }
      return types.map(function (type, index) {
        const info = C.SPOT_INFO[type];
        const cell = cells[index % cells.length];
        const jitterX = 0.18 + rng() * 0.64;
        const jitterY = 0.18 + rng() * 0.64;
        const nx = box.x0 + ((cell[0] + jitterX) / cols) * (box.x1 - box.x0);
        const ny = box.y0 + ((cell[1] + jitterY) / rows) * (box.y1 - box.y0);
        return {
          id: "spot-" + index,
          index: index,
          type: type,
          info: info,
          nx: nx,
          ny: ny,
          x: 0,
          y: 0,
          r: info.radius,
          hit: info.hit,
          soft: 0,
          opened: false,
          layers: type === "deep" ? 2 : 1,
          totalLayers: type === "deep" ? 2 : 1,
          masked: false,
          state: "active",
          removedAt: -1,
          removedSource: "",
          pull: 0,
          pulse: 0,
          variant: Math.floor(rng() * 10000)
        };
      });
    }

    function stageRect() {
      const top = view.safeTop + 129 * view.u;
      const dockH = 154 + view.safeBottom;
      const bottom = view.h - dockH - 8;
      return {
        x: 0,
        y: top,
        w: view.w,
        h: Math.max(180, bottom - top)
      };
    }

    function placeRunSpots() {
      if (!run) return;
      const stage = stageRect();
      run.spots.forEach(function (spot) {
        spot.x = stage.x + spot.nx * stage.w;
        spot.y = stage.y + spot.ny * stage.h;
      });
    }

    function phaseName() {
      if (!run) return "";
      if (run.phase === 0) return "热敷软化";
      if (run.phase === 1) return "净肤清理";
      return run.careStep === 0 ? "爽肤安抚" : "修护锁水";
    }

    function showRunHint(text, seconds, tone) {
      if (!run || !text) return;
      run.hint.text = text;
      run.hint.life = seconds || 3;
      run.hint.max = seconds || 3;
      run.hint.tone = tone || "normal";
    }

    function averageSoftness() {
      if (!run || !run.spots.length) return 1;
      const sum = run.spots.reduce(function (total, spot) {
        return total + spot.soft;
      }, 0);
      return sum / run.spots.length;
    }

    function warmedCount() {
      if (!run) return 0;
      return run.spots.filter(function (spot) { return spot.soft >= 0.65; }).length;
    }

    function careGrid(step) {
      return step === 0 ? run.tonerGrid : run.creamGrid;
    }

    function careCoverage(step) {
      const grid = careGrid(step == null ? run.careStep : step);
      let covered = 0;
      for (let i = 0; i < grid.length; i += 1) {
        if (grid[i]) covered += 1;
      }
      return covered / grid.length;
    }

    function careTarget() {
      return clamp(0.64 - save.profile.upgrades.calm * 0.04, 0.48, 0.64);
    }

    function maskCooldownForLevel(level) {
      return 15 - clamp(level || 0, 0, 3) * 2.5;
    }

    function nearestSpot(x, y, radius, predicate) {
      let best = null;
      let bestDistance = radius;
      for (let i = 0; i < run.spots.length; i += 1) {
        const spot = run.spots[i];
        if (spot.state !== "active") continue;
        if (run.mask && spot.masked) continue;
        if (predicate && !predicate(spot)) continue;
        const distance = Math.hypot(spot.x - x, spot.y - y);
        if (distance <= bestDistance) {
          bestDistance = distance;
          best = spot;
        }
      }
      return best;
    }

    function allCleared() {
      return !!run && run.spots.every(function (spot) { return spot.state === "removed"; });
    }

    function inStageArea(x, y) {
      const stage = stageRect();
      return x >= 0 && x <= view.w && y >= stage.y - 18 && y <= stage.y + stage.h + 22;
    }

    function findHit(x, y) {
      for (let i = hits.length - 1; i >= 0; i -= 1) {
        const hit = hits[i];
        if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) return hit;
      }
      return null;
    }

    function addHit(x, y, w, h, id, label, onClick) {
      hitCounter += 1;
      const hit = {
        x: x,
        y: y,
        w: w,
        h: h,
        id: id || "hit-" + hitCounter,
        label: label || "",
        onClick: onClick
      };
      hits.push(hit);
      return hit;
    }

    function pointerDown(x, y) {
      audio.unlock();
      hand.x = x;
      hand.y = y;
      hand.lastX = x;
      hand.lastY = y;
      hand.vx = 0;
      hand.vy = 0;
      hand.down = true;
      hand.startX = x;
      hand.startY = y;
      hand.moved = false;
      hand.startTime = time;
      const hit = findHit(x, y);
      down = {
        x: x,
        y: y,
        hit: hit,
        scrollStart: ui.scrollY,
        scrolling: false,
        stageActive: false
      };
      if (ui.screen === "play" && run && !ui.modal && !hit && inStageArea(x, y)) {
        down.stageActive = true;
        beginStage(x, y);
      }
      if (!hit && ui.screen !== "play" && !ui.modal) down.scrolling = false;
      stateDirty = true;
    }

    function pointerMove(x, y) {
      const dx = x - hand.lastX;
      const dy = y - hand.lastY;
      hand.seen = true;
      hand.vx = dx;
      hand.vy = dy;
      hand.lastX = x;
      hand.lastY = y;
      hand.x = x;
      hand.y = y;
      if (!down) return;
      if (Math.hypot(x - down.x, y - down.y) > 7) hand.moved = true;
      if (ui.screen !== "play" && !ui.modal) {
        if (ui.maxScroll > 0 && Math.abs(y - down.y) > 6) down.scrolling = true;
        if (down.scrolling) {
          ui.scrollY = clamp(down.scrollStart - (y - down.y), 0, ui.maxScroll);
          stateDirty = true;
        }
      }
      if (down.stageActive && run && !ui.modal) moveStage(x, y, dx, dy);
    }

    function pointerUp(x, y) {
      if (!down) return;
      const current = down;
      down = null;
      hand.down = false;
      if (current.stageActive) {
        endStage(x, y, false);
        return;
      }
      if (!current.scrolling && current.hit && Math.hypot(x - current.x, y - current.y) <= 16) {
        const live = findHit(x, y);
        if (!live || live.id === current.hit.id) {
          current.hit.onClick();
        }
      }
      stateDirty = true;
    }

    function pointerCancel() {
      if (down && down.stageActive) endStage(hand.x, hand.y, true);
      down = null;
      hand.down = false;
      if (run) run.hand.active = false;
      stateDirty = true;
    }

    function wheel(deltaY) {
      if (ui.modal || ui.screen === "play") return;
      ui.scrollY = clamp(ui.scrollY + deltaY, 0, ui.maxScroll);
      stateDirty = true;
    }

    function beginStage(x, y) {
      if (!run) return;
      if (run.phase === 0) {
        run.hand.active = true;
        run.hand.mode = "towel";
        addWarmZone(x, y, true);
        warmAt(x, y, 0.022);
        sound("steam");
        return;
      }
      if (run.phase === 2) {
        run.hand.active = true;
        run.hand.mode = run.careStep === 0 ? "toner" : "cream";
        markCareAt(x, y, true);
        return;
      }
      if (run.cleanDone) return;
      if (run.tool === "extractor") beginExtractor(x, y);
      else if (run.tool === "needle") useNeedle(x, y);
      else if (run.tool === "tweezers") beginTweezers(x, y);
      else if (run.tool === "mask") beginMask(x, y);
    }

    function moveStage(x, y, dx, dy) {
      if (!run) return;
      if (run.phase === 0) {
        addWarmZone(x, y, false);
      } else if (run.phase === 2) {
        markCareAt(x, y, false);
      } else if (run.phase === 1) {
        if (run.tool === "extractor" && run.pressureTarget) {
          const spot = run.spots.find(function (item) { return item.id === run.pressureTarget; });
          if (spot) spot.pulse = 1;
        } else if (run.tool === "tweezers" && run.hand.targetId) {
          updateTweezerPull();
        } else if (run.tool === "mask" && run.mask) {
          const distance = Math.hypot(x - run.mask.x, y - run.mask.y);
          run.hand.rubbing = distance <= run.mask.r + 34;
        }
      }
    }

    function endStage(x, y, cancelled) {
      if (!run) return;
      if (run.phase === 1) {
        if (run.tool === "extractor") {
          run.pressureTarget = null;
          run.pressure = 0;
        } else if (run.tool === "tweezers" && run.hand.targetId) {
          const spot = run.spots.find(function (item) { return item.id === run.hand.targetId; });
          if (spot && spot.state === "active") {
            spot.pull = 0;
            if (spot.soft >= 0.55) spot.layers = Math.max(1, spot.layers);
            showRunHint("再往上轻提一点，小角栓就出来了", 1.8);
          }
          run.hand.targetId = null;
        } else if (run.tool === "mask") {
          run.hand.rubbing = false;
        }
      }
      run.hand.active = false;
      run.hand.mode = "";
      hand.down = false;
      if (cancelled) showRunHint("休息一下，准备好再继续", 1.5);
    }

    function addWarmZone(x, y, force) {
      if (!run) return;
      if (!force && time - run.lastZoneAt < 0.07) return;
      run.lastZoneAt = time;
      const level = save.profile.upgrades.warmth;
      const radius = 72 * view.u * (1 + [0, 0.12, 0.26, 0.42][level]);
      run.warmZones.push({ x: x, y: y, r: radius, life: 1.15, max: 1.15 });
      if (run.warmZones.length > 18) run.warmZones.shift();
      if (run.rng() > 0.45) {
        spawnParticle({
          x: x + (run.rng() - 0.5) * 42,
          y: y + (run.rng() - 0.5) * 28,
          vx: (run.rng() - 0.5) * 8,
          vy: -18 - run.rng() * 12,
          life: 0.9 + run.rng() * 0.5,
          size: 10 + run.rng() * 12,
          color: "#FFF9EE",
          shape: "steam",
          alpha: 0.16,
          gravity: -4
        });
      }
    }

    function warmAt(x, y, dt) {
      if (!run) return;
      const level = save.profile.upgrades.warmth;
      const radius = 72 * view.u * (1 + [0, 0.12, 0.26, 0.42][level]);
      const rate = 0.96 * (1 + [0, 0.2, 0.42, 0.68][level]);
      let any = false;
      run.spots.forEach(function (spot) {
        if (spot.state !== "active") return;
        const distance = Math.hypot(spot.x - x, spot.y - y);
        if (distance > radius) return;
        any = true;
        const falloff = 1 - 0.28 * (distance / radius);
        const before = spot.soft;
        spot.soft = clamp(spot.soft + dt * rate * falloff, 0, 1);
        spot.pulse = Math.max(spot.pulse, 0.25);
        if (before < 1 && spot.soft >= 1 && run.rng() > 0.55) {
          spawnSparkle(spot.x + 8, spot.y - 10, "#FFE0AB", 3);
        }
      });
      if (any && time - run.lastSteamSound > 1.15) {
        run.lastSteamSound = time;
        sound("steam");
      }
      run.warmth = averageSoftness();
    }

    function beginExtractor(x, y) {
      const info = C.TOOL_INFO.extractor;
      const target = nearestSpot(x, y, 37 * view.u);
      if (!target) {
        showRunHint("对准一颗角栓，再按住圆头挤压器", 2);
        sound("tick");
        return;
      }
      if (target.type === "milia") {
        showRunHint("这粒小珍珠用镊子向上轻提更合适", 2.2);
        sound("tick");
        return;
      }
      if (target.type === "whitehead" && !target.opened) {
        showRunHint("先用微针给白头轻轻开一个小口", 2.2);
        sound("tick");
        return;
      }
      run.tool = "extractor";
      run.pressureTarget = target.id;
      run.pressure = 0;
      target.pulse = 1;
      run.hand.active = true;
      run.hand.mode = "extractor";
      run.hand.anchorX = target.x;
      run.hand.anchorY = target.y;
      sound("squish");
    }

    function useNeedle(x, y) {
      const target = nearestSpot(x, y, 33 * view.u);
      if (!target) {
        showRunHint("对准白头顶部，轻点一下就好", 1.8);
        return;
      }
      if (target.type !== "whitehead") {
        showRunHint(target.type === "milia" ? "小珍珠不需要开口，换镊子试试" : "微针只负责给白头开口", 2);
        sound("tick");
        return;
      }
      if (target.opened) {
        showRunHint("小口已经开好了，换挤压器吧", 1.8);
        return;
      }
      target.opened = true;
      target.pulse = 1;
      run.score += 20;
      addFloater(target.x, target.y - 18, "已开口 +20", theme().gold);
      spawnSparkle(target.x, target.y - 2, "#FFF5DD", 5);
      sound("tick");
      haptic("light");
      showRunHint("开口完成，换挤压器轻轻按住它", 2);
    }

    function beginTweezers(x, y) {
      const target = nearestSpot(x, y, 34 * view.u);
      if (!target) {
        showRunHint("用镊子对准角栓，按住后向上轻提", 2);
        return;
      }
      if (target.type === "whitehead" && !target.opened) {
        showRunHint("白头先用微针开口，再用挤压器更顺手", 2.1);
        sound("tick");
        return;
      }
      run.tool = "tweezers";
      run.hand.active = true;
      run.hand.mode = "tweezers";
      run.hand.targetId = target.id;
      run.hand.startX = x;
      run.hand.startY = y;
      run.hand.anchorX = target.x;
      run.hand.anchorY = target.y;
      target.pull = 0;
      target.pulse = 1;
      sound("tick");
    }

    function updateTweezerPull() {
      if (!run || run.tool !== "tweezers" || !run.hand.targetId) return;
      const spot = run.spots.find(function (item) { return item.id === run.hand.targetId; });
      if (!spot || spot.state !== "active") {
        run.hand.targetId = null;
        return;
      }
      const dy = hand.y - run.hand.startY;
      const dx = Math.abs(hand.x - run.hand.startX);
      const upward = Math.max(0, -dy - dx * 0.28);
      const needed = 50 * view.u;
      spot.pull = clamp(upward / needed, 0, 1);
      spot.pulse = Math.max(spot.pulse, spot.pull);
      if (spot.pull >= 1) {
        const id = spot.id;
        run.hand.targetId = null;
        extractSpot(spot, "tweezers");
        run.hand.targetId = run.hand.targetId === id ? null : run.hand.targetId;
      }
    }

    function beginMask(x, y) {
      if (run.mask) {
        const distance = Math.hypot(x - run.mask.x, y - run.mask.y);
        if (distance <= run.mask.r + 34) {
          run.hand.active = true;
          run.hand.mode = "mask";
          run.hand.rubbing = true;
          sound("squish");
        } else {
          showRunHint("先把这片导出膜来回揉开，再涂下一片", 2.1);
        }
        return;
      }
      if (run.maskCooldown > 0) {
        showRunHint("导出膜还在慢慢起效，先试试别的工具", 2);
        sound("tick");
        return;
      }
      const radius = 86 * view.u;
      const targets = run.spots.filter(function (spot) {
        return spot.state === "active" && !spot.masked && (spot.type === "blackhead" || spot.type === "deep" || spot.type === "glitter") && Math.hypot(spot.x - x, spot.y - y) <= radius;
      });
      if (!targets.length) {
        showRunHint("这里没有适合导出膜的黑头或深层角栓", 2.1);
        sound("tick");
        return;
      }
      targets.forEach(function (spot) { spot.masked = true; });
      run.mask = {
        x: x,
        y: y,
        r: radius,
        rub: 0,
        ids: targets.map(function (spot) { return spot.id; }),
        appliedAt: time,
        seed: Math.floor(run.rng() * 10000)
      };
      run.maskCooldown = maskCooldownForLevel(save.profile.upgrades.membrane);
      run.hand.active = true;
      run.hand.mode = "mask";
      run.hand.rubbing = true;
      addFloater(x, y - 26, "导出膜已贴合 " + targets.length + " 颗", theme().accent);
      spawnSparkle(x, y, "#F7E6D4", 7);
      sound("squish");
      haptic("light");
      showRunHint("在膜上来回揉开，等它带走角栓", 2.3);
    }

    function peelMask() {
      if (!run || !run.mask) return;
      const mask = run.mask;
      const ids = mask.ids.slice();
      const before = run.score;
      ids.forEach(function (id) {
        const spot = run.spots.find(function (item) { return item.id === id; });
        if (spot && spot.state === "active") {
          extractSpot(spot, "mask", { batch: true });
        }
      });
      for (let i = 0; i < 18; i += 1) {
        const angle = run.rng() * Math.PI * 2;
        const radius = run.rng() * mask.r;
        spawnParticle({
          x: mask.x + Math.cos(angle) * radius,
          y: mask.y + Math.sin(angle) * radius,
          vx: (run.rng() - 0.5) * 75,
          vy: -35 - run.rng() * 55,
          gravity: 130,
          life: 0.75 + run.rng() * 0.45,
          size: 4 + run.rng() * 7,
          color: i % 3 === 0 ? "#C89D7B" : "#F0D9C2",
          shape: "flake",
          alpha: 0.92,
          vr: (run.rng() - 0.5) * 8
        });
      }
      run.mask = null;
      run.hand.rubbing = false;
      addFloater(mask.x, mask.y - 32, "整片导出 +" + (run.score - before), theme().accent);
      sound("peel");
      setImmediateSafe(function () { sound("sparkle"); }, 80);
      haptic("medium");
      afterCleanChange();
    }

    function setImmediateSafe(fn, delay) {
      if (typeof setTimeout === "function") setTimeout(fn, delay || 0);
    }

    function extractSpot(spot, source, options) {
      if (!run || !spot || spot.state !== "active") return;
      const config = options || {};
      spot.state = "removed";
      spot.removedAt = run.elapsed;
      spot.removedSource = source;
      spot.masked = false;
      spot.pull = 0;
      spot.pulse = 1;
      run.clearCount += 1;
      if ((source === "extractor" || source === "tweezers") && spot.soft < 0.32) {
        run.redness = clamp(run.redness + (source === "tweezers" ? 0.018 : 0.036), 0, 1);
      }
      run.combo += 1;
      run.comboTimer = 7.5;
      run.maxCombo = Math.max(run.maxCombo, run.combo);
      const multiplier = 1 + Math.min(9, run.combo - 1) * 0.08;
      const sourceFactor = source === "mask" ? 0.88 : source === "tweezers" ? 1.04 : 1;
      const points = Math.round(spot.info.base * sourceFactor * multiplier);
      run.score += points;
      addFloater(spot.x, spot.y - 19, "+" + points, run.combo >= 5 ? theme().gold : theme().ink);
      if (run.combo >= 3) {
        addFloater(spot.x, spot.y - 40, "x" + run.combo + " 连击", theme().accent, 0.86);
      }
      spawnExtraction(spot, source);
      if (!config.batch) {
        const popPower = clamp(0.75 + run.combo * 0.05, 0.8, 1.3);
        sound("pop", popPower);
        if (run.combo > 0 && run.combo % 4 === 0) {
          setImmediateSafe(function () { sound("combo"); }, 45);
        }
        haptic(source === "mask" ? "light" : "medium");
        afterCleanChange();
      }
      stateDirty = true;
    }

    function spawnExtraction(spot, source) {
      const colors = spot.type === "whitehead" || spot.type === "milia"
        ? ["#FFF4DD", "#EBD0AB", "#F8E7CE"]
        : spot.type === "glitter"
          ? ["#F3C75F", "#FFF0AA", "#D69A3B"]
          : ["#A66F43", "#D5A062", "#8B5A37"];
      const count = source === "mask" ? 4 : spot.type === "glitter" ? 11 : 7;
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI * (0.16 + run.rng() * 0.68);
        const speed = 32 + run.rng() * 68;
        spawnParticle({
          x: spot.x + (run.rng() - 0.5) * 7,
          y: spot.y,
          vx: Math.cos(angle) * speed * (0.7 + run.rng() * 0.5),
          vy: Math.sin(angle) * speed - 18,
          gravity: 150,
          life: 0.55 + run.rng() * 0.4,
          size: 3 + run.rng() * 4.5,
          color: colors[i % colors.length],
          shape: spot.type === "glitter" ? "spark" : "blob",
          alpha: 0.95,
          vr: (run.rng() - 0.5) * 12
        });
      }
      spawnSparkle(spot.x, spot.y, "#FFF2D4", spot.type === "glitter" ? 8 : 4);
      if (source !== "mask" && run.combo > 0 && run.combo % 4 === 0) {
        spawnSparkle(spot.x, spot.y - 8, "#F4D58B", 5);
      }
    }

    function spawnSparkle(x, y, color, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = run.rng() * Math.PI * 2;
        const speed = 18 + run.rng() * 44;
        spawnParticle({
          x: x + (run.rng() - 0.5) * 10,
          y: y + (run.rng() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 10,
          gravity: 24,
          life: 0.45 + run.rng() * 0.42,
          size: 3 + run.rng() * 4,
          color: color,
          shape: "spark",
          alpha: 0.95,
          vr: (run.rng() - 0.5) * 6
        });
      }
    }

    function spawnParticle(config) {
      if (!run) return;
      run.particles.push({
        x: config.x,
        y: config.y,
        vx: config.vx || 0,
        vy: config.vy || 0,
        gravity: config.gravity || 0,
        life: config.life || 0.7,
        max: config.life || 0.7,
        size: config.size || 4,
        color: config.color || "#FFFFFF",
        shape: config.shape || "circle",
        alpha: config.alpha == null ? 1 : config.alpha,
        rot: config.rot || 0,
        vr: config.vr || 0
      });
      if (run.particles.length > 160) run.particles.splice(0, run.particles.length - 160);
    }

    function addFloater(x, y, text, color, scale) {
      if (!run) return;
      run.floaters.push({
        x: x,
        y: y,
        text: text,
        color: color || theme().ink,
        life: 1.05,
        max: 1.05,
        scale: scale || 1
      });
      if (run.floaters.length > 26) run.floaters.shift();
    }

    function afterCleanChange() {
      if (!run) return;
      if (allCleared() && !run.cleanDone) {
        run.cleanDone = true;
        run.phasePulse = 1;
        run.hand.active = false;
        run.pressureTarget = null;
        run.pressure = 0;
        showRunHint("最后一颗也出来了。让皮肤休息一下，准备进入修护", 3.2);
        spawnSparkle(view.w * 0.5, stageRect().y + stageRect().h * 0.45, "#FFE7B4", 16);
        sound("sparkle");
        stateDirty = true;
      }
    }

    function switchTool(tool) {
      if (!run || run.phase !== 1 || run.cleanDone) return;
      if (run.tool === tool) return;
      if (tool === "mask" && run.maskCooldown > 0 && !run.mask) {
        showRunHint("导出膜还需等待 " + Math.ceil(run.maskCooldown) + " 秒", 1.8);
        sound("tick");
        return;
      }
      run.tool = tool;
      run.pressure = 0;
      run.pressureTarget = null;
      run.hand.targetId = null;
      run.hand.rubbing = false;
      run.hand.active = false;
      const hints = {
        extractor: "按住黑头或已开口的白头，等它慢慢出来",
        needle: "轻点白头，给它开一个很小很小的口",
        tweezers: "按住小角栓，再向上轻提",
        mask: "在成片的黑头上贴一片导出膜，再来回揉开"
      };
      showRunHint(hints[tool] || run.caseDef.tip, 2.3);
      sound("tap");
      stateDirty = true;
    }

    function advanceWarm() {
      if (!run || run.phase !== 0) return;
      const warmed = warmedCount();
      const ratio = warmed / run.spots.length;
      if (ratio < 0.62) {
        showRunHint("再多蒸一会儿，让至少六成的角栓变软", 2);
        sound("error");
        return;
      }
      run.phase = 1;
      run.tool = "extractor";
      run.phasePulse = 1;
      run.warmZones.length = 0;
      run.hand.active = false;
      showRunHint(run.caseDef.tip || "对准角栓，缓慢按住挤压器", 3.3);
      sound("sparkle");
      haptic("light");
      stateDirty = true;
    }

    function advanceToCare() {
      if (!run || run.phase !== 1) return;
      if (!allCleared()) {
        showRunHint("还有几颗小住客没离开，再耐心看看", 2);
        sound("error");
        return;
      }
      run.phase = 2;
      run.careStep = 0;
      run.tool = "toner";
      run.phasePulse = 1;
      run.tonerGrid.fill(0);
      run.creamGrid.fill(0);
      run.mask = null;
      run.hand.active = false;
      showRunHint("用爽肤棉轻轻擦过整片皮肤，安抚刚刚清理过的小毛孔", 3.3);
      sound("water");
      stateDirty = true;
    }

    function markCareAt(x, y, force) {
      if (!run || run.phase !== 2) return;
      const stage = stageRect();
      if (y < stage.y - 12 || y > stage.y + stage.h + 20) return;
      const step = run.careStep;
      const grid = careGrid(step);
      const radius = (step === 0 ? 57 : 61) * view.u;
      const cellW = stage.w / GRID_COLS;
      const cellH = stage.h / GRID_ROWS;
      let added = 0;
      for (let row = 0; row < GRID_ROWS; row += 1) {
        for (let col = 0; col < GRID_COLS; col += 1) {
          const index = row * GRID_COLS + col;
          if (grid[index]) continue;
          const cx = stage.x + (col + 0.5) * cellW;
          const cy = stage.y + (row + 0.5) * cellH;
          if (Math.hypot(cx - x, cy - y) <= radius) {
            grid[index] = 1;
            added += 1;
            if (run.rng() > 0.4) {
              spawnParticle({
                x: cx + (run.rng() - 0.5) * 26,
                y: cy + (run.rng() - 0.5) * 20,
                vx: (run.rng() - 0.5) * 16,
                vy: step === 0 ? -8 - run.rng() * 14 : -3 - run.rng() * 8,
                gravity: step === 0 ? 22 : 4,
                life: 0.55 + run.rng() * 0.45,
                size: step === 0 ? 3 + run.rng() * 4 : 5 + run.rng() * 5,
                color: step === 0 ? "#E1F2EF" : "#FFE8D1",
                shape: step === 0 ? "drop" : "blob",
                alpha: step === 0 ? 0.8 : 0.62,
                vr: (run.rng() - 0.5) * 3
              });
            }
          }
        }
      }
      if (force || added > 0 || time - run.lastTrailAt > 0.055) {
        run.lastTrailAt = time;
        run.trail.push({
          x: x,
          y: y,
          type: step === 0 ? "toner" : "cream",
          life: 0.72,
          max: 0.72,
          size: radius * 0.72
        });
        if (run.trail.length > 30) run.trail.shift();
      }
      if (time - run.lastWaterSound > 0.85 && (force || added > 0)) {
        run.lastWaterSound = time;
        sound("water");
      }
      stateDirty = true;
    }

    function advanceCare() {
      if (!run || run.phase !== 2) return;
      const coverage = careCoverage(run.careStep);
      const target = careTarget();
      if (coverage < target) {
        showRunHint(run.careStep === 0 ? "再轻擦一会儿，让每一寸都喝到水" : "修护乳还没涂匀，再推开一点", 2);
        sound("error");
        return;
      }
      if (run.careStep === 0) {
        run.careStep = 1;
        run.tool = "cream";
        run.hand.active = false;
        run.trail.length = 0;
        showRunHint("很好。现在用指腹把修护乳轻轻推开，把水分留住", 3);
        sound("tap");
        addFloater(view.w * 0.5, stageRect().y + 40, "爽肤完成", theme().olive);
        haptic("light");
        stateDirty = true;
        return;
      }
      finishRun();
    }

    function updateRun(dt) {
      if (!run) return;
      run.elapsed += dt;
      if (run.phasePulse > 0) run.phasePulse = Math.max(0, run.phasePulse - dt * 1.8);
      if (run.comboTimer > 0) {
        run.comboTimer = Math.max(0, run.comboTimer - dt);
        if (run.comboTimer === 0) run.combo = 0;
      }
      if (run.maskCooldown > 0) run.maskCooldown = Math.max(0, run.maskCooldown - dt);
      if (run.hint.life > 0) run.hint.life = Math.max(0, run.hint.life - dt);
      run.spots.forEach(function (spot) {
        if (spot.pulse > 0) spot.pulse = Math.max(0, spot.pulse - dt * 2.6);
      });

      if (run.phase === 0 && hand.down && run.hand.active) {
        warmAt(hand.x, hand.y, dt);
        addWarmZone(hand.x, hand.y, false);
      } else if (run.phase === 1) {
        if (run.tool === "extractor" && hand.down && run.pressureTarget) {
          const spot = run.spots.find(function (item) { return item.id === run.pressureTarget; });
          if (!spot || spot.state !== "active" || (run.mask && spot.masked)) {
            run.pressureTarget = null;
            run.pressure = 0;
          } else {
            const distance = Math.hypot(hand.x - spot.x, hand.y - spot.y);
            const within = distance <= Math.max(44, spot.hit * 1.25) * view.u;
            if (!within) {
              run.pressure = Math.max(0, run.pressure - dt * 2.4);
              if (run.pressure === 0) run.pressureTarget = null;
            } else {
              const comfort = save.profile.upgrades.comfort;
              const duration = 0.92 * (1 - comfort * 0.095);
              const rate = (0.46 + spot.soft * 0.96) / duration;
              run.pressure = Math.min(1, run.pressure + dt * rate);
              spot.pulse = Math.max(spot.pulse, 0.55 + run.pressure * 0.45);
              if (run.pressure >= 1) {
                run.pressure = 0;
                run.pressureTarget = null;
                if (spot.layers > 1) {
                  spot.layers -= 1;
                  run.score += 35;
                  addFloater(spot.x, spot.y - 20, "外层出来了 +35", theme().gold);
                  spawnSparkle(spot.x, spot.y, "#F0C98D", 4);
                  sound("pop", 0.8);
                  haptic("light");
                  showRunHint("还有一层。调整呼吸，再按住一次", 2);
                } else {
                  run.hand.active = false;
                  extractSpot(spot, "extractor");
                }
              }
            }
          }
        } else if (run.tool === "tweezers" && hand.down && run.hand.targetId) {
          updateTweezerPull();
        } else if (run.tool === "mask" && run.mask && hand.down && run.hand.rubbing) {
          const distance = Math.hypot(hand.x - run.mask.x, hand.y - run.mask.y);
          run.hand.rubbing = distance <= run.mask.r + 34;
          if (run.hand.rubbing) {
            const boost = 1 + save.profile.upgrades.membrane * 0.12;
            run.mask.rub = Math.min(1, run.mask.rub + dt * 1.08 * boost);
            if (run.rng() > 0.69) {
              spawnParticle({
                x: run.mask.x + (run.rng() - 0.5) * run.mask.r * 1.2,
                y: run.mask.y + (run.rng() - 0.5) * run.mask.r * 0.9,
                vx: (run.rng() - 0.5) * 32,
                vy: -6 - run.rng() * 12,
                gravity: 28,
                life: 0.45,
                size: 5 + run.rng() * 5,
                color: "#E8CDB4",
                shape: "flake",
                alpha: 0.7,
                vr: (run.rng() - 0.5) * 5
              });
            }
            if (run.mask.rub >= 1) peelMask();
          }
        }
      } else if (run.phase === 2) {
        if (hand.down && run.hand.active) markCareAt(hand.x, hand.y, false);
        const rate = 0.055 * (1 + save.profile.upgrades.calm * 0.16);
        run.redness = Math.max(0, run.redness - dt * rate);
      }

      for (let i = run.warmZones.length - 1; i >= 0; i -= 1) {
        run.warmZones[i].life -= dt;
        if (run.warmZones[i].life <= 0) run.warmZones.splice(i, 1);
      }
      for (let i = run.trail.length - 1; i >= 0; i -= 1) {
        run.trail[i].life -= dt;
        if (run.trail[i].life <= 0) run.trail.splice(i, 1);
      }
      for (let i = run.floaters.length - 1; i >= 0; i -= 1) {
        const floater = run.floaters[i];
        floater.life -= dt;
        floater.y -= dt * 18;
        if (floater.life <= 0) run.floaters.splice(i, 1);
      }
      for (let i = run.particles.length - 1; i >= 0; i -= 1) {
        const particle = run.particles[i];
        particle.life -= dt;
        if (particle.life <= 0) {
          run.particles.splice(i, 1);
          continue;
        }
        particle.vy += particle.gravity * dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.rot += particle.vr * dt;
      }
    }

    function checkAchievements(finalScore, avgSoft) {
      const p = save.profile;
      const states = {
        first_clean: p.totalCleared >= 1,
        combo_8: p.bestCombo >= 8,
        collector_5: Object.keys(p.album).length >= 5,
        slow_hands: avgSoft >= 0.85,
        daily_3: p.dailyStreak >= 3,
        zen_3: p.zenCount >= 3,
        score_3000: finalScore >= 3000 || Object.keys(p.cases).some(function (id) { return p.cases[id].bestScore >= 3000; }),
        all_clear: completedCaseCount() >= C.CASES.length
      };
      const unlocked = [];
      C.ACHIEVEMENTS.forEach(function (item) {
        if (states[item.id] && !p.achievements[item.id]) {
          p.achievements[item.id] = dateKey();
          unlocked.push(item);
        }
      });
      return unlocked;
    }

    function pickSpecimen(pool) {
      const available = pool.filter(function (id) {
        return C.SPECIMENS.some(function (item) { return item.id === id; }) && !save.profile.album[id];
      });
      const source = available.length ? available : pool.filter(function (id) {
        return C.SPECIMENS.some(function (item) { return item.id === id; });
      });
      if (!source.length) return null;
      const picked = source[Math.floor(run.rng() * source.length)];
      return C.SPECIMENS.find(function (item) { return item.id === picked; }) || null;
    }

    function finishRun() {
      if (!run || run.finishing) return;
      run.finishing = true;
      const def = run.caseDef;
      const p = save.profile;
      const total = run.spots.length;
      const avgSoft = averageSoftness();
      const tonerCov = careCoverage(0);
      const creamCov = careCoverage(1);
      const careBonus = Math.round((tonerCov + creamCov) * 160);
      const softBonus = Math.round(avgSoft * 260);
      const timeBonus = Math.max(0, Math.round((125 - Math.min(run.elapsed, 125)) * 1.15));
      const redPenalty = Math.min(60, Math.round(run.redness * 180));
      const score = Math.max(0, Math.round(run.score + careBonus + softBonus + timeBonus - redPenalty));
      const thresholds = C.starThresholds(def);
      const stars = score >= thresholds[2] ? 3 : score >= thresholds[1] ? 2 : 1;
      const today = dateKey();
      const isCase = run.mode === "case";
      const previous = isCase ? p.cases[def.id] : null;
      const firstClear = isCase && !previous;
      let coins = 0;
      let xp = 0;
      let dailyFirst = false;
      let title = "护理完成";

      if (isCase) {
        coins = (firstClear ? def.reward : 25) + stars * 15;
        xp = 35 + stars * 20;
        if (firstClear) p.totalCleared += 1;
        p.cases[def.id] = {
          clears: (previous ? previous.clears : 0) + 1,
          bestScore: Math.max(previous ? previous.bestScore : 0, score),
          stars: Math.max(previous ? previous.stars : 0, stars),
          bestCombo: Math.max(previous ? previous.bestCombo : 0, run.maxCombo),
          bestSoft: Math.max(previous ? previous.bestSoft : 0, avgSoft),
          clearedAt: previous && previous.clearedAt ? previous.clearedAt : today
        };
        title = firstClear ? "预约完成" : "再次护理完成";
      } else if (run.mode === "daily") {
        coins = 70 + stars * 15;
        xp = 40 + stars * 12;
        if (p.lastDailyDate !== today) {
          p.dailyStreak = dayDiff(today, p.lastDailyDate) === 1 ? (p.dailyStreak || 0) + 1 : 1;
          p.lastDailyDate = today;
        }
        if (p.dailyRewardDate !== today) {
          p.dailyRewardDate = today;
          dailyFirst = true;
          coins += 60;
          xp += 20;
        }
        title = "今日微距完成";
      } else {
        p.zenCount += 1;
        coins = 20;
        xp = 25;
        title = "自由护理完成";
      }

      p.totalSpots += total;
      p.totalSeconds += run.elapsed;
      p.bestCombo = Math.max(p.bestCombo || 0, run.maxCombo);
      if (stars === 3 || (run.phase === 2 && careCoverage(0) >= careTarget() && careCoverage(1) >= careTarget())) {
        p.perfectCount += 1;
      }
      const specimen = pickSpecimen(def.pool || C.SPECIMENS.map(function (item) { return item.id; }));
      const previousSpecimen = specimen ? p.album[specimen.id] : null;
      const newSpecimen = !!specimen && !previousSpecimen;
      if (specimen) {
        p.album[specimen.id] = {
          count: (previousSpecimen ? previousSpecimen.count : 0) + 1,
          firstAt: previousSpecimen ? previousSpecimen.firstAt : today
        };
      }
      p.coins += coins;
      p.xp += xp;
      const newAchievements = checkAchievements(score, avgSoft);
      let rating = "B";
      let ratingText = "完成一次干净的清洁";
      if (score >= thresholds[2]) {
        rating = "S";
        ratingText = "毛孔在轻轻呼吸";
      } else if (score >= thresholds[1]) {
        rating = "A";
        ratingText = "温柔而准确的手感";
      }
      const levelBefore = C.levelInfo(p.xp - xp);
      const levelAfter = C.levelInfo(p.xp);
      const result = {
        mode: run.mode,
        title: title,
        caseId: def.id,
        caseTitle: def.title,
        patient: def.patient,
        scene: def.scene,
        score: score,
        stars: stars,
        rating: rating,
        ratingText: ratingText,
        thresholds: thresholds,
        baseScore: run.score,
        careBonus: careBonus,
        softBonus: softBonus,
        timeBonus: timeBonus,
        redPenalty: redPenalty,
        cleared: total,
        maxCombo: run.maxCombo,
        elapsed: run.elapsed,
        softness: avgSoft,
        tonerCoverage: tonerCov,
        creamCoverage: creamCov,
        redness: run.redness,
        coins: coins,
        xp: xp,
        dailyFirst: dailyFirst,
        firstClear: firstClear,
        specimenId: specimen ? specimen.id : null,
        specimenNew: newSpecimen,
        achievements: newAchievements.map(function (item) { return item.id; }),
        levelBefore: levelBefore.level,
        levelAfter: levelAfter.level,
        completedAt: today
      };
      run.result = result;
      ui.result = result;
      ui.previousScreen = "home";
      ui.screen = "result";
      ui.modal = null;
      ui.scrollY = 0;
      ui.maxScroll = 0;
      ui.resultAge = 0;
      ui.lastResultUnlock = newSpecimen;
      run = null;
      hand.down = false;
      hits = [];
      down = null;
      sound("success");
      haptic("medium");
      commit();
    }

    function buyUpgrade(id) {
      const config = C.UPGRADES[id];
      if (!config) return;
      const level = save.profile.upgrades[id] || 0;
      if (level >= 3) {
        showToast("这件工具已经养护到最高等级");
        sound("tick");
        return;
      }
      const cost = config.costs[level];
      if (save.profile.coins < cost) {
        showToast("还差 " + (cost - save.profile.coins) + " 枚净肤币");
        sound("error");
        return;
      }
      save.profile.coins -= cost;
      save.profile.upgrades[id] = level + 1;
      showToast(config.name + " · " + (level + 1) + " 级");
      sound("reward");
      haptic("light");
      commit();
    }

    function chooseTheme(id) {
      const item = C.THEMES[id];
      if (!item) return;
      const p = save.profile;
      if (!p.themes.includes(id)) {
        if (p.coins < item.price) {
          showToast("还差 " + (item.price - p.coins) + " 枚净肤币");
          sound("error");
          return;
        }
        p.coins -= item.price;
        p.themes.push(id);
        showToast("已解锁氛围 · " + item.name);
        sound("reward");
      } else {
        sound("tap");
      }
      p.theme = id;
      commit();
    }

    function toggleSetting(key) {
      const settings = save.profile.settings;
      settings[key] = !settings[key];
      if (key === "sound") {
        audio.setMuted(!settings.sound);
        if (settings.sound) sound("tap");
      }
      if (key === "haptics" && settings.haptics) haptic("light");
      commit();
    }

    function resetProgress() {
      save = defaultSave();
      save.profile.lastVisit = dateKey();
      save.profile.tutorialSeen = false;
      ui = defaultUi();
      run = null;
      hits = [];
      down = null;
      audio.setMuted(false);
      showToast("手账已经翻到全新的一页");
      sound("sparkle");
      commit();
    }

    function getResultActions() {
      const result = ui.result;
      if (!result) return [];
      const replay = result.mode === "case" ? function () { startCase(result.caseId); } : result.mode === "daily" ? startDaily : function () { startZen(result.scene); };
      return [
        { id: "result-home", label: "返回事务所", onClick: function () { sound("tap"); setScreen("home"); } },
        { id: "result-replay", label: "再护理一次", onClick: replay },
        { id: "result-album", label: "查看图鉴", onClick: function () { sound("tap"); setScreen("album"); } }
      ];
    }

    function font(size, weight, serif) {
      return (weight || 400) + " " + size + "px " + (serif ? '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif' : '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif');
    }

    function setText(size, color, weight, serif, align, baseline) {
      ctx.font = font(size, weight, serif);
      ctx.fillStyle = color;
      ctx.textAlign = align || "left";
      ctx.textBaseline = baseline || "alphabetic";
    }

    function text(value, x, y, size, color, weight, serif, align, baseline) {
      setText(size, color, weight, serif, align, baseline);
      ctx.fillText(String(value), x, y);
    }

    function measure(value, size, weight, serif) {
      ctx.font = font(size, weight, serif);
      return ctx.measureText(String(value)).width;
    }

    function fitText(value, maxWidth, size, weight, serif) {
      const source = String(value);
      ctx.font = font(size, weight, serif);
      if (ctx.measureText(source).width <= maxWidth) return source;
      let result = source;
      while (result.length > 1 && ctx.measureText(result + "…").width > maxWidth) {
        result = result.slice(0, -1);
      }
      return result + "…";
    }

    function wrapLines(value, maxWidth, size, weight, serif) {
      const paragraphs = String(value).split("\n");
      const lines = [];
      ctx.font = font(size, weight, serif);
      paragraphs.forEach(function (paragraph) {
        if (!paragraph) {
          lines.push("");
          return;
        }
        let line = "";
        for (let i = 0; i < paragraph.length; i += 1) {
          const next = line + paragraph[i];
          if (line && ctx.measureText(next).width > maxWidth) {
            lines.push(line);
            line = paragraph[i];
          } else {
            line = next;
          }
        }
        if (line) lines.push(line);
      });
      return lines;
    }

    function paragraph(value, x, y, maxWidth, size, lineHeight, color, weight, serif, maxLines, align) {
      const lines = wrapLines(value, maxWidth, size, weight, serif);
      const limit = maxLines ? Math.min(maxLines, lines.length) : lines.length;
      for (let i = 0; i < limit; i += 1) {
        let line = lines[i];
        if (i === limit - 1 && lines.length > limit && line.length > 1) {
          line = line.slice(0, -1) + "…";
        }
        text(line, x, y + i * lineHeight, size, color, weight, serif, align || "left", "top");
      }
      return y + limit * lineHeight;
    }

    function spaced(value) {
      return String(value).split("").join(" ");
    }

    function rrFill(x, y, w, h, r, fill) {
      rrPath(ctx, x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function rrStroke(x, y, w, h, r, stroke, lineWidth) {
      rrPath(ctx, x, y, w, h, r);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1;
      ctx.stroke();
    }

    function drawPill(label, x, y, options) {
      const config = options || {};
      const size = config.size || 11;
      const weight = config.weight || 500;
      const serif = !!config.serif;
      const height = config.h || 26;
      const padX = config.padX == null ? 11 : config.padX;
      const width = measure(label, size, weight, serif) + padX * 2;
      const radius = config.radius == null ? height / 2 : config.radius;
      rrFill(x, y, width, height, radius, config.bg || theme().accentSoft);
      if (config.border) rrStroke(x, y, width, height, radius, config.border, config.borderWidth || 1);
      text(label, x + width / 2, y + height / 2 + 0.5, size, config.color || theme().ink, weight, serif, "center", "middle");
      return width;
    }

    function drawStar(cx, cy, radius, color, filled) {
      starPath(ctx, cx, cy, radius, radius * 0.45, 5, -Math.PI / 2);
      if (filled) {
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, radius * 0.17);
        ctx.lineJoin = "round";
        ctx.stroke();
      }
    }

    function drawSparkShape(cx, cy, radius, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius);
      ctx.quadraticCurveTo(cx + radius * 0.16, cy - radius * 0.16, cx + radius, cy);
      ctx.quadraticCurveTo(cx + radius * 0.16, cy + radius * 0.16, cx, cy + radius);
      ctx.quadraticCurveTo(cx - radius * 0.16, cy + radius * 0.16, cx - radius, cy);
      ctx.quadraticCurveTo(cx - radius * 0.16, cy - radius * 0.16, cx, cy - radius);
      ctx.fill();
      ctx.restore();
    }

    function drawIcon(name, cx, cy, size, color, strokeWidth) {
      const s = size / 24;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = (strokeWidth || 1.65) / s;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();

      if (name === "back") {
        ctx.moveTo(3, -8);
        ctx.lineTo(-5, 0);
        ctx.lineTo(3, 8);
        ctx.stroke();
      } else if (name === "chevron-right") {
        ctx.moveTo(-4, -7);
        ctx.lineTo(3, 0);
        ctx.lineTo(-4, 7);
        ctx.stroke();
      } else if (name === "close") {
        ctx.moveTo(-7, -7);
        ctx.lineTo(7, 7);
        ctx.moveTo(7, -7);
        ctx.lineTo(-7, 7);
        ctx.stroke();
      } else if (name === "plus") {
        ctx.moveTo(-7, 0);
        ctx.lineTo(7, 0);
        ctx.moveTo(0, -7);
        ctx.lineTo(0, 7);
        ctx.stroke();
      } else if (name === "check") {
        ctx.moveTo(-8, 0);
        ctx.lineTo(-2, 6);
        ctx.lineTo(9, -7);
        ctx.stroke();
      } else if (name === "arrow-right") {
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
        ctx.moveTo(3, -6);
        ctx.lineTo(9, 0);
        ctx.lineTo(3, 6);
        ctx.stroke();
      } else if (name === "arrow-up") {
        ctx.moveTo(0, 9);
        ctx.lineTo(0, -9);
        ctx.moveTo(-6, -3);
        ctx.lineTo(0, -9);
        ctx.lineTo(6, -3);
        ctx.stroke();
      } else if (name === "coin") {
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -4.2);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 4.2);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.stroke();
      } else if (name === "home") {
        ctx.moveTo(-9, 0);
        ctx.lineTo(0, -9);
        ctx.lineTo(9, 0);
        ctx.moveTo(-6.5, -1.5);
        ctx.lineTo(-6.5, 8.5);
        ctx.lineTo(6.5, 8.5);
        ctx.lineTo(6.5, -1.5);
        ctx.moveTo(-2, 8.5);
        ctx.lineTo(-2, 3);
        ctx.lineTo(2, 3);
        ctx.lineTo(2, 8.5);
        ctx.stroke();
      } else if (name === "cases" || name === "calendar") {
        rrPath(ctx, -8, -6, 16, 15, 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5, -9);
        ctx.lineTo(-5, -4);
        ctx.moveTo(5, -9);
        ctx.lineTo(5, -4);
        ctx.moveTo(-8, -1);
        ctx.lineTo(8, -1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-3, 3, 1.15, 0, Math.PI * 2);
        ctx.arc(2.5, 3, 1.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (name === "album") {
        [-5.5, 5.5].forEach(function (x) {
          [-5.5, 5.5].forEach(function (y) {
            ctx.beginPath();
            ctx.arc(x, y, 2.3, 0, Math.PI * 2);
            ctx.stroke();
          });
        });
      } else if (name === "shop") {
        rrPath(ctx, -5.5, -2, 11, 11, 2.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-3, -2);
        ctx.lineTo(-3, -6);
        ctx.lineTo(0, -6);
        ctx.lineTo(0, -9);
        ctx.lineTo(6, -9);
        ctx.lineTo(6, -6);
        ctx.moveTo(-2.5, 3);
        ctx.lineTo(2.5, 3);
        ctx.stroke();
      } else if (name === "journal" || name === "book") {
        ctx.moveTo(0, -6);
        ctx.bezierCurveTo(-3, -8, -7, -7.5, -9, -6.5);
        ctx.lineTo(-9, 7);
        ctx.bezierCurveTo(-6, 6, -3, 6.5, 0, 8.2);
        ctx.bezierCurveTo(3, 6.5, 6, 6, 9, 7);
        ctx.lineTo(9, -6.5);
        ctx.bezierCurveTo(7, -7.5, 3, -8, 0, -6);
        ctx.closePath();
        ctx.moveTo(0, -6);
        ctx.lineTo(0, 8);
        ctx.moveTo(-6, -3);
        ctx.lineTo(-3, -2.7);
        ctx.moveTo(-6, 1);
        ctx.lineTo(-3, 1.3);
        ctx.moveTo(3, -2.6);
        ctx.lineTo(6, -3);
        ctx.moveTo(3, 1.4);
        ctx.lineTo(6, 1);
        ctx.stroke();
      } else if (name === "lock") {
        rrPath(ctx, -7, -1, 14, 10, 2.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -1.5, 4.5, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 3.7, 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (name === "help") {
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -3.4, 3.2, Math.PI * 1.08, Math.PI * 0.28);
        ctx.quadraticCurveTo(0.5, 1.5, -0.3, 2.2);
        ctx.moveTo(-0.2, 5.7);
        ctx.lineTo(-0.2, 5.8);
        ctx.stroke();
      } else if (name === "sound") {
        ctx.moveTo(-9, -3);
        ctx.lineTo(-5.5, -3);
        ctx.lineTo(-1.5, -7);
        ctx.lineTo(-1.5, 7);
        ctx.lineTo(-5.5, 3);
        ctx.lineTo(-9, 3);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-1, 0, 5, -0.85, 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-1, 0, 9, -0.8, 0.8);
        ctx.stroke();
      } else if (name === "mute") {
        ctx.moveTo(-9, -3);
        ctx.lineTo(-5.5, -3);
        ctx.lineTo(-1.5, -7);
        ctx.lineTo(-1.5, 7);
        ctx.lineTo(-5.5, 3);
        ctx.lineTo(-9, 3);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(3, -4);
        ctx.lineTo(9, 4);
        ctx.moveTo(9, -4);
        ctx.lineTo(3, 4);
        ctx.stroke();
      } else if (name === "sparkle") {
        ctx.moveTo(-2, -10);
        ctx.quadraticCurveTo(-1, -2, 7, 0);
        ctx.quadraticCurveTo(-1, 2, -2, 10);
        ctx.quadraticCurveTo(-3, 2, -10, 0);
        ctx.quadraticCurveTo(-3, -2, -2, -10);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(8, -7, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (name === "flame") {
        ctx.moveTo(1, 10);
        ctx.bezierCurveTo(-8, 9, -9, 0, -3, -9);
        ctx.bezierCurveTo(-3, -4, 1, -5, 1, -10);
        ctx.bezierCurveTo(9, -3, 10, 6, 5, 9);
        ctx.bezierCurveTo(6, 5, 3, 4, 1, 10);
        ctx.stroke();
      } else if (name === "leaf") {
        ctx.moveTo(8, 8);
        ctx.bezierCurveTo(-4, 9, -10, 2, -8, -9);
        ctx.bezierCurveTo(2, -8, 10, -3, 8, 8);
        ctx.closePath();
        ctx.moveTo(-5, 5);
        ctx.lineTo(4, -4);
        ctx.stroke();
      } else if (name === "sun") {
        ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i += 1) {
          const a = (i * Math.PI) / 4;
          ctx.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
          ctx.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5);
        }
        ctx.stroke();
      } else if (name === "wave") {
        ctx.moveTo(-10, -3);
        ctx.bezierCurveTo(-6, -8, -3, 2, 1, -3);
        ctx.bezierCurveTo(5, -8, 7, 2, 11, -3);
        ctx.moveTo(-10, 4);
        ctx.bezierCurveTo(-6, -1, -3, 9, 1, 4);
        ctx.bezierCurveTo(5, -1, 7, 9, 11, 4);
        ctx.stroke();
      } else if (name === "crown") {
        ctx.moveTo(-9, 7);
        ctx.lineTo(-11, -5);
        ctx.lineTo(-4, 0);
        ctx.lineTo(0, -9);
        ctx.lineTo(4, 0);
        ctx.lineTo(11, -5);
        ctx.lineTo(9, 7);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, 4);
        ctx.lineTo(8, 4);
        ctx.stroke();
      } else if (name === "star") {
        starPath(ctx, 0, 1, 9.5, 4.3, 5, -Math.PI / 2);
        ctx.stroke();
      } else if (name === "info") {
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -4.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(0, 5);
        ctx.stroke();
      } else if (name === "reset") {
        ctx.arc(0, 0, 8, -Math.PI * 0.75, Math.PI * 1.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.lineTo(-7, -2);
        ctx.lineTo(-1, -3);
        ctx.stroke();
      } else if (name === "haptics") {
        rrPath(ctx, -5, -9, 10, 18, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8.5, -4);
        ctx.lineTo(-10, -2);
        ctx.lineTo(-8.5, 0);
        ctx.moveTo(8.5, -4);
        ctx.lineTo(10, -2);
        ctx.lineTo(8.5, 0);
        ctx.moveTo(-1, 6.5);
        ctx.lineTo(1, 6.5);
        ctx.stroke();
      } else if (name === "settings") {
        [-5, 0, 5].forEach(function (y, index) {
          ctx.moveTo(-9, y);
          ctx.lineTo(9, y);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(index === 1 ? 4 : -3, y, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = theme().paper;
          ctx.fill();
          ctx.stroke();
        });
      } else if (name === "towel") {
        rrPath(ctx, -9, -4, 18, 10, 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-9, 1);
        ctx.lineTo(9, 1);
        ctx.moveTo(-5, -9);
        ctx.bezierCurveTo(-7, -7, -3, -6, -5, -4);
        ctx.moveTo(2, -9);
        ctx.bezierCurveTo(0, -7, 4, -6, 2, -4);
        ctx.stroke();
      } else if (name === "extractor") {
        ctx.moveTo(-9, 9);
        ctx.lineTo(2, -2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.5, -5.5, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.5, -5.5, 1.8, 0, Math.PI * 2);
        ctx.stroke();
      } else if (name === "needle") {
        ctx.moveTo(-9, 8);
        ctx.lineTo(8, -9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8.5, -9.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (name === "tweezers") {
        ctx.moveTo(-7, -9);
        ctx.quadraticCurveTo(-4, 0, -0.5, 9);
        ctx.moveTo(7, -9);
        ctx.quadraticCurveTo(4, 0, 0.5, 9);
        ctx.stroke();
      } else if (name === "mask") {
        ctx.moveTo(-7, -8);
        ctx.quadraticCurveTo(0, -11, 8, -7);
        ctx.lineTo(8, 3);
        ctx.lineTo(2, 9);
        ctx.lineTo(-8, 7);
        ctx.closePath();
        ctx.moveTo(8, 3);
        ctx.lineTo(2, 3);
        ctx.lineTo(2, 9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-3, -2, 0.9, 0, Math.PI * 2);
        ctx.arc(2, 0, 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (name === "toner") {
        ctx.arc(0, 1, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 1, 3.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(7, -7);
        ctx.bezierCurveTo(3, -3, 4, -1, 7, -1);
        ctx.bezierCurveTo(10, -1, 11, -3, 7, -7);
        ctx.stroke();
      } else if (name === "cream") {
        rrPath(ctx, -5, 0, 10, 9, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(-2, -5);
        ctx.lineTo(-6, -5);
        ctx.lineTo(-6, -8);
        ctx.lineTo(5, -8);
        ctx.lineTo(5, -5);
        ctx.lineTo(2, -5);
        ctx.lineTo(2, 0);
        ctx.stroke();
      } else if (name === "trash") {
        ctx.moveTo(-8, -6);
        ctx.lineTo(8, -6);
        ctx.moveTo(-3, -6);
        ctx.lineTo(-2, -9);
        ctx.lineTo(2, -9);
        ctx.lineTo(3, -6);
        ctx.moveTo(-6, -6);
        ctx.lineTo(-5, 8);
        ctx.lineTo(5, 8);
        ctx.lineTo(6, -6);
        ctx.moveTo(-2, -2);
        ctx.lineTo(-2, 4);
        ctx.moveTo(2, -2);
        ctx.lineTo(2, 4);
        ctx.stroke();
      } else {
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSpecimen(id, cx, cy, size, locked) {
      const specimen = C.SPECIMENS.find(function (item) { return item.id === id; });
      if (!specimen) {
        drawSpecimen("sesame", cx, cy, size, true);
        return;
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(size / 100, size / 100);
      if (locked) {
        ctx.fillStyle = rgba(theme().muted, 0.09);
        ctx.beginPath();
        ctx.arc(0, 0, 39, 0, Math.PI * 2);
        ctx.fill();
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = rgba(theme().muted, 0.34);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        text("?", 0, 1, 34, rgba(theme().muted, 0.54), 500, true, "center", "middle");
        drawSparkShape(25, -23, 4, rgba(theme().muted, 0.35), 0.9);
        ctx.restore();
        return;
      }

      const halo = ctx.createRadialGradient(-8, -10, 2, 0, 0, 48);
      halo.addColorStop(0, rgba(specimen.accent, 0.36));
      halo.addColorStop(1, rgba(specimen.accent, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(theme().card, 0.72);
      ctx.beginPath();
      ctx.arc(0, 2, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.shadowColor = rgba("#3B261A", 0.26);
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      const shape = specimen.shape;

      if (shape === "sesame") {
        ctx.rotate(-0.42);
        const gradient = ctx.createLinearGradient(-18, -26, 18, 26);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.3, specimen.color);
        gradient.addColorStop(1, "#5F3A24");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-7, -27);
        ctx.bezierCurveTo(12, -29, 21, -10, 14, 10);
        ctx.bezierCurveTo(9, 25, -6, 28, -15, 16);
        ctx.bezierCurveTo(-25, 2, -20, -22, -7, -27);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = rgba("#FFE9C7", 0.45);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, -18);
        ctx.quadraticCurveTo(4, -6, 1, 12);
        ctx.stroke();
        ctx.fillStyle = rgba("#FFF4DA", 0.54);
        ctx.beginPath();
        ctx.ellipse(-5, -17, 3, 7, 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "golden") {
        const gradient = ctx.createLinearGradient(-24, -24, 24, 26);
        gradient.addColorStop(0, "#FFF0B7");
        gradient.addColorStop(0.34, specimen.accent);
        gradient.addColorStop(1, "#9C652B");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-24, 4);
        ctx.bezierCurveTo(-30, -12, -14, -27, 2, -23);
        ctx.bezierCurveTo(19, -22, 30, -8, 24, 10);
        ctx.bezierCurveTo(20, 25, 0, 29, -13, 21);
        ctx.bezierCurveTo(-21, 17, -22, 10, -24, 4);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = rgba("#FFF9DC", 0.52);
        ctx.beginPath();
        ctx.ellipse(-8, -12, 8, 4, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba("#7E4D21", 0.34);
        ctx.beginPath();
        ctx.arc(11, 11, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "crescent") {
        ctx.rotate(0.42);
        const gradient = ctx.createLinearGradient(-24, -20, 22, 24);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.6, specimen.color);
        gradient.addColorStop(1, "#7E4E30");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 29, Math.PI * 0.05, Math.PI * 1.24);
        ctx.bezierCurveTo(14, 15, 1, 5, 8, -8);
        ctx.bezierCurveTo(12, -15, 7, -24, 0, -29);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = rgba("#FFE8BC", 0.54);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 20, Math.PI * 0.25, Math.PI * 1.04);
        ctx.stroke();
      } else if (shape === "twin") {
        [-11, 11].forEach(function (offset, index) {
          ctx.save();
          ctx.translate(offset, index === 0 ? 2 : -2);
          ctx.rotate(index === 0 ? 0.26 : -0.2);
          const gradient = ctx.createLinearGradient(-10, -25, 10, 25);
          gradient.addColorStop(0, specimen.accent);
          gradient.addColorStop(0.45, specimen.color);
          gradient.addColorStop(1, "#70442A");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.moveTo(0, -24);
          ctx.bezierCurveTo(13, -16, 14, 13, 1, 24);
          ctx.bezierCurveTo(-13, 15, -13, -14, 0, -24);
          ctx.fill();
          ctx.shadowColor = "transparent";
          ctx.fillStyle = rgba("#FFE7BE", 0.45);
          ctx.beginPath();
          ctx.ellipse(-3, -9, 2.5, 6, 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      } else if (shape === "milkcaps") {
        const gradient = ctx.createLinearGradient(-22, -24, 20, 25);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.58, specimen.color);
        gradient.addColorStop(1, "#D4AE88");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-24, 16);
        ctx.bezierCurveTo(-27, -6, -15, -25, 0, -25);
        ctx.bezierCurveTo(17, -25, 28, -7, 24, 17);
        ctx.bezierCurveTo(14, 25, -13, 26, -24, 16);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = rgba("#D6A860", 0.5);
        ctx.beginPath();
        ctx.ellipse(2, 5, 9, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba("#FFFFFF", 0.65);
        ctx.beginPath();
        ctx.ellipse(-8, -11, 8, 4.5, -0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "pearl") {
        const gradient = ctx.createRadialGradient(-10, -13, 2, 0, 0, 30);
        gradient.addColorStop(0, "#FFFFFF");
        gradient.addColorStop(0.45, specimen.color);
        gradient.addColorStop(1, "#D4B69F");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, -2, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#FFF6EB";
        ctx.beginPath();
        ctx.moveTo(-9, 19);
        ctx.quadraticCurveTo(0, 29, 10, 18);
        ctx.quadraticCurveTo(0, 22, -9, 19);
        ctx.fill();
        ctx.strokeStyle = rgba("#FFFFFF", 0.76);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -2, 18, Math.PI * 1.08, Math.PI * 1.44);
        ctx.stroke();
      } else if (shape === "spiral") {
        const gradient = ctx.createLinearGradient(-26, -26, 26, 26);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.5, specimen.color);
        gradient.addColorStop(1, "#6A4128");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 9.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let i = 0; i <= 80; i += 1) {
          const angle = i * 0.19 - 0.7;
          const radius = 2 + i * 0.255;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius * 0.86;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = rgba("#FFE3B4", 0.56);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 58; i += 1) {
          const angle = i * 0.19 - 0.84;
          const radius = 1.4 + i * 0.255;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius * 0.86;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (shape === "amber") {
        const gradient = ctx.createLinearGradient(-22, -26, 24, 28);
        gradient.addColorStop(0, "#FFE3A2");
        gradient.addColorStop(0.42, specimen.color);
        gradient.addColorStop(1, "#7D4D22");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.bezierCurveTo(18, -26, 27, -9, 23, 7);
        ctx.bezierCurveTo(17, 22, 4, 28, -8, 23);
        ctx.bezierCurveTo(-23, 19, -27, -3, -15, -18);
        ctx.bezierCurveTo(-11, -23, -5, -26, 0, -26);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = rgba("#FFF2BE", 0.42);
        ctx.beginPath();
        ctx.ellipse(-2, 0, 9, 17, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba("#FFE9B7", 0.55);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-12, 13);
        ctx.quadraticCurveTo(0, 22, 12, 12);
        ctx.stroke();
      } else if (shape === "sakura") {
        ctx.fillStyle = specimen.color;
        for (let i = 0; i < 5; i += 1) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 5);
          const gradient = ctx.createLinearGradient(0, -29, 0, 2);
          gradient.addColorStop(0, specimen.accent);
          gradient.addColorStop(1, specimen.color);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.moveTo(0, -4);
          ctx.bezierCurveTo(-14, -11, -13, -27, 0, -29);
          ctx.bezierCurveTo(13, -27, 14, -11, 0, -4);
          ctx.fill();
          ctx.restore();
        }
        ctx.shadowColor = "transparent";
        const center = ctx.createRadialGradient(-2, -3, 1, 0, 0, 10);
        center.addColorStop(0, "#FFF3B4");
        center.addColorStop(1, "#C77D65");
        ctx.fillStyle = center;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i += 1) {
          const angle = (i * Math.PI) / 3;
          ctx.fillStyle = "#FFF2C4";
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * 6, Math.sin(angle) * 6, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (shape === "stardust") {
        const gradient = ctx.createLinearGradient(-22, -24, 24, 26);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.42, specimen.color);
        gradient.addColorStop(1, "#98662D");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-20, 8);
        ctx.bezierCurveTo(-26, -9, -12, -24, 3, -22);
        ctx.bezierCurveTo(21, -21, 28, -4, 21, 13);
        ctx.bezierCurveTo(15, 27, -9, 28, -20, 8);
        ctx.fill();
        ctx.shadowColor = "transparent";
        drawSparkShape(-5, -5, 7, "#FFF9DA", 0.95);
        drawSparkShape(11, -10, 4, "#FFF9DA", 0.9);
        drawSparkShape(8, 10, 5, "#FFF4C4", 0.9);
        drawSparkShape(-11, 12, 3, "#FFF4C4", 0.85);
      } else if (shape === "meteor") {
        ctx.strokeStyle = rgba("#E7B665", 0.78);
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(6, -10);
        ctx.quadraticCurveTo(27, -25, 33, -12);
        ctx.stroke();
        ctx.strokeStyle = rgba("#FFE4A2", 0.86);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, 2);
        ctx.quadraticCurveTo(30, -8, 35, 7);
        ctx.stroke();
        const gradient = ctx.createRadialGradient(-7, -8, 2, 0, 0, 28);
        gradient.addColorStop(0, "#BD8D6C");
        gradient.addColorStop(0.45, specimen.color);
        gradient.addColorStop(1, "#4D3427");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(-2, 2, 23, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = rgba("#2F211B", 0.55);
        [[-8, -5, 5], [5, 5, 4], [-3, 11, 3], [8, -8, 2.6]].forEach(function (crater) {
          ctx.beginPath();
          ctx.arc(crater[0], crater[1], crater[2], 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = rgba("#F4C779", 0.68);
        ctx.beginPath();
        ctx.ellipse(-10, -10, 6, 3, -0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "moon") {
        const gradient = ctx.createLinearGradient(-24, -26, 24, 26);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.5, specimen.color);
        gradient.addColorStop(1, "#C69353");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(2, 0, 27, Math.PI * 0.15, Math.PI * 1.3);
        ctx.bezierCurveTo(-5, 20, 7, 12, 13, 3);
        ctx.bezierCurveTo(17, -5, 15, -20, 2, -27);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = rgba("#FFF9E6", 0.68);
        ctx.beginPath();
        ctx.ellipse(-5, -9, 4, 8, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba("#C19254", 0.38);
        ctx.beginPath();
        ctx.arc(-12, 2, 3.5, 0, Math.PI * 2);
        ctx.arc(-14, -6, 2, 0, Math.PI * 2);
        ctx.fill();
        drawSparkShape(24, -19, 5, "#D5AA62", 0.92);
        drawSparkShape(29, 5, 3.5, "#D5AA62", 0.8);
      }
      ctx.restore();
      ctx.restore();
    }

    const scrollClip = { top: 0, bottom: 0 };

    function addDocHit(x, docY, w, h, id, label, onClick) {
      const screenY = scrollClip.top + docY - ui.scrollY;
      const visibleTop = Math.max(screenY, scrollClip.top);
      const visibleBottom = Math.min(screenY + h, scrollClip.bottom);
      if (visibleBottom - visibleTop > 1) {
        addHit(x, visibleTop, w, visibleBottom - visibleTop, id, label, onClick);
      }
    }

    function beginScrollArea(top, bottom) {
      scrollClip.top = top;
      scrollClip.bottom = bottom;
      ui.contentTop = top;
      ui.contentBottom = bottom;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, view.w, bottom - top);
      ctx.clip();
      ctx.translate(0, top - ui.scrollY);
    }

    function endScrollArea(contentHeight) {
      ctx.restore();
      ui.maxScroll = Math.max(0, contentHeight - (scrollClip.bottom - scrollClip.top));
      ui.scrollY = clamp(ui.scrollY, 0, ui.maxScroll);
    }

    function drawPaper() {
      const t = theme();
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, 0, view.w, view.h);
      const warm = ctx.createRadialGradient(view.w * 0.84, view.h * 0.02, 8, view.w * 0.84, view.h * 0.02, view.h * 0.72);
      warm.addColorStop(0, rgba(t.paper2, 0.9));
      warm.addColorStop(0.48, rgba(t.paper2, 0.25));
      warm.addColorStop(1, rgba(t.paper2, 0));
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, view.w, view.h);
      const cool = ctx.createRadialGradient(view.w * 0.08, view.h * 0.98, 5, view.w * 0.08, view.h * 0.98, view.h * 0.55);
      cool.addColorStop(0, rgba(t.accentSoft, 0.42));
      cool.addColorStop(1, rgba(t.accentSoft, 0));
      ctx.fillStyle = cool;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.save();
      ctx.strokeStyle = rgba(t.accent, 0.065);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(view.w + 32, view.h * 0.06, 118, Math.PI * 0.7, Math.PI * 1.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-28, view.h * 0.86, 98, -Math.PI * 0.48, Math.PI * 0.42);
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < PAPER_DOTS.length; i += 1) {
        const dot = PAPER_DOTS[i];
        ctx.fillStyle = rgba(t.ink, dot.alpha);
        ctx.beginPath();
        ctx.arc(dot.x * view.w, dot.y * view.h, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawSceneImage(sceneKey, x, y, w, h, radius, focusX, focusY) {
      const scene = C.SCENES[sceneKey] || C.SCENES.nose;
      const img = images[sceneKey];
      const t = theme();
      const fx = focusX == null ? scene.focus[0] : focusX;
      const fy = focusY == null ? scene.focus[1] : focusY;
      const r = radius == null ? 0 : radius;
      ctx.save();
      if (r > 0) {
        rrPath(ctx, x, y, w, h, r);
        ctx.clip();
      } else {
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
      }
      const imgW = img && (img.naturalWidth || img.width);
      const imgH = img && (img.naturalHeight || img.height);
      if (img && imgW > 0 && imgH > 0 && img.complete !== false) {
        const scale = Math.max(w / imgW, h / imgH);
        const sourceW = w / scale;
        const sourceH = h / scale;
        const sx = clamp(fx * imgW - sourceW / 2, 0, imgW - sourceW);
        const sy = clamp(fy * imgH - sourceH / 2, 0, imgH - sourceH);
        ctx.drawImage(img, sx, sy, sourceW, sourceH, x, y, w, h);
      } else {
        const fallback = ctx.createLinearGradient(x, y, x + w, y + h);
        fallback.addColorStop(0, t.fallbackA);
        fallback.addColorStop(0.56, mixHex(t.fallbackA, t.fallbackB, 0.45));
        fallback.addColorStop(1, t.fallbackB);
        ctx.fillStyle = fallback;
        ctx.fillRect(x, y, w, h);
        const glow = ctx.createRadialGradient(x + w * fx, y + h * fy, 2, x + w * fx, y + h * fy, w * 0.55);
        glow.addColorStop(0, "rgba(255,247,235,0.5)");
        glow.addColorStop(1, "rgba(255,247,235,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(x, y, w, h);
      }
      ctx.restore();
    }

    function drawHeader() {
      const t = theme();
      const top = view.safeTop;
      const headerH = top + 66;
      const grad = ctx.createLinearGradient(0, 0, 0, headerH);
      grad.addColorStop(0, rgba(t.paper, 0.98));
      grad.addColorStop(1, rgba(t.paper, 0.92));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, view.w, headerH);
      text("澄净事务所", 20, top + 29, 19, t.ink, 600, true);
      text(spaced("PORE ATELIER"), 21, top + 47, 7.5, t.muted, 500, false);
      const coinW = 78;
      const coinX = view.w - coinW - 18;
      rrFill(coinX, top + 14, coinW, 34, 17, rgba(t.card, 0.88));
      rrStroke(coinX, top + 14, coinW, 34, 17, t.line, 1);
      drawIcon("coin", coinX + 19, top + 31, 16, t.accent);
      text(save.profile.coins, coinX + 34, top + 31.5, 12.5, t.ink, 600, false, "left", "middle");
      addHit(coinX, top + 10, coinW, 42, "header-coins", "净肤币", function () {
        sound("tap");
        setScreen("shop");
      });
      ctx.strokeStyle = t.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(18, headerH);
      ctx.lineTo(view.w - 18, headerH);
      ctx.stroke();
      return headerH;
    }

    function drawBottomNav() {
      const t = theme();
      const navH = 64 + view.safeBottom;
      const top = view.h - navH;
      const shadow = ctx.createLinearGradient(0, top - 18, 0, top);
      shadow.addColorStop(0, rgba(t.ink, 0));
      shadow.addColorStop(1, rgba(t.ink, 0.055));
      ctx.fillStyle = shadow;
      ctx.fillRect(0, top - 18, view.w, 18);
      ctx.fillStyle = rgba(t.card, 0.97);
      ctx.fillRect(0, top, view.w, navH);
      ctx.strokeStyle = t.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, top + 0.5);
      ctx.lineTo(view.w, top + 0.5);
      ctx.stroke();

      const items = [
        { id: "home", label: "今日", icon: "home" },
        { id: "cases", label: "预约簿", icon: "cases" },
        { id: "album", label: "图鉴", icon: "album" },
        { id: "shop", label: "护肤间", icon: "shop" },
        { id: "journal", label: "手账", icon: "journal" }
      ];
      const slot = view.w / items.length;
      items.forEach(function (item, index) {
        const cx = slot * (index + 0.5);
        const active = ui.screen === item.id || (ui.screen === "result" && item.id === "home");
        if (active) {
          rrFill(cx - 23, top + 7, 46, 28, 14, rgba(t.accentSoft, 0.88));
        }
        drawIcon(item.icon, cx, top + 21, 20, active ? t.ink : t.muted, active ? 1.8 : 1.55);
        text(item.label, cx, top + 46, 10, active ? t.ink : t.muted, active ? 600 : 400, false, "center", "middle");
        addHit(cx - slot / 2 + 2, top, slot - 4, navH - view.safeBottom, "nav-" + item.id, item.label, function () {
          navigate(item.id);
        });
      });
      return top;
    }

    function drawHome() {
      const t = theme();
      const w = view.w;
      const headerH = drawHeader();
      const navH = 64 + view.safeBottom;
      const clipBottom = view.h - navH;
      const contentH = clipBottom - headerH;
      const pad = 18;
      const cardW = w - pad * 2;
      const featured = featuredCase();
      let docY = 10;

      beginScrollArea(headerH, clipBottom);

      const heroH = view.compact ? 286 : 326;
      drawSceneImage(featured.item.scene, pad, docY, cardW, heroH, 28);
      ctx.save();
      rrPath(ctx, pad, docY, cardW, heroH, 28);
      ctx.clip();
      const veil = ctx.createLinearGradient(0, docY + heroH * 0.15, 0, docY + heroH);
      veil.addColorStop(0, rgba(t.paper, 0));
      veil.addColorStop(0.38, rgba(t.paper, 0.2));
      veil.addColorStop(0.55, rgba(t.card, 0.9));
      veil.addColorStop(0.7, t.card);
      veil.addColorStop(1, t.card);
      ctx.fillStyle = veil;
      ctx.fillRect(pad, docY, cardW, heroH);
      const topLight = ctx.createLinearGradient(0, docY, 0, docY + 96);
      topLight.addColorStop(0, rgba(t.ink, 0.18));
      topLight.addColorStop(1, rgba(t.ink, 0));
      ctx.fillStyle = topLight;
      ctx.fillRect(pad, docY, cardW, 96);
      ctx.restore();

      drawPill(featured.label + " · " + featured.item.no, pad + 16, docY + 16, {
        bg: rgba(t.card, 0.9),
        color: t.ink,
        size: 10,
        h: 27,
        padX: 11
      });
      drawPill(featured.item.group, pad + cardW - 68, docY + 16, {
        bg: rgba(t.dark, 0.72),
        color: t.onDark,
        size: 10,
        h: 27,
        padX: 10
      });
      const infoTop = docY + heroH * (view.compact ? 0.46 : 0.51);
      text(featured.item.patient + " 的预约", pad + 20, infoTop, 11, t.accent, 600);
      text(fitText(featured.item.title, cardW - 40, 28, 600, true), pad + 20, infoTop + 32, 28, t.ink, 600, true);
      paragraph(featured.item.desc, pad + 20, infoTop + 45, cardW - 40, 12.2, 18.5, t.muted, 400, false, 2);
      const count = featured.item.types.length;
      const chipY = docY + heroH - 46;
      drawPill(featured.item.scene === "nose" ? "鼻翼微距" : C.SCENES[featured.item.scene].name, pad + 18, chipY + 4, {
        bg: t.paper,
        color: t.muted,
        size: 10.5,
        h: 28,
        padX: 11
      });
      const scenePillW = measure(C.SCENES[featured.item.scene].name, 10.5, 500, false) + 22;
      drawPill(count + " 颗 · 约 " + Math.max(2, Math.ceil(count * 0.3)) + " 分钟", pad + 28 + scenePillW, chipY + 4, {
        bg: t.paper,
        color: t.muted,
        size: 10.5,
        h: 28,
        padX: 11
      });
      const ctaW = 118;
      const ctaX = pad + cardW - ctaW - 18;
      rrFill(ctaX, chipY, ctaW, 38, 19, t.dark);
      text("开始护理", ctaX + 20, chipY + 19.5, 12.5, t.onDark, 600, false, "left", "middle");
      drawIcon("arrow-right", ctaX + ctaW - 23, chipY + 19.5, 17, t.onDark, 1.7);
      addDocHit(ctaX, chipY, ctaW, 38, "home-start", "开始护理", function () {
        startFeatured();
      });

      docY += heroH + 22;
      text("快捷护理", pad, docY, 16, t.ink, 600, true);
      text(spaced("QUICK CARE"), w - pad, docY + 1, 8, t.muted, 500, false, "right");
      docY += 20;

      const quickGap = 12;
      const quickW = (cardW - quickGap) / 2;
      const quickH = view.compact ? 104 : 116;
      const today = dateKey();
      const dailyDone = save.profile.dailyRewardDate === today;
      rrFill(pad, docY, quickW, quickH, 22, t.accent);
      ctx.save();
      rrPath(ctx, pad, docY, quickW, quickH, 22);
      ctx.clip();
      const dg = ctx.createLinearGradient(pad, docY, pad + quickW, docY + quickH);
      dg.addColorStop(0, rgba(t.dark, 0.08));
      dg.addColorStop(1, rgba(t.dark, 0.42));
      ctx.fillStyle = dg;
      ctx.fillRect(pad, docY, quickW, quickH);
      ctx.strokeStyle = rgba(t.onDark, 0.14);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pad + quickW - 4, docY + quickH - 8, 54, Math.PI, Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();
      drawIcon("sun", pad + quickW - 27, docY + 25, 25, rgba(t.onDark, 0.72), 1.5);
      text(spaced("DAILY MICRO"), pad + 16, docY + 20, 7.3, rgba(t.onDark, 0.7), 500);
      text("每日微距", pad + 16, docY + 46, 19, t.onDark, 600, true);
      if (view.compact) {
        text("每日限定的一次小清理", pad + 16, docY + 61, 10, rgba(t.onDark, 0.8));
      } else {
        paragraph("每天只出现一次的限定小清理", pad + 16, docY + 55, quickW - 48, 10.5, 15, rgba(t.onDark, 0.8), 400, false, 2);
      }
      const dailyPill = drawPill(dailyDone ? "今日已完成" : "今日限定", pad + 16, docY + quickH - 31, {
        bg: rgba(t.onDark, dailyDone ? 0.2 : 0.94),
        color: dailyDone ? t.onDark : t.accent,
        size: 9.5,
        h: 22,
        padX: 9
      });
      addDocHit(pad, docY, quickW, quickH, "home-daily", "每日微距", startDaily);

      const zx = pad + quickW + quickGap;
      rrFill(zx, docY, quickW, quickH, 22, t.card);
      rrStroke(zx, docY, quickW, quickH, 22, t.line, 1);
      drawIcon("wave", zx + quickW - 28, docY + 26, 27, t.olive, 1.55);
      text(spaced("FREE ZEN"), zx + 16, docY + 20, 7.3, t.muted, 500);
      text("自由护理", zx + 16, docY + 46, 19, t.ink, 600, true);
      if (view.compact) {
        text("不赶时间，只享受过程", zx + 16, docY + 61, 10, t.muted);
      } else {
        paragraph("不赶时间，只享受过程", zx + 16, docY + 55, quickW - 26, 10.5, 15, t.muted, 400, false, 2);
      }
      drawPill("当前 · " + C.SCENES[save.profile.lastZenScene].short, zx + 16, docY + quickH - 31, {
        bg: t.paper,
        color: t.muted,
        size: 9.5,
        h: 22,
        padX: 9
      });
      addDocHit(zx, docY, quickW, quickH, "home-zen", "自由护理", function () {
        openModal("zen");
      });

      docY += quickH + 22;
      const statY = docY;
      ctx.strokeStyle = t.line;
      ctx.beginPath();
      ctx.moveTo(pad, statY);
      ctx.lineTo(w - pad, statY);
      ctx.stroke();
      const stats = [
        { value: completedCaseCount() + "/" + C.CASES.length, label: "完成预约" },
        { value: Object.keys(save.profile.album).length + "/" + C.SPECIMENS.length, label: "图鉴收录" },
        { value: "Lv." + C.levelInfo(save.profile.xp).level, label: "护理等级" }
      ];
      const colW = cardW / 3;
      stats.forEach(function (stat, index) {
        const cx = pad + colW * (index + 0.5);
        text(stat.value, cx, statY + 28, 22, t.ink, 600, true, "center");
        text(stat.label, cx, statY + 47, 10.5, t.muted, 400, false, "center");
        if (index > 0) {
          ctx.strokeStyle = t.line;
          ctx.beginPath();
          ctx.moveTo(pad + colW * index, statY + 15);
          ctx.lineTo(pad + colW * index, statY + 51);
          ctx.stroke();
        }
      });
      ctx.strokeStyle = t.line;
      ctx.beginPath();
      ctx.moveTo(pad, statY + 66);
      ctx.lineTo(w - pad, statY + 66);
      ctx.stroke();
      docY += 84;

      const albumIds = Object.keys(save.profile.album);
      const latestId = albumIds.length ? albumIds[albumIds.length - 1] : null;
      const latestSpecimen = latestId ? C.SPECIMENS.find(function (item) { return item.id === latestId; }) : null;
      rrFill(pad, docY, cardW, 80, 21, rgba(t.card, 0.78));
      rrStroke(pad, docY, cardW, 80, 21, t.line, 1);
      if (latestSpecimen) {
        drawSpecimen(latestSpecimen.id, pad + 42, docY + 40, 58, false);
        text("最近收入图鉴", pad + 78, docY + 25, 10, t.muted, 500);
        text(latestSpecimen.name, pad + 78, docY + 47, 17, t.ink, 600, true);
        drawPill(C.RARITIES[latestSpecimen.rarity].name, pad + 78 + measure(latestSpecimen.name, 17, 600, true) + 10, docY + 30, {
          bg: rgba(C.RARITIES[latestSpecimen.rarity].color, 0.12),
          color: C.RARITIES[latestSpecimen.rarity].color,
          size: 9,
          h: 20,
          padX: 8
        });
        text("看看完整图鉴", w - pad - 34, docY + 41, 10.5, t.muted, 400, false, "right", "middle");
        drawIcon("chevron-right", w - pad - 17, docY + 40, 15, t.muted);
      } else {
        text("第一颗小住客还在路上", pad + 20, docY + 31, 15.5, t.ink, 600, true);
        text("完成一次护理，就会遇见一枚全新图鉴", pad + 20, docY + 53, 10.5, t.muted);
        drawIcon("chevron-right", w - pad - 19, docY + 40, 15, t.muted);
      }
      addDocHit(pad, docY, cardW, 80, "home-latest", "最近收入图鉴", function () {
        sound("tap");
        setScreen("album");
      });
      docY += 104;

      ctx.restore();
      ui.maxScroll = Math.max(0, docY - contentH + 8);
      ui.scrollY = clamp(ui.scrollY, 0, ui.maxScroll);
      drawBottomNav();
    }

    function drawCases() {
      const t = theme();
      const w = view.w;
      const pad = 18;
      const cardW = w - pad * 2;
      const headerH = drawHeader();
      const navH = 64 + view.safeBottom;
      const clipBottom = view.h - navH;
      let docY = 12;

      beginScrollArea(headerH, clipBottom);
      text("预约簿", pad, docY + 26, 31, t.ink, 600, true);
      text("十次刚刚好的自我照顾", pad, docY + 47, 11.5, t.muted);
      text(completedCaseCount() + " / " + C.CASES.length, w - pad, docY + 29, 22, t.accent, 600, true, "right");
      docY += 60;
      rrFill(pad, docY, cardW, 3, 1.5, rgba(t.ink, 0.09));
      rrFill(pad, docY, cardW * (completedCaseCount() / C.CASES.length), 3, 1.5, t.accent);
      docY += 20;

      const filters = ["全部", "入门", "进阶", "大师"];
      let filterX = pad;
      filters.forEach(function (label) {
        const active = ui.caseFilter === label;
        const width = Math.max(54, measure(label, 11.5, 600, false) + 26);
        rrFill(filterX, docY, width, 31, 15.5, active ? t.dark : rgba(t.card, 0.72));
        if (!active) rrStroke(filterX, docY, width, 31, 15.5, t.line, 1);
        text(label, filterX + width / 2, docY + 16.2, 11.5, active ? t.onDark : t.muted, active ? 600 : 500, false, "center", "middle");
        addDocHit(filterX, docY, width, 31, "case-filter-" + label, "筛选 " + label, function () {
          ui.caseFilter = label;
          ui.scrollY = 0;
          sound("tap");
          stateDirty = true;
        });
        filterX += width + 8;
      });
      docY += 49;

      const gap = 12;
      const tileW = (cardW - gap) / 2;
      const tileH = 218;
      const filtered = C.CASES.map(function (item, index) { return { item: item, index: index }; }).filter(function (entry) {
        return ui.caseFilter === "全部" || entry.item.group === ui.caseFilter;
      });
      filtered.forEach(function (entry, visualIndex) {
        const item = entry.item;
        const index = entry.index;
        const col = visualIndex % 2;
        const row = Math.floor(visualIndex / 2);
        const x = pad + col * (tileW + gap);
        const y = docY + row * (tileH + gap);
        const unlocked = caseUnlocked(index);
        const progress = save.profile.cases[item.id];
        const cleared = !!progress;

        rrFill(x, y, tileW, tileH, 22, cleared ? t.card : rgba(t.card, unlocked ? 0.88 : 0.5));
        ctx.save();
        rrPath(ctx, x, y, tileW, tileH, 22);
        ctx.clip();
        drawSceneImage(item.scene, x, y, tileW, 99, 0, C.SCENES[item.scene].focus[0], C.SCENES[item.scene].focus[1]);
        const shade = ctx.createLinearGradient(0, y + 36, 0, y + 99);
        shade.addColorStop(0, rgba(t.ink, 0));
        shade.addColorStop(1, rgba(t.ink, 0.44));
        ctx.fillStyle = shade;
        ctx.fillRect(x, y + 35, tileW, 64);
        if (!unlocked) {
          ctx.fillStyle = rgba(t.paper, 0.72);
          ctx.fillRect(x, y, tileW, 99);
        }
        ctx.restore();
        rrStroke(x, y, tileW, tileH, 22, cleared ? rgba(t.accent, 0.45) : t.line, cleared ? 1.25 : 1);

        drawPill(item.no, x + 10, y + 10, {
          bg: unlocked ? rgba(t.dark, 0.74) : rgba(t.card, 0.88),
          color: unlocked ? t.onDark : t.muted,
          size: 9.5,
          h: 23,
          padX: 8
        });
        if (cleared) {
          for (let i = 0; i < 3; i += 1) {
            drawStar(x + tileW - 17 - i * 14, y + 21, 5.5, i < progress.stars ? "#F4C65F" : rgba(t.onDark, 0.48), i < progress.stars);
          }
        } else if (!unlocked) {
          drawIcon("lock", x + tileW - 20, y + 20, 15, t.muted);
        } else {
          drawSparkShape(x + tileW - 19, y + 20, 6, rgba(t.onDark, 0.9), 0.92);
        }

        const bodyY = y + 111;
        text(fitText(item.title, tileW - 24, 16.5, 600, true), x + 12, bodyY, 16.5, unlocked ? t.ink : t.muted, 600, true);
        text(fitText(item.patient + " · " + item.concern, tileW - 24, 10.2, 400, false), x + 12, bodyY + 20, 10.2, t.muted, 400);
        const difficulty = item.group === "大师" ? 3 : item.group === "进阶" ? 2 : 1;
        for (let i = 0; i < 3; i += 1) {
          ctx.fillStyle = i < difficulty ? (unlocked ? t.accent : t.faint) : rgba(t.ink, 0.12);
          ctx.beginPath();
          ctx.arc(x + 17 + i * 9, bodyY + 37, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        text(item.group + "预约", x + 12 + 31, bodyY + 40, 9.5, t.muted, 500);
        ctx.strokeStyle = t.line;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + tileH - 41);
        ctx.lineTo(x + tileW - 12, y + tileH - 41);
        ctx.stroke();
        if (cleared) {
          text("最佳 " + progress.bestScore, x + 12, y + tileH - 18, 10.2, t.accent, 600);
        } else if (unlocked) {
          text("首次 +" + item.reward, x + 12, y + tileH - 18, 10.2, t.accent, 600);
        } else {
          text("完成上一份解锁", x + 12, y + tileH - 18, 10, t.muted);
        }
        const arrowX = x + tileW - 22;
        const arrowY = y + tileH - 22;
        ctx.fillStyle = unlocked ? t.dark : rgba(t.ink, 0.12);
        ctx.beginPath();
        ctx.arc(arrowX, arrowY, 12, 0, Math.PI * 2);
        ctx.fill();
        drawIcon(unlocked ? "arrow-right" : "lock", arrowX, arrowY, 13.5, unlocked ? t.onDark : t.muted, 1.8);
        addDocHit(x, y, tileW, tileH, "case-" + item.id, item.title, function () {
          if (!unlocked) {
            showToast("先完成上一份预约，再接待这位客人");
            sound("error");
          } else {
            startCase(item.id);
          }
        });
      });
      docY += Math.ceil(filtered.length / 2) * (tileH + gap) + 12;
      if (!filtered.length) {
        text("这一类预约还在准备中", w / 2, docY + 40, 13, t.muted, 400, false, "center");
        docY += 90;
      }
      ctx.restore();
      ui.maxScroll = Math.max(0, docY - (clipBottom - headerH));
      ui.scrollY = clamp(ui.scrollY, 0, ui.maxScroll);
      drawBottomNav();
    }

    function drawAlbum() {
      const t = theme();
      const w = view.w;
      const pad = 18;
      const cardW = w - pad * 2;
      const headerH = drawHeader();
      const navH = 64 + view.safeBottom;
      const clipBottom = view.h - navH;
      const found = Object.keys(save.profile.album).length;
      let docY = 12;

      beginScrollArea(headerH, clipBottom);
      text("角栓图鉴", pad, docY + 26, 31, t.ink, 600, true);
      text("每一颗小住客，都有自己的名字", pad, docY + 47, 11.5, t.muted);
      text(found + " / " + C.SPECIMENS.length, w - pad, docY + 29, 22, t.accent, 600, true, "right");
      docY += 62;
      rrFill(pad, docY, cardW, 3, 1.5, rgba(t.ink, 0.09));
      rrFill(pad, docY, cardW * (found / C.SPECIMENS.length), 3, 1.5, t.accent);
      docY += 22;

      const rarityOrder = ["common", "uncommon", "rare", "epic", "legend"];
      rarityOrder.forEach(function (key, index) {
        const r = C.RARITIES[key];
        const x = pad + (cardW / 5) * index;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(x + 4, docY + 7, 3, 0, Math.PI * 2);
        ctx.fill();
        text(r.name, x + 12, docY + 11, 10, t.muted, 500);
      });
      docY += 30;

      const cols = 3;
      const gap = 10;
      const tileW = (cardW - gap * (cols - 1)) / cols;
      const tileH = 151;
      C.SPECIMENS.forEach(function (specimen, index) {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const x = pad + col * (tileW + gap);
        const y = docY + row * (tileH + gap);
        const record = save.profile.album[specimen.id];
        const unlocked = !!record;
        const rarity = C.RARITIES[specimen.rarity];
        rrFill(x, y, tileW, tileH, 20, unlocked ? t.card : rgba(t.card, 0.44));
        rrStroke(x, y, tileW, tileH, 20, unlocked ? rgba(rarity.color, 0.26) : t.line, 1);
        drawSpecimen(specimen.id, x + tileW / 2, y + 48, 74, !unlocked);
        text(unlocked ? specimen.name : "？？？", x + tileW / 2, y + 98, 14, unlocked ? t.ink : t.muted, 600, true, "center");
        drawPill(unlocked ? rarity.name : "尚未遇见", x + tileW / 2 - (unlocked ? 25 : 32), y + 109, {
          bg: unlocked ? rgba(rarity.color, 0.11) : rgba(t.ink, 0.04),
          color: unlocked ? rarity.color : t.faint,
          size: 9,
          h: 20,
          padX: 8
        });
        text(unlocked ? "已收录 ×" + record.count : "继续护理来遇见", x + tileW / 2, y + 140, 8.8, unlocked ? t.muted : t.faint, 400, false, "center");
        addDocHit(x, y, tileW, tileH, "specimen-" + specimen.id, specimen.name, function () {
          sound("tap");
          openModal("specimen", { id: specimen.id });
        });
      });
      docY += Math.ceil(C.SPECIMENS.length / cols) * (tileH + gap) + 6;
      const hint = "每次结束护理都会遇见一枚图鉴。优先遇见尚未收录的小住客，重复遇见则会累加收藏次数。";
      const lines = wrapLines(hint, cardW - 24, 10.5, 400, false);
      lines.forEach(function (line, i) {
        text(line, w / 2, docY + 16 + i * 17, 10.5, t.muted, 400, false, "center");
      });
      docY += 28 + lines.length * 17;
      ctx.restore();
      ui.maxScroll = Math.max(0, docY - (clipBottom - headerH));
      ui.scrollY = clamp(ui.scrollY, 0, ui.maxScroll);
      drawBottomNav();
    }

    function drawShop() {
      const t = theme();
      const w = view.w;
      const pad = 18;
      const cardW = w - pad * 2;
      const headerH = drawHeader();
      const navH = 64 + view.safeBottom;
      const clipBottom = view.h - navH;
      let docY = 12;

      beginScrollArea(headerH, clipBottom);
      text("护肤间", pad, docY + 26, 31, t.ink, 600, true);
      text("把顺手的工具，养成自己的手感", pad, docY + 47, 11.5, t.muted);
      docY += 72;

      text("工具养护", pad, docY, 17, t.ink, 600, true);
      text(spaced("TOOL CARE"), w - pad, docY + 1, 8, t.muted, 500, false, "right");
      docY += 22;
      C.UPGRADE_ORDER.forEach(function (id) {
        const config = C.UPGRADES[id];
        const level = save.profile.upgrades[id] || 0;
        const maxed = level >= 3;
        const cost = maxed ? 0 : config.costs[level];
        const canAfford = save.profile.coins >= cost;
        const h = 109;
        rrFill(pad, docY, cardW, h, 22, rgba(t.card, 0.86));
        rrStroke(pad, docY, cardW, h, 22, t.line, 1);
        ctx.fillStyle = t.accentSoft;
        ctx.beginPath();
        ctx.arc(pad + 35, docY + 42, 25, 0, Math.PI * 2);
        ctx.fill();
        drawIcon(config.icon, pad + 35, docY + 42, 29, t.accent, 1.55);
        text(config.name, pad + 70, docY + 26, 16.5, t.ink, 600, true);
        const nameWidth = measure(config.name, 16.5, 600, true);
        for (let i = 0; i < 3; i += 1) {
          ctx.fillStyle = i < level ? t.accent : rgba(t.ink, 0.12);
          ctx.beginPath();
          ctx.arc(pad + 70 + nameWidth + 15 + i * 11, docY + 20, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        paragraph(config.desc, pad + 70, docY + 38, cardW - 158, 10.3, 14.5, t.muted, 400, false, 2);
        text(maxed ? "当前 · " + config.effects[3] : "下一级 · " + config.effects[level + 1], pad + 70, docY + 88, 9.4, maxed ? t.olive : t.accent, 500);
        const bx = pad + cardW - 79;
        const by = docY + 30;
        rrFill(bx, by, 65, 36, 18, maxed ? t.paper2 : canAfford ? t.dark : rgba(t.ink, 0.08));
        if (maxed) {
          text("已满级", bx + 32.5, by + 18.5, 10.5, t.muted, 600, false, "center", "middle");
        } else {
          drawIcon("coin", bx + 17, by + 18, 14, canAfford ? t.onDark : t.faint);
          text(cost, bx + 28, by + 18.5, 11.5, canAfford ? t.onDark : t.faint, 600, false, "left", "middle");
        }
        addDocHit(pad, docY, cardW, h, "upgrade-" + id, "升级 " + config.name, function () {
          buyUpgrade(id);
        });
        docY += h + 10;
      });

      docY += 12;
      text("氛围香调", pad, docY, 17, t.ink, 600, true);
      text(spaced("ROOM MOOD"), w - pad, docY + 1, 8, t.muted, 500, false, "right");
      docY += 22;
      C.THEME_ORDER.forEach(function (id) {
        const item = C.THEMES[id];
        const owned = save.profile.themes.includes(id);
        const active = save.profile.theme === id;
        const h = 76;
        rrFill(pad, docY, cardW, h, 21, active ? t.card : rgba(t.card, 0.6));
        rrStroke(pad, docY, cardW, h, 21, active ? rgba(t.accent, 0.58) : t.line, active ? 1.5 : 1);
        [item.paper, item.accent, item.olive].forEach(function (color, index) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(pad + 30 + index * 17, docY + 38 - (index === 1 ? 5 : 0), 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = rgba(t.card, 0.8);
          ctx.lineWidth = 2;
          ctx.stroke();
        });
        text(item.name, pad + 86, docY + 31, 15.5, t.ink, 600, true);
        text(item.desc, pad + 86, docY + 51, 10.2, t.muted);
        const bx = pad + cardW - 78;
        const by = docY + 21;
        rrFill(bx, by, 64, 34, 17, active ? t.dark : owned ? t.accentSoft : t.paper);
        if (active) {
          text("使用中", bx + 32, by + 17.5, 10.5, t.onDark, 600, false, "center", "middle");
        } else if (owned) {
          text("使用", bx + 32, by + 17.5, 10.8, t.ink, 600, false, "center", "middle");
        } else {
          drawIcon("coin", bx + 17, by + 17, 13, t.muted);
          text(item.price, bx + 27, by + 17.5, 10.8, t.ink, 600, false, "left", "middle");
        }
        addDocHit(pad, docY, cardW, h, "theme-" + id, item.name, function () {
          chooseTheme(id);
        });
        docY += h + 10;
      });

      docY += 10;
      rrFill(pad, docY, cardW, 84, 22, rgba(t.accentSoft, 0.58));
      drawIcon("info", pad + 29, docY + 28, 18, t.accent);
      text("净肤币怎么来？", pad + 47, docY + 27, 12.5, t.ink, 600);
      text("完成预约、每日微距与自由护理都能获得；首次完成奖励更多。", pad + 18, docY + 48, 10.3, t.muted);
      text("所有升级永久生效，个人手账会自动保存在本机。", pad + 18, docY + 65, 10.3, t.muted);
      docY += 108;
      ctx.restore();
      ui.maxScroll = Math.max(0, docY - (clipBottom - headerH));
      ui.scrollY = clamp(ui.scrollY, 0, ui.maxScroll);
      drawBottomNav();
    }

    function drawSwitch(x, y, on) {
      const t = theme();
      rrFill(x, y, 42, 24, 12, on ? t.accent : rgba(t.ink, 0.14));
      ctx.fillStyle = t.card;
      ctx.beginPath();
      ctx.arc(on ? x + 30 : x + 12, y + 12, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawJournal() {
      const t = theme();
      const w = view.w;
      const pad = 18;
      const cardW = w - pad * 2;
      const headerH = drawHeader();
      const navH = 64 + view.safeBottom;
      const clipBottom = view.h - navH;
      const p = save.profile;
      const info = C.levelInfo(p.xp);
      let docY = 12;

      beginScrollArea(headerH, clipBottom);
      text("护理手账", pad, docY + 26, 31, t.ink, 600, true);
      text("每一次认真，都留在这里", pad, docY + 47, 11.5, t.muted);
      docY += 62;

      rrFill(pad, docY, cardW, 144, 26, t.dark);
      ctx.save();
      rrPath(ctx, pad, docY, cardW, 144, 26);
      ctx.clip();
      ctx.strokeStyle = rgba(t.onDark, 0.1);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pad + cardW + 6, docY - 6, 90, Math.PI * 0.25, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pad + cardW + 6, docY - 6, 122, Math.PI * 0.35, Math.PI * 1.42);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = rgba(t.onDark, 0.94);
      ctx.beginPath();
      ctx.arc(pad + 51, docY + 58, 39, 0, Math.PI * 2);
      ctx.fill();
      drawSpecimen("milkcaps", pad + 51, docY + 58, 78, false);
      text("小澄", pad + 102, docY + 43, 24, t.onDark, 600, true);
      text("Lv." + info.level + " · " + info.title, pad + 102, docY + 64, 11, rgba(t.onDark, 0.75), 500);
      rrFill(pad + 102, docY + 80, cardW - 126, 4, 2, rgba(t.onDark, 0.16));
      rrFill(pad + 102, docY + 80, (cardW - 126) * (info.current / info.need), 4, 2, rgba(t.onDark, 0.88));
      text("连续到访 " + p.streak + " 天 · 再过 " + (info.need - info.current) + " 经验升级", pad + 102, docY + 101, 9.7, rgba(t.onDark, 0.66));
      const levelNumber = pad2(info.level);
      text(levelNumber, pad + cardW - 20, docY + 88, 34, rgba(t.onDark, 0.14), 600, true, "right");
      docY += 158;

      const stats = [
        { label: "完成预约", value: completedCaseCount() + " / " + C.CASES.length },
        { label: "清除角栓", value: String(p.totalSpots) },
        { label: "最高连击", value: "x" + p.bestCombo },
        { label: "护理时长", value: formatTime(p.totalSeconds) }
      ];
      const statGap = 10;
      const statW = (cardW - statGap) / 2;
      stats.forEach(function (stat, index) {
        const x = pad + (index % 2) * (statW + statGap);
        const y = docY + Math.floor(index / 2) * (78 + statGap);
        rrFill(x, y, statW, 78, 20, rgba(t.card, 0.82));
        rrStroke(x, y, statW, 78, 20, t.line, 1);
        text(fitText(stat.value, statW - 28, 22, 600, true), x + 16, y + 34, 22, t.ink, 600, true);
        text(stat.label, x + 16, y + 57, 10.4, t.muted);
      });
      docY += 78 * 2 + statGap + 24;

      const unlockedCount = Object.keys(p.achievements).length;
      text("成就贴纸", pad, docY, 17, t.ink, 600, true);
      text(unlockedCount + " / " + C.ACHIEVEMENTS.length, w - pad, docY + 1, 11, t.accent, 600, false, "right");
      docY += 22;
      const achGap = 10;
      const achW = (cardW - achGap) / 2;
      const achH = 68;
      C.ACHIEVEMENTS.forEach(function (item, index) {
        const x = pad + (index % 2) * (achW + achGap);
        const y = docY + Math.floor(index / 2) * (achH + achGap);
        const unlocked = !!p.achievements[item.id];
        rrFill(x, y, achW, achH, 19, unlocked ? t.card : rgba(t.card, 0.38));
        rrStroke(x, y, achW, achH, 19, unlocked ? rgba(t.accent, 0.28) : t.line, 1);
        ctx.fillStyle = unlocked ? t.accentSoft : rgba(t.ink, 0.04);
        ctx.beginPath();
        ctx.arc(x + 29, y + 34, 19, 0, Math.PI * 2);
        ctx.fill();
        drawIcon(item.icon, x + 29, y + 34, 20, unlocked ? t.accent : t.faint, 1.6);
        text(item.name, x + 55, y + 28, 13.2, unlocked ? t.ink : t.muted, 600, true);
        text(fitText(item.desc, achW - 62, 9.3, 400, false), x + 55, y + 46, 9.3, unlocked ? t.muted : t.faint);
        addDocHit(x, y, achW, achH, "achievement-" + item.id, item.name, function () {
          showToast(unlocked ? item.name + " · 已点亮" : item.name + " · " + item.desc);
          sound("tap");
        });
      });
      docY += 4 * (achH + achGap) + 16;

      text("偏好与数据", pad, docY, 17, t.ink, 600, true);
      docY += 20;
      const settings = [
        {
          id: "sound",
          icon: p.settings.sound ? "sound" : "mute",
          label: "轻柔音效",
          sub: "合成 ASMR 反馈，不使用外部音频",
          type: "switch",
          on: p.settings.sound,
          action: function () { toggleSetting("sound"); }
        },
        {
          id: "haptics",
          icon: "haptics",
          label: "触感震动",
          sub: "取出与连击时的轻微反馈",
          type: "switch",
          on: p.settings.haptics,
          action: function () { toggleSetting("haptics"); }
        },
        {
          id: "tutorial",
          icon: "book",
          label: "新手引导",
          sub: "再看一遍三个基础动作",
          type: "arrow",
          action: function () { sound("tap"); openModal("tutorial"); }
        },
        {
          id: "about",
          icon: "info",
          label: "关于与说明",
          sub: "个人版 · 虚构解压玩法",
          type: "arrow",
          action: function () { sound("tap"); openModal("about"); }
        },
        {
          id: "reset",
          icon: "reset",
          label: "重置手账",
          sub: "清空全部进度，重新开始",
          type: "arrow",
          danger: true,
          action: function () { sound("tap"); openModal("confirmReset"); }
        }
      ];
      settings.forEach(function (item) {
        const h = 55;
        rrFill(pad, docY, cardW, h, 17, rgba(t.card, 0.7));
        rrStroke(pad, docY, cardW, h, 17, t.line, 1);
        drawIcon(item.icon, pad + 27, docY + 27.5, 20, item.danger ? t.blush : t.accent, 1.55);
        text(item.label, pad + 48, docY + 23, 13.2, item.danger ? t.accent : t.ink, 600);
        text(item.sub, pad + 48, docY + 40, 9.5, t.muted);
        if (item.type === "switch") drawSwitch(pad + cardW - 58, docY + 15.5, item.on);
        else drawIcon("chevron-right", pad + cardW - 24, docY + 27.5, 15, t.muted);
        addDocHit(pad, docY, cardW, h, "setting-" + item.id, item.label, item.action);
        docY += h + 8;
      });
      docY += 12;
      const note = "本作品是虚构的解压护理游戏，不提供医疗建议。现实中的皮肤问题请咨询专业医生。";
      wrapLines(note, cardW - 20, 9.5, 400, false).forEach(function (line, index) {
        text(line, w / 2, docY + 12 + index * 15, 9.5, t.faint, 400, false, "center");
      });
      docY += 54;
      ctx.restore();
      ui.maxScroll = Math.max(0, docY - (clipBottom - headerH));
      ui.scrollY = clamp(ui.scrollY, 0, ui.maxScroll);
      drawBottomNav();
    }

    function pad2(value) {
      return String(value).padStart(2, "0");
    }

    function drawResult() {
      const result = ui.result;
      if (!result) {
        setScreen("home");
        return;
      }
      const t = theme();
      const w = view.w;
      const pad = 18;
      const cardW = w - pad * 2;
      const cardY = view.safeTop + 46;
      const actionsTop = view.h - view.safeBottom - 112;
      const cardH = Math.max(430, actionsTop - cardY - 12);
      const scaleY = clamp(cardH / 662, 0.66, 1);
      const fontScale = clamp(0.82 + (scaleY - 0.66) * 0.55, 0.82, 1);
      const sy = function (value) { return cardY + value * scaleY; };
      const fs = function (value) { return value * fontScale; };

      text("澄净事务所 · 护理凭证", pad, view.safeTop + 20, 10, t.muted, 500);
      text(result.completedAt.replace(/-/g, "."), w - pad, view.safeTop + 20, 10, t.muted, 500, false, "right");

      rrFill(pad, cardY, cardW, cardH, 28, t.card);
      rrStroke(pad, cardY, cardW, cardH, 28, t.line, 1);
      ctx.save();
      rrPath(ctx, pad, cardY, cardW, cardH, 28);
      ctx.clip();
      ctx.strokeStyle = rgba(t.accent, 0.07);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pad + cardW - 12, cardY + 12, 102, Math.PI * 0.2, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pad + cardW - 12, cardY + 12, 132, Math.PI * 0.28, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();

      const modeLabel = result.mode === "case" ? "APPOINTMENT" : result.mode === "daily" ? "DAILY MICRO" : "FREE ZEN";
      text(spaced(modeLabel), pad + 24, sy(30), fs(8), t.muted, 500);
      const sealX = pad + cardW - 48;
      const sealY = sy(42);
      ctx.fillStyle = t.accentSoft;
      ctx.beginPath();
      ctx.arc(sealX, sealY, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(t.accent, 0.55);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sealX, sealY, 21, 0, Math.PI * 2);
      ctx.stroke();
      text(result.mode === "zen" ? "净" : result.rating, sealX, sealY + 1, fs(22), t.accent, 600, true, "center", "middle");

      text(result.title, pad + 24, sy(66), fs(11), t.accent, 600);
      text(fitText(result.caseTitle, cardW - 126, fs(25), 600, true), pad + 24, sy(97), fs(25), t.ink, 600, true);
      text(result.patient + " · " + result.ratingText, pad + 24, sy(119), fs(11), t.muted);

      const starY = sy(146);
      if (result.mode !== "zen") {
        for (let i = 0; i < 3; i += 1) {
          const x = pad + 24 + i * 30;
          drawStar(x, starY, fs(12), i < result.stars ? "#E8B54E" : rgba(t.ink, 0.14), i < result.stars);
        }
        text(result.stars + " 星护理", pad + 114, starY, fs(10.5), t.muted, 500, false, "left", "middle");
      } else {
        drawIcon("wave", pad + 34, starY, 20, t.olive, 1.6);
        text("不计星级，只记录此刻的松弛", pad + 58, starY, fs(10.5), t.muted, 500, false, "left", "middle");
      }

      text(result.score, pad + 24, sy(218), fs(46), t.ink, 600, true);
      text("综合评分", pad + 26, sy(239), fs(9.5), t.muted, 500);
      const detailX = pad + cardW - 24;
      text("手法 " + result.baseScore, detailX, sy(195), fs(10.4), t.muted, 500, false, "right");
      text("修护 +" + result.careBonus + " · 软化 +" + result.softBonus, detailX, sy(213), fs(10.4), t.muted, 500, false, "right");
      text("节奏 +" + result.timeBonus + (result.redPenalty ? " · 泛红 -" + result.redPenalty : ""), detailX, sy(231), fs(10.4), result.redPenalty ? t.blush : t.muted, 500, false, "right");

      ctx.strokeStyle = t.line;
      ctx.beginPath();
      ctx.moveTo(pad + 24, sy(256));
      ctx.lineTo(pad + cardW - 24, sy(256));
      ctx.stroke();

      const statItems = [
        { value: String(result.cleared), label: "清除角栓" },
        { value: "x" + result.maxCombo, label: "最高连击" },
        { value: formatClock(result.elapsed), label: "护理用时" }
      ];
      const statW = (cardW - 48) / 3;
      statItems.forEach(function (item, index) {
        const cx = pad + 24 + statW * (index + 0.5);
        text(item.value, cx, sy(289), fs(21), t.ink, 600, true, "center");
        text(item.label, cx, sy(307), fs(9.5), t.muted, 400, false, "center");
      });

      const specY = sy(330);
      const specH = 128 * scaleY;
      rrFill(pad + 20, specY, cardW - 40, specH, 20, rgba(t.accentSoft, 0.48));
      const specimen = C.SPECIMENS.find(function (item) { return item.id === result.specimenId; });
      if (specimen) {
        drawSpecimen(specimen.id, pad + 63, specY + specH / 2, 80 * Math.max(0.78, scaleY), false);
        const tx = pad + 108;
        const rarity = C.RARITIES[specimen.rarity];
        drawPill(result.specimenNew ? "NEW · 新收录" : "再次遇见", tx, specY + 15, {
          bg: result.specimenNew ? t.dark : rgba(t.card, 0.8),
          color: result.specimenNew ? t.onDark : t.muted,
          size: fs(9),
          h: 21,
          padX: 8
        });
        text(specimen.name, tx, specY + 58, fs(19), t.ink, 600, true);
        text(rarity.name + " · 图鉴", pad + cardW - 32, specY + 54, fs(9.5), rarity.color, 600, false, "right");
        paragraph(specimen.desc, tx, specY + 70, cardW - 140, fs(10.2), fs(15), t.muted, 400, false, 2);
      }

      const rewardY = sy(474);
      drawPill("净肤币 +" + result.coins, pad + 24, rewardY, {
        bg: t.accentSoft,
        color: t.accent,
        size: fs(10.5),
        weight: 600,
        h: 28 * Math.max(0.86, scaleY),
        padX: 10
      });
      const firstPillW = measure("净肤币 +" + result.coins, fs(10.5), 600, false) + 20;
      drawPill("经验 +" + result.xp, pad + 33 + firstPillW, rewardY, {
        bg: t.paper,
        color: t.ink,
        size: fs(10.5),
        weight: 600,
        h: 28 * Math.max(0.86, scaleY),
        padX: 10
      });
      if (result.levelAfter > result.levelBefore) {
        text("升级 Lv." + result.levelAfter, pad + cardW - 24, rewardY + 14, fs(11), t.accent, 600, false, "right", "middle");
      } else if (result.dailyFirst) {
        text("每日限定 +60", pad + cardW - 24, rewardY + 14, fs(10.5), t.accent, 600, false, "right", "middle");
      }

      const achNames = result.achievements.map(function (id) {
        const match = C.ACHIEVEMENTS.find(function (item) { return item.id === id; });
        return match ? match.name : "";
      }).filter(Boolean);
      const footText = achNames.length
        ? "新成就 · " + achNames.join(" / ")
        : result.firstClear
          ? "新预约已记录，下一份预约已经为你留好"
          : "这一页已经安静地收进你的护理手账";
      text(fitText(footText, cardW - 48, fs(10), 500, false), pad + 24, sy(527), fs(10), achNames.length ? t.accent : t.muted, 500);

      const bottomY = sy(574);
      ctx.strokeStyle = t.line;
      ctx.beginPath();
      ctx.moveTo(pad + 24, bottomY);
      ctx.lineTo(pad + cardW - 24, bottomY);
      ctx.stroke();
      ctx.fillStyle = rgba(t.accent, 0.55);
      ctx.beginPath();
      ctx.arc(pad + 31, bottomY + 27, 3, 0, Math.PI * 2);
      ctx.fill();
      text("温柔一点，皮肤会记得。", pad + 42, bottomY + 27, fs(12.5), t.muted, 500, true, "left", "middle");
      drawIcon("sparkle", pad + cardW - 31, bottomY + 27, 17, t.accent);

      const actions = getResultActions();
      rrFill(pad, actionsTop, cardW, 48, 24, t.dark);
      text(actions[0].label, w / 2, actionsTop + 24.5, 13.5, t.onDark, 600, false, "center", "middle");
      addHit(pad, actionsTop, cardW, 48, actions[0].id, actions[0].label, actions[0].onClick);

      const secondaryY = actionsTop + 56;
      const secW = (cardW - 10) / 2;
      actions.slice(1).forEach(function (action, index) {
        const x = pad + index * (secW + 10);
        rrFill(x, secondaryY, secW, 42, 21, rgba(t.card, 0.82));
        rrStroke(x, secondaryY, secW, 42, 21, t.line, 1);
        text(action.label, x + secW / 2, secondaryY + 21.5, 11.8, t.ink, 600, false, "center", "middle");
        addHit(x, secondaryY, secW, 42, action.id, action.label, action.onClick);
      });
    }

    function drawWarmZones() {
      if (!run) return;
      const u = view.u;
      run.warmZones.forEach(function (zone, zoneIndex) {
        const a = clamp(zone.life / zone.max, 0, 1);
        const gradient = ctx.createRadialGradient(zone.x, zone.y - 5 * u, zone.r * 0.08, zone.x, zone.y, zone.r);
        gradient.addColorStop(0, "rgba(255,244,224," + (0.25 * a).toFixed(3) + ")");
        gradient.addColorStop(0.5, "rgba(255,220,183," + (0.12 * a).toFixed(3) + ")");
        gradient.addColorStop(1, "rgba(255,210,170,0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(zone.x, zone.y, zone.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = "rgba(255,252,244," + (0.2 * a).toFixed(3) + ")";
        ctx.lineWidth = 1.3 * u;
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i += 1) {
          const ox = zone.x + (i - 1) * 20 * u + Math.sin(time * 1.7 + zoneIndex + i) * 7 * u;
          const oy = zone.y - 12 * u + i * 4 * u - (1 - a) * 28 * u;
          ctx.beginPath();
          ctx.moveTo(ox, oy + 20 * u);
          ctx.bezierCurveTo(ox - 11 * u, oy + 8 * u, ox + 11 * u, oy, ox, oy - 13 * u);
          ctx.stroke();
        }
        ctx.restore();
      });
    }

    function drawRemovedPores() {
      const u = view.u;
      run.spots.forEach(function (spot) {
        if (spot.state !== "removed") return;
        const age = run.elapsed - spot.removedAt;
        if (age > 6) return;
        const fade = clamp(1 - age / 5.5, 0, 1);
        const glow = ctx.createRadialGradient(spot.x, spot.y, 1, spot.x, spot.y, 22 * u);
        glow.addColorStop(0, "rgba(255,246,226," + (0.32 * fade).toFixed(3) + ")");
        glow.addColorStop(0.45, "rgba(255,231,206," + (0.12 * fade).toFixed(3) + ")");
        glow.addColorStop(1, "rgba(255,231,206,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, 22 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(100,57,39," + (0.3 * fade).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(spot.x, spot.y + 1 * u, 1.7 * u, 0, Math.PI * 2);
        ctx.fill();
        if (age < 1.15) {
          const p = age / 1.15;
          ctx.strokeStyle = "rgba(255,247,228," + (0.55 * (1 - p)).toFixed(3) + ")";
          ctx.lineWidth = 1.6 * u;
          ctx.beginPath();
          ctx.arc(spot.x, spot.y, (12 + easeOutCubic(p) * 28) * u, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    function drawActiveSpot(spot) {
      const u = view.u;
      const r = spot.r * u;
      const info = spot.info;
      const isPulling = run.hand.targetId === spot.id && spot.pull > 0;
      const angle = ((spot.variant % 100) - 50) * 0.004;

      ctx.save();
      ctx.translate(spot.x, spot.y);

      if (spot.soft > 0.08) {
        const warm = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.6);
        warm.addColorStop(0, "rgba(255,232,200," + (0.16 * spot.soft).toFixed(3) + ")");
        warm.addColorStop(1, "rgba(255,232,200,0)");
        ctx.fillStyle = warm;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (spot.type === "whitehead" || spot.type === "deep") {
        const red = ctx.createRadialGradient(0, 1 * u, r * 0.35, 0, 1 * u, r * 2.1);
        red.addColorStop(0, spot.opened ? "rgba(190,69,64,0.34)" : "rgba(206,113,98,0.24)");
        red.addColorStop(1, "rgba(206,113,98,0)");
        ctx.fillStyle = red;
        ctx.beginPath();
        ctx.arc(0, 1 * u, r * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      if (spot.soft > 0.55 && spot.type !== "whitehead" && spot.type !== "milia") {
        ctx.fillStyle = "rgba(255,249,232," + (0.28 + spot.soft * 0.28).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(-r * 0.55, -r * 0.75, r * 0.28, r * 0.48, -0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      if (spot.type === "blackhead" || spot.type === "deep" || spot.type === "glitter") {
        const dark = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r * 1.03);
        dark.addColorStop(0, "rgba(92,51,38,0.42)");
        dark.addColorStop(0.72, "rgba(67,37,29,0.64)");
        dark.addColorStop(1, "rgba(195,121,100,0.18)");
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,216,186,0.2)";
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.87, Math.PI * 0.8, Math.PI * 1.75);
        ctx.stroke();

        ctx.save();
        ctx.rotate(angle - 0.18);
        const gradient = ctx.createLinearGradient(-r * 0.4, -r, r * 0.55, r * 0.85);
        if (spot.type === "glitter") {
          gradient.addColorStop(0, "#FFF1BA");
          gradient.addColorStop(0.35, "#E3B054");
          gradient.addColorStop(1, "#9A622D");
        } else if (spot.type === "deep") {
          gradient.addColorStop(0, "#D2A06B");
          gradient.addColorStop(0.45, "#94603A");
          gradient.addColorStop(1, "#603B26");
        } else {
          gradient.addColorStop(0, spot.soft > 0.65 ? "#DDB383" : "#BE8A5D");
          gradient.addColorStop(0.5, "#8D5C3C");
          gradient.addColorStop(1, "#573723");
        }
        ctx.fillStyle = gradient;
        ctx.beginPath();
        const lift = isPulling ? spot.pull * 25 * u : 0;
        ctx.ellipse(0, -r * 0.16 - lift, r * (spot.layers > 1 ? 0.56 : 0.44), r * (spot.layers > 1 ? 1.02 : 0.68), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,247,224,0.48)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.14, -r * 0.48 - lift, r * 0.14, r * 0.32, 0.12, 0, Math.PI * 2);
        ctx.fill();
        if (spot.layers > 1) {
          ctx.strokeStyle = "rgba(255,226,181,0.36)";
          ctx.lineWidth = 1.2 * u;
          ctx.beginPath();
          ctx.moveTo(r * 0.04, -r * 0.82 - lift);
          ctx.quadraticCurveTo(-r * 0.25, -r * 0.15 - lift, r * 0.05, r * 0.58 - lift);
          ctx.stroke();
        }
        ctx.restore();
        if (spot.type === "glitter") {
          for (let i = 0; i < 3; i += 1) {
            const a = time * 1.8 + i * 2.1 + spot.variant;
            const sx = Math.cos(a) * r * 1.45;
            const sy = Math.sin(a * 1.3) * r * 1.1 - r * 0.2;
            drawSparkShape(sx, sy, (2.4 + (i % 2) * 1.3) * u, "#FFF4C4", 0.6 + 0.35 * Math.sin(time * 4 + i));
          }
        }
      } else if (spot.type === "whitehead") {
        if (spot.opened) {
          ctx.fillStyle = "rgba(93,48,38,0.76)";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(206,87,78,0.5)";
          ctx.lineWidth = 2.2 * u;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "rgba(249,232,207,0.88)";
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.23, r * 0.31, -0.25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const dome = ctx.createRadialGradient(-r * 0.36, -r * 0.46, r * 0.08, 0, 0, r * 1.2);
          dome.addColorStop(0, "#FFFDF4");
          dome.addColorStop(0.5, "#F3DFC2");
          dome.addColorStop(1, "#D2A77F");
          ctx.fillStyle = dome;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.04, r * 0.94, angle, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(209,164,101,0.42)";
          ctx.beginPath();
          ctx.arc(0, r * 0.08, r * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,249,0.8)";
          ctx.beginPath();
          ctx.ellipse(-r * 0.36, -r * 0.42, r * 0.22, r * 0.12, -0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (spot.type === "milia") {
        const pearl = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.05, 0, 0, r * 1.05);
        pearl.addColorStop(0, "#FFFFFF");
        pearl.addColorStop(0.55, "#F8EBDA");
        pearl.addColorStop(1, "#D9BD9C");
        ctx.fillStyle = pearl;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,251,0.72)";
        ctx.lineWidth = 1.3 * u;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.58, Math.PI * 0.95, Math.PI * 1.45);
        ctx.stroke();
      }

      if (isPulling) {
        const lift = spot.pull * 27 * u;
        ctx.strokeStyle = "rgba(136,82,48,0.76)";
        ctx.lineWidth = Math.max(2, (5.5 - spot.pull * 3.5) * u);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.2 - lift);
        ctx.quadraticCurveTo(4 * u, -lift * 0.5, 0, -r * 0.25);
        ctx.stroke();
        const gradient = ctx.createLinearGradient(-r, -lift - r, r, -lift + r);
        gradient.addColorStop(0, "#D3A26E");
        gradient.addColorStop(0.55, "#9E6941");
        gradient.addColorStop(1, "#6B4228");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55 - lift, r * (0.58 - spot.pull * 0.08), r * (0.76 + spot.pull * 0.25), 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,240,213,0.52)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.17, -r * 0.8 - lift, r * 0.14, r * 0.24, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      if (run.pressureTarget === spot.id) {
        const radius = (r + 11 * u) * lerp(1.16, 0.9, run.pressure);
        ctx.strokeStyle = "rgba(46,40,35,0.18)";
        ctx.lineWidth = 5.5 * u;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,250,240,0.94)";
        ctx.lineWidth = 3.2 * u;
        ctx.beginPath();
        ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * run.pressure);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,246,230,0.78)";
        ctx.beginPath();
        ctx.arc(Math.cos(-Math.PI / 2 + Math.PI * 2 * run.pressure) * radius, Math.sin(-Math.PI / 2 + Math.PI * 2 * run.pressure) * radius, 2.5 * u, 0, Math.PI * 2);
        ctx.fill();
      } else if (spot.pulse > 0.05) {
        ctx.strokeStyle = "rgba(255,246,228," + (0.48 * spot.pulse).toFixed(3) + ")";
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        ctx.arc(0, 0, (r + 6 * u) + (1 - spot.pulse) * 8 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawMaskOverlay() {
      if (!run || !run.mask) return;
      const mask = run.mask;
      const u = view.u;
      const rng = seededRandom(mask.seed);
      const r = mask.r;
      const rub = mask.rub;
      ctx.save();
      ctx.translate(mask.x, mask.y);
      ctx.fillStyle = "rgba(239,216,195," + lerp(0.88, 0.56, rub).toFixed(3) + ")";
      ctx.strokeStyle = "rgba(255,247,236,0.8)";
      ctx.lineWidth = 1.5 * u;
      ctx.beginPath();
      const blobs = 9;
      for (let i = 0; i <= blobs; i += 1) {
        const angle = (i / blobs) * Math.PI * 2;
        const wobble = 0.82 + rng() * 0.22;
        const px = Math.cos(angle) * r * wobble * 0.92;
        const py = Math.sin(angle) * r * wobble * 0.78;
        if (i === 0) ctx.moveTo(px, py);
        else {
          const prevAngle = ((i - 0.5) / blobs) * Math.PI * 2;
          const bulge = 1.08 + rng() * 0.12;
          ctx.quadraticCurveTo(Math.cos(prevAngle) * r * bulge, Math.sin(prevAngle) * r * bulge * 0.82, px, py);
        }
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "rgba(190,148,112,0.3)";
      for (let i = 0; i < 22; i += 1) {
        const px = (rng() - 0.5) * r * 1.7;
        const py = (rng() - 0.5) * r * 1.4;
        ctx.beginPath();
        ctx.arc(px, py, (0.8 + rng() * 1.4) * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255,249,240,0.34)";
      ctx.lineWidth = 1.1 * u;
      for (let i = 0; i < 4; i += 1) {
        const yy = (i - 1.5) * r * 0.27;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, yy);
        ctx.bezierCurveTo(-r * 0.28, yy - 12 * u, r * 0.28, yy + 12 * u, r * 0.72, yy);
        ctx.stroke();
      }
      if (rub > 0.25) {
        ctx.fillStyle = "rgba(255,248,237," + (rub * 0.34).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(r * (0.28 - rub * 0.14), -r * 0.28, r * 0.24, r * (0.08 + rub * 0.2), -0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(255,251,244,0.82)";
      ctx.lineWidth = 2.4 * u;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rub);
      ctx.stroke();
      ctx.restore();
      if (rub < 0.99) {
        const label = rub > 0.04 ? "揉开 " + Math.round(rub * 100) + "%" : "来回揉开导出膜";
        const tw = measure(label, 10, 600, false) + 22;
        rrFill(mask.x - tw / 2, mask.y + r * 0.72, tw, 25, 12.5, rgba(theme().dark, 0.86));
        text(label, mask.x, mask.y + r * 0.72 + 13, 10, theme().onDark, 600, false, "center", "middle");
      }
    }

    function drawCareGlow() {
      if (!run || run.phase !== 2) return;
      const stage = stageRect();
      const cellW = stage.w / GRID_COLS;
      const cellH = stage.h / GRID_ROWS;
      const trails = run.trail;
      trails.forEach(function (trail) {
        const a = clamp(trail.life / trail.max, 0, 1);
        const color = trail.type === "toner" ? "224,243,239" : "255,232,209";
        const gradient = ctx.createRadialGradient(trail.x, trail.y, 2, trail.x, trail.y, trail.size * 1.5);
        gradient.addColorStop(0, "rgba(" + color + "," + (0.13 * a).toFixed(3) + ")");
        gradient.addColorStop(0.55, "rgba(" + color + "," + (0.055 * a).toFixed(3) + ")");
        gradient.addColorStop(1, "rgba(" + color + ",0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(trail.x, trail.y, trail.size * 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
      const grids = [run.tonerGrid, run.creamGrid];
      grids.forEach(function (grid, gridIndex) {
        for (let i = 0; i < grid.length; i += 1) {
          if (!grid[i]) continue;
          const col = i % GRID_COLS;
          const row = Math.floor(i / GRID_COLS);
          const cx = stage.x + (col + 0.5) * cellW;
          const cy = stage.y + (row + 0.5) * cellH;
          const phase = time * 1.25 + i * 0.83 + gridIndex;
          const alpha = 0.12 + 0.1 * (0.5 + 0.5 * Math.sin(phase));
          drawSparkShape(cx + Math.sin(i * 2.7) * cellW * 0.23, cy + Math.cos(i * 1.9) * cellH * 0.22, (2 + (i % 3)) * view.u, gridIndex === 0 ? "#E7F5F1" : "#FFE8CE", alpha);
        }
      });
      const coverage = careCoverage(0) * 0.5 + careCoverage(1) * 0.5;
      if (coverage > 0) {
        const glow = ctx.createRadialGradient(stage.x + stage.w * 0.5, stage.y + stage.h * 0.46, 10, stage.x + stage.w * 0.5, stage.y + stage.h * 0.46, stage.w * 0.72);
        glow.addColorStop(0, "rgba(255,247,235," + (coverage * 0.1).toFixed(3) + ")");
        glow.addColorStop(1, "rgba(255,247,235,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, stage.y, view.w, stage.h);
      }
    }

    function drawParticles() {
      if (!run) return;
      run.particles.forEach(function (particle) {
        const life = clamp(particle.life / particle.max, 0, 1);
        ctx.save();
        ctx.globalAlpha = particle.alpha * Math.min(1, life * 1.7);
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rot);
        if (particle.shape === "spark") {
          drawSparkShape(0, 0, particle.size * 1.55, particle.color, 1);
        } else if (particle.shape === "steam") {
          ctx.strokeStyle = particle.color;
          ctx.lineWidth = 2 * view.u;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-particle.size * 0.55, particle.size * 0.45);
          ctx.bezierCurveTo(-particle.size, 0, particle.size * 0.2, -particle.size * 0.2, -particle.size * 0.2, -particle.size * 0.7);
          ctx.moveTo(particle.size * 0.35, particle.size * 0.45);
          ctx.bezierCurveTo(-particle.size * 0.05, 0, particle.size * 0.9, -particle.size * 0.2, particle.size * 0.45, -particle.size * 0.65);
          ctx.stroke();
        } else if (particle.shape === "flake") {
          rrPath(ctx, -particle.size, -particle.size * 0.5, particle.size * 2, particle.size, particle.size * 0.42);
          ctx.fillStyle = particle.color;
          ctx.fill();
        } else if (particle.shape === "drop") {
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.moveTo(0, -particle.size * 1.5);
          ctx.bezierCurveTo(particle.size * 1.1, -particle.size * 0.2, particle.size * 0.95, particle.size, 0, particle.size);
          ctx.bezierCurveTo(-particle.size * 0.95, particle.size, -particle.size * 1.1, -particle.size * 0.2, 0, -particle.size * 1.5);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.6)";
          ctx.beginPath();
          ctx.arc(-particle.size * 0.24, -particle.size * 0.05, particle.size * 0.22, 0, Math.PI * 2);
          ctx.fill();
        } else if (particle.shape === "circle") {
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, particle.size * 1.15, particle.size * 0.75, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,247,230,0.5)";
          ctx.beginPath();
          ctx.ellipse(-particle.size * 0.28, -particle.size * 0.28, particle.size * 0.35, particle.size * 0.2, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }

    function drawFloaters() {
      if (!run) return;
      run.floaters.forEach(function (floater) {
        const life = clamp(floater.life / floater.max, 0, 1);
        ctx.save();
        ctx.globalAlpha = Math.min(1, life * 2.4);
        setText(13.5 * floater.scale * view.u, floater.color, 600, false, "center", "middle");
        ctx.shadowColor = "rgba(255,250,240,0.9)";
        ctx.shadowBlur = 7;
        ctx.fillText(floater.text, floater.x, floater.y);
        ctx.restore();
      });
    }

    function drawSteamCurl(x, y, scale, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha == null ? 0.55 : alpha;
      ctx.strokeStyle = "#FFFDF7";
      ctx.lineWidth = 2.2 * scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 15 * scale, y + 8 * scale);
      ctx.bezierCurveTo(x - 27 * scale, y - 3 * scale, x - 3 * scale, y - 10 * scale, x - 14 * scale, y - 25 * scale);
      ctx.moveTo(x + 4 * scale, y + 7 * scale);
      ctx.bezierCurveTo(x - 8 * scale, y - 5 * scale, x + 16 * scale, y - 12 * scale, x + 4 * scale, y - 28 * scale);
      ctx.moveTo(x + 22 * scale, y + 8 * scale);
      ctx.bezierCurveTo(x + 10 * scale, y - 2 * scale, x + 33 * scale, y - 10 * scale, x + 22 * scale, y - 22 * scale);
      ctx.stroke();
      ctx.restore();
    }

    function drawToolCursor() {
      if (!run || ui.modal || !hand.seen) return;
      const stage = stageRect();
      const u = view.u;
      const x = hand.x;
      const y = hand.y;
      const inStage = x > 4 && x < view.w - 4 && y > stage.y - 24 && y < stage.y + stage.h + 34;
      if (!inStage && !hand.down) return;
      const tool = run.phase === 0 ? "towel" : run.phase === 2 ? (run.careStep === 0 ? "toner" : "cream") : run.tool;

      ctx.save();
      if (tool === "towel") {
        ctx.translate(x, y + 4 * u);
        ctx.rotate(-0.12 + Math.sin((run.elapsed || 0) * 2.4) * (hand.down ? 0.025 : 0));
        ctx.shadowColor = "rgba(62,37,24,0.28)";
        ctx.shadowBlur = 14 * u;
        ctx.shadowOffsetY = 6 * u;
        const cloth = ctx.createLinearGradient(-44 * u, -30 * u, 44 * u, 32 * u);
        cloth.addColorStop(0, "rgba(255,252,244,0.94)");
        cloth.addColorStop(0.55, "rgba(243,229,211,0.9)");
        cloth.addColorStop(1, "rgba(222,198,172,0.86)");
        rrPath(ctx, -46 * u, -27 * u, 92 * u, 54 * u, 18 * u);
        ctx.fillStyle = cloth;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(255,250,240,0.72)";
        ctx.lineWidth = 1.3 * u;
        ctx.stroke();
        rrPath(ctx, -42 * u, -16 * u, 84 * u, 38 * u, 14 * u);
        ctx.strokeStyle = "rgba(174,137,102,0.24)";
        ctx.stroke();
        ctx.strokeStyle = "rgba(173,137,105,0.22)";
        ctx.lineWidth = 0.9 * u;
        for (let i = 0; i < 7; i += 1) {
          const px = (-30 + i * 10) * u;
          ctx.beginPath();
          ctx.moveTo(px - 7 * u, -6 * u);
          ctx.lineTo(px + 6 * u, 17 * u);
          ctx.moveTo(px + 7 * u, -6 * u);
          ctx.lineTo(px - 6 * u, 17 * u);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255,255,252,0.55)";
        ctx.beginPath();
        ctx.ellipse(-25 * u, -18 * u, 15 * u, 4 * u, -0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (hand.down) {
          ctx.save();
          drawSteamCurl(x - 2 * u, y - 33 * u, u, 0.45);
          ctx.restore();
        }
        return;
      }

      if (tool === "extractor") {
        const ringR = lerp(17, 13.2, run.pressure || 0) * u;
        ctx.save();
        ctx.shadowColor = "rgba(39,29,25,0.32)";
        ctx.shadowBlur = 9 * u;
        ctx.shadowOffsetY = 5 * u;
        ctx.strokeStyle = "rgba(92,88,84,0.82)";
        ctx.lineWidth = 6.2 * u;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + ringR * 1.25, y - ringR * 1.1);
        ctx.lineTo(x + 45 * u, y - 62 * u);
        ctx.stroke();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(238,235,228,0.94)";
        ctx.lineWidth = 2.2 * u;
        ctx.beginPath();
        ctx.moveTo(x + ringR * 1.55, y - ringR * 1.45);
        ctx.lineTo(x + 43 * u, y - 61 * u);
        ctx.stroke();
        ctx.fillStyle = "rgba(47,43,40,0.18)";
        ctx.beginPath();
        ctx.arc(x, y, ringR + 1.2 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(93,88,83,0.68)";
        ctx.lineWidth = 6.4 * u;
        ctx.beginPath();
        ctx.arc(x, y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(244,241,234,0.98)";
        ctx.lineWidth = 3.8 * u;
        ctx.beginPath();
        ctx.arc(x, y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,252,0.82)";
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.arc(x, y, ringR + 0.7 * u, Math.PI * 1.06, Math.PI * 1.62);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "needle") {
        ctx.save();
        ctx.shadowColor = "rgba(39,29,25,0.3)";
        ctx.shadowBlur = 8 * u;
        ctx.shadowOffsetY = 4 * u;
        ctx.strokeStyle = "rgba(106,101,96,0.76)";
        ctx.lineWidth = 4.4 * u;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + 6 * u, y - 6 * u);
        ctx.lineTo(x + 42 * u, y - 50 * u);
        ctx.stroke();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(244,240,233,0.98)";
        ctx.lineWidth = 2.1 * u;
        ctx.beginPath();
        ctx.moveTo(x + 5 * u, y - 5 * u);
        ctx.lineTo(x + 40 * u, y - 47 * u);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,253,248,0.98)";
        ctx.beginPath();
        ctx.arc(x, y, 2.1 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "tweezers") {
        const open = run.hand.targetId ? 1 : 0;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.18);
        ctx.shadowColor = "rgba(39,29,25,0.28)";
        ctx.shadowBlur = 8 * u;
        ctx.shadowOffsetY = 4 * u;
        ctx.strokeStyle = "rgba(92,88,83,0.8)";
        ctx.lineWidth = 5.4 * u;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-4 * u, 0);
        ctx.bezierCurveTo(-10 * u, -18 * u, -21 * u, -38 * u, -18 * u, -58 * u);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(4 * u, 0);
        ctx.bezierCurveTo(10 * u, -18 * u, 23 * u, -38 * u, 15 * u, -58 * u);
        ctx.stroke();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(245,242,235,0.96)";
        ctx.lineWidth = 2.2 * u;
        ctx.beginPath();
        ctx.moveTo(-3.2 * u, -1 * u);
        ctx.bezierCurveTo(-9 * u, -18 * u, -19 * u, -38 * u, -17 * u, -57 * u);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(3.2 * u, -1 * u);
        ctx.bezierCurveTo(9 * u, -18 * u, 20 * u, -38 * u, 14 * u, -57 * u);
        ctx.stroke();
        if (open) {
          ctx.fillStyle = "rgba(255,248,230,0.86)";
          ctx.beginPath();
          ctx.arc(0, 1 * u, 3.4 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "mask") {
        ctx.save();
        ctx.strokeStyle = "rgba(255,250,240,0.88)";
        ctx.lineWidth = 1.8 * u;
        ctx.setLineDash([5 * u, 5 * u]);
        ctx.lineDashOffset = -time * 12 * u;
        ctx.beginPath();
        ctx.arc(x, y, 31 * u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(57,48,42,0.2)";
        ctx.lineWidth = 1 * u;
        ctx.beginPath();
        ctx.arc(x, y, 29 * u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,250,242,0.84)";
        ctx.shadowColor = "rgba(61,40,27,0.24)";
        ctx.shadowBlur = 7 * u;
        ctx.shadowOffsetY = 3 * u;
        ctx.beginPath();
        ctx.ellipse(x + 10 * u, y - 12 * u, 15 * u, 9 * u, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(222,188,156,0.72)";
        ctx.beginPath();
        ctx.ellipse(x + 11 * u, y - 13 * u, 8 * u, 4.5 * u, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "toner") {
        ctx.save();
        ctx.shadowColor = "rgba(52,44,38,0.26)";
        ctx.shadowBlur = 11 * u;
        ctx.shadowOffsetY = 5 * u;
        const gradient = ctx.createRadialGradient(x - 10 * u, y - 12 * u, 2, x, y, 32 * u);
        gradient.addColorStop(0, "rgba(255,255,251,0.98)");
        gradient.addColorStop(0.7, "rgba(247,241,232,0.94)");
        gradient.addColorStop(1, "rgba(222,215,205,0.92)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, 31 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(204,229,225,0.6)";
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        ctx.arc(x, y, 23 * u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(185,170,152,0.25)";
        ctx.setLineDash([2 * u, 5 * u]);
        ctx.beginPath();
        ctx.arc(x, y, 28 * u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(208,235,230,0.55)";
        ctx.beginPath();
        ctx.ellipse(x + 15 * u, y - 20 * u, 4.5 * u, 6.5 * u, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "cream") {
        ctx.save();
        ctx.shadowColor = "rgba(70,47,30,0.22)";
        ctx.shadowBlur = 10 * u;
        ctx.shadowOffsetY = 4 * u;
        const gradient = ctx.createRadialGradient(x - 9 * u, y - 10 * u, 2, x, y, 32 * u);
        gradient.addColorStop(0, "#FFFEF8");
        gradient.addColorStop(0.6, "#FFF0DF");
        gradient.addColorStop(1, "#EBCDB3");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x - 6 * u, y + 5 * u, 25 * u, 19 * u, -0.2, 0, Math.PI * 2);
        ctx.ellipse(x + 10 * u, y - 8 * u, 19 * u, 15 * u, 0.28, 0, Math.PI * 2);
        ctx.ellipse(x - 12 * u, y - 12 * u, 15 * u, 13 * u, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(255,255,252,0.74)";
        ctx.beginPath();
        ctx.ellipse(x - 12 * u, y - 17 * u, 7 * u, 3.2 * u, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(200,158,124,0.3)";
        ctx.lineWidth = 1.3 * u;
        ctx.beginPath();
        ctx.arc(x + 1 * u, y + 1 * u, 13 * u, -0.5, 2.2);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
        return;
      }
      ctx.restore();
    }

    function drawPlayHud(stage, dockTop) {
      const t = theme();
      const w = view.w;
      const u = view.u;
      const top = view.safeTop;
      const backCx = 32;
      const helpCx = w - 32;
      const barCy = top + 30;

      ctx.save();
      ctx.shadowColor = "rgba(45,31,23,0.16)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = rgba(t.paper, 0.92);
      ctx.beginPath();
      ctx.arc(backCx, barCy, 18, 0, Math.PI * 2);
      ctx.arc(helpCx, barCy, 18, 0, Math.PI * 2);
      rrPath(ctx, 58, top + 9, w - 116, 42, 19);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = rgba(t.ink, 0.13);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(backCx, barCy, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(helpCx, barCy, 18, 0, Math.PI * 2);
      ctx.stroke();
      rrStroke(58, top + 9, w - 116, 42, 19, rgba(t.ink, 0.12), 1);
      drawIcon("back", backCx, barCy, 19, t.ink, 1.8);
      drawIcon("help", helpCx, barCy, 19, t.ink, 1.7);
      addHit(14, top + 12, 36, 36, "play-back", "暂停与返回", function () {
        openModal("pause");
      });
      addHit(w - 50, top + 12, 36, 36, "play-help", "玩法说明", function () {
        sound("tap");
        openModal("help");
      });
      const caseLabel = run.mode === "case" ? "预约 " + run.caseDef.no : run.mode === "daily" ? "每日微距" : "自由护理";
      text(caseLabel + " · " + phaseName(), w / 2, top + 22, 9.2, t.accent, 600, false, "center", "middle");
      text(fitText(run.caseDef.title, w - 138, 13.5, 600, true), w / 2, top + 38, 13.5, t.ink, 600, true, "center", "middle");

      const stepY = top + 60;
      const stepGap = 6;
      const stepW = (w - 28 - stepGap * 2) / 3;
      const labels = ["热敷", "净肤", "修护"];
      labels.forEach(function (label, index) {
        const x = 14 + index * (stepW + stepGap);
        const current = index === run.phase;
        const done = index < run.phase;
        const pulse = current && run.phasePulse > 0 ? 1 + run.phasePulse * 0.14 : 1;
        ctx.save();
        ctx.translate(x + stepW / 2, stepY + 15.5);
        ctx.scale(pulse, pulse);
        rrFill(-stepW / 2, -15.5, stepW, 31, 15.5, current ? t.dark : done ? rgba(t.card, 0.9) : rgba(t.card, 0.65));
        if (!current) rrStroke(-stepW / 2, -15.5, stepW, 31, 15.5, rgba(t.ink, done ? 0.16 : 0.08), 1);
        const fg = current ? t.onDark : done ? t.accent : t.muted;
        const cx = -stepW / 2 + 20;
        if (done) {
          ctx.fillStyle = t.accent;
          ctx.beginPath();
          ctx.arc(cx, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();
          drawIcon("check", cx, 0, 11, t.onDark, 2);
        } else {
          ctx.strokeStyle = current ? rgba(t.onDark, 0.52) : rgba(t.muted, 0.45);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, 0, 8.5, 0, Math.PI * 2);
          ctx.stroke();
          text(index + 1, cx, 0.5, 9.5, fg, 600, false, "center", "middle");
        }
        text(label, cx + 16, 0.5, 11.5, fg, current || done ? 600 : 500, false, "left", "middle");
        ctx.restore();
      });

      const statusY = top + 98;
      let leftLabel = "";
      if (run.phase === 0) leftLabel = "已软化 " + warmedCount() + " / " + run.spots.length;
      else if (run.phase === 1) leftLabel = "已清 " + run.clearCount + " / " + run.spots.length;
      else leftLabel = (run.careStep === 0 ? "爽肤" : "修护") + " " + Math.round(careCoverage(run.careStep) * 100) + "%";
      const leftW = measure(leftLabel, 10.5, 600, false) + 22;
      rrFill(14, statusY, leftW, 24, 12, rgba(t.card, 0.88));
      rrStroke(14, statusY, leftW, 24, 12, rgba(t.ink, 0.1), 1);
      text(leftLabel, 14 + leftW / 2, statusY + 12.5, 10.5, t.ink, 600, false, "center", "middle");
      const timer = formatClock(run.elapsed);
      const timeW = measure(timer, 10.5, 600, false) + 24;
      const timeX = w - 14 - timeW;
      rrFill(timeX, statusY, timeW, 24, 12, rgba(t.card, 0.88));
      rrStroke(timeX, statusY, timeW, 24, 12, rgba(t.ink, 0.1), 1);
      text(timer, timeX + timeW / 2, statusY + 12.5, 10.5, t.ink, 600, false, "center", "middle");
      if (run.combo >= 2 && run.comboTimer > 0 && run.phase !== 0) {
        const comboText = "x" + run.combo + " 连击";
        const comboW = measure(comboText, 10.8, 600, false) + 34;
        const comboX = w / 2 - comboW / 2;
        rrFill(comboX, statusY - 1, comboW, 26, 13, rgba(t.dark, 0.84));
        drawIcon("flame", comboX + 15, statusY + 12, 14, "#F1C76B", 1.8);
        text(comboText, comboX + 25, statusY + 12.5, 10.8, t.onDark, 600, false, "left", "middle");
        const remain = clamp(run.comboTimer / 7.5, 0, 1);
        rrFill(comboX + 7, statusY + 22.5, (comboW - 14) * remain, 2, 1, "#E7B95E");
      }
    }

    function drawHintBubble(stage, dockTop) {
      if (!run || !run.hint.life || ui.modal) return;
      const alpha = Math.min(1, run.hint.life / 0.35) * Math.min(1, (run.hint.max - run.hint.life) / 0.18 + 0.2);
      if (alpha <= 0.01) return;
      const t = theme();
      const maxW = view.w - 34;
      const label = fitText(run.hint.text, maxW - 28, 11, 500, false);
      const width = measure(label, 11, 500, false) + 28;
      const x = (view.w - width) / 2;
      const y = dockTop - 39;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "rgba(37,26,20,0.2)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      rrFill(x, y, width, 29, 14.5, run.hint.tone === "warn" ? rgba("#7A3D37", 0.92) : rgba(t.dark, 0.88));
      ctx.shadowColor = "transparent";
      text(label, view.w / 2, y + 15, 11, t.onDark, 500, false, "center", "middle");
      ctx.restore();
    }

    function drawPlay() {
      if (!run) {
        setScreen("home");
        return;
      }
      const t = theme();
      const w = view.w;
      const h = view.h;
      const u = view.u;
      const scene = C.SCENES[run.caseDef.scene] || C.SCENES.nose;
      const stage = stageRect();
      const dockH = 154 + view.safeBottom;
      const dockTop = h - dockH;

      drawSceneImage(run.caseDef.scene, 0, 0, w, h, 0, scene.focus[0], scene.focus[1]);
      ctx.fillStyle = "rgba(255,244,232,0.045)";
      ctx.fillRect(0, 0, w, h);

      if (run.redness > 0.012) {
        const red = ctx.createRadialGradient(w * 0.5, stage.y + stage.h * 0.45, 20, w * 0.5, stage.y + stage.h * 0.45, w * 0.68);
        red.addColorStop(0, "rgba(190,67,60," + Math.min(0.2, run.redness * 0.42).toFixed(3) + ")");
        red.addColorStop(1, "rgba(190,67,60,0)");
        ctx.fillStyle = red;
        ctx.fillRect(0, stage.y - 20, w, stage.h + 40);
      }

      drawWarmZones();
      drawRemovedPores();
      run.spots.forEach(function (spot) {
        if (spot.state === "active" && !(run.mask && spot.masked)) drawActiveSpot(spot);
      });
      drawMaskOverlay();
      drawCareGlow();
      drawParticles();
      drawToolCursor();
      drawFloaters();

      const topShade = ctx.createLinearGradient(0, 0, 0, stage.y + 22);
      topShade.addColorStop(0, "rgba(37,28,23,0.34)");
      topShade.addColorStop(0.72, "rgba(37,28,23,0.14)");
      topShade.addColorStop(1, "rgba(37,28,23,0)");
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 0, w, stage.y + 22);
      const bottomShade = ctx.createLinearGradient(0, dockTop - 100, 0, dockTop + 8);
      bottomShade.addColorStop(0, "rgba(33,25,21,0)");
      bottomShade.addColorStop(1, "rgba(33,25,21,0.38)");
      ctx.fillStyle = bottomShade;
      ctx.fillRect(0, dockTop - 100, w, 108);

      drawPlayHud(stage, dockTop);
      drawHintBubble(stage, dockTop);
      drawPlayDock(stage, dockTop, dockH);
    }

    function drawDockButton(x, y, width, height, label, enabled, id, onClick, darkText) {
      const t = theme();
      rrFill(x, y, width, height, height / 2, enabled ? t.dark : rgba(t.ink, 0.075));
      text(label, x + width / 2, y + height / 2 + 0.5, 13, enabled ? t.onDark : darkText || t.muted, 600, false, "center", "middle");
      addHit(x, y, width, height, id, label, onClick);
    }

    function drawPlayDock(stage, dockTop, dockH) {
      const t = theme();
      const w = view.w;
      const u = view.u;
      ctx.save();
      ctx.shadowColor = "rgba(35,25,20,0.22)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = -4;
      rrFill(-5, dockTop, w + 10, dockH + 40, 26, rgba(t.card, 0.975));
      ctx.restore();
      ctx.strokeStyle = rgba(t.ink, 0.13);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, dockTop + 0.5);
      ctx.lineTo(w, dockTop + 0.5);
      ctx.stroke();
      rrFill(w / 2 - 18, dockTop + 8, 36, 4, 2, rgba(t.ink, 0.18));

      if (run.phase === 0) {
        const total = run.spots.length;
        const warmed = warmedCount();
        const ratio = warmed / total;
        const ready = ratio >= 0.62;
        text("热敷软化", 18, dockTop + 29, 16.5, t.ink, 600, true);
        text(warmed + " / " + total + " 已软化", w - 18, dockTop + 28, 11, ready ? t.accent : t.muted, 600, false, "right");
        rrFill(18, dockTop + 38, w - 36, 6, 3, rgba(t.ink, 0.1));
        rrFill(18, dockTop + 38, (w - 36) * ratio, 6, 3, ready ? t.accent : t.accent2);
        const markerX = 18 + (w - 36) * 0.62;
        ctx.fillStyle = rgba(t.card, 0.95);
        ctx.fillRect(markerX - 1, dockTop + 36, 2, 10);
        text("用热毛巾来回轻拂，至少软化六成角栓", 18, dockTop + 59, 10.3, t.muted);
        drawDockButton(18, dockTop + 73, w - 36, 46, ready ? "开始净肤  →" : "再热敷一会儿 · 已软化 " + Math.round(ratio * 100) + "%", ready, "phase-warm-next", advanceWarm);
        return;
      }

      if (run.phase === 1 && run.cleanDone) {
        ctx.fillStyle = t.accentSoft;
        ctx.beginPath();
        ctx.arc(44, dockTop + 46, 23, 0, Math.PI * 2);
        ctx.fill();
        drawIcon("check", 44, dockTop + 46, 25, t.accent, 2.2);
        text("净肤完成", 77, dockTop + 42, 18, t.ink, 600, true);
        text("每个小毛孔都在轻轻呼吸", 77, dockTop + 61, 10.5, t.muted);
        drawDockButton(18, dockTop + 86, w - 36, 46, "进入修护 · 镇静锁水  →", true, "phase-to-care", advanceToCare);
        return;
      }

      if (run.phase === 1) {
        const total = run.spots.length;
        text("净肤清理", 18, dockTop + 27, 15.5, t.ink, 600, true);
        text(run.clearCount + " / " + total, w - 18, dockTop + 27, 11.2, t.accent, 600, false, "right");
        rrFill(18, dockTop + 34, w - 36, 3, 1.5, rgba(t.ink, 0.09));
        rrFill(18, dockTop + 34, (w - 36) * (run.clearCount / total), 3, 1.5, t.accent);
        let guide = "按住黑头；白头先用微针开口";
        if (run.tool === "needle") guide = "轻点白头，给挤压器留一个小口";
        else if (run.tool === "tweezers") guide = "按住角栓后向上轻提 · 米粒粒专用";
        else if (run.tool === "mask") guide = run.maskCooldown > 0 && !run.mask ? "导出膜冷却中 · 还需 " + Math.ceil(run.maskCooldown) + " 秒" : run.mask ? "在膜上来回揉开，等它带走角栓" : "点击成片黑头贴膜，再在膜上来回揉开";
        text(fitText(guide, w - 36, 10.2, 400, false), 18, dockTop + 51, 10.2, t.muted);

        const tools = [
          { id: "extractor", sub: "按住加力" },
          { id: "needle", sub: "先开小口" },
          { id: "tweezers", sub: "向上轻提" },
          {
            id: "mask",
            sub: run.mask ? "揉开薄膜" : run.maskCooldown > 0 ? Math.ceil(run.maskCooldown) + "s 冷却" : "成片导出"
          }
        ];
        const gap = 8;
        const tileW = (w - 24 - gap * 3) / 4;
        const tileY = dockTop + 59;
        const tileH = 82;
        tools.forEach(function (tool, index) {
          const config = C.TOOL_INFO[tool.id];
          const x = 12 + index * (tileW + gap);
          const active = run.tool === tool.id;
          const disabled = tool.id === "mask" && run.maskCooldown > 0 && !run.mask;
          ctx.save();
          if (disabled && !active) ctx.globalAlpha = 0.54;
          rrFill(x, tileY, tileW, tileH, 19, active ? t.dark : t.paper);
          if (!active) rrStroke(x, tileY, tileW, tileH, 19, rgba(t.ink, 0.12), 1);
          const cx = x + tileW / 2;
          drawIcon(config.icon, cx, tileY + 26, 29, active ? t.onDark : disabled ? t.muted : t.accent, 1.55);
          text(config.name, cx, tileY + 52, 11, active ? t.onDark : t.ink, active ? 600 : 500, false, "center", "middle");
          text(tool.sub, cx, tileY + 67, 8.7, active ? rgba(t.onDark, 0.64) : disabled ? t.faint : t.muted, 400, false, "center", "middle");
          ctx.restore();
          addHit(x, tileY, tileW, tileH, "tool-" + tool.id, config.name, function () {
            switchTool(tool.id);
          });
        });
        return;
      }

      if (run.phase === 2) {
        const coverage = careCoverage(run.careStep);
        const target = careTarget();
        const ready = coverage >= target;
        const first = run.careStep === 0;
        text(spaced(first ? "STEP 1" : "STEP 2") + "  ·  " + (first ? "爽肤安抚" : "修护锁水"), 18, dockTop + 30, 9.5, t.accent, 600);
        text(Math.round(coverage * 100) + "%", w - 18, dockTop + 32, 15, t.accent, 600, true, "right");
        text(first ? "让爽肤棉擦过每一寸" : "把修护乳轻轻推开", 18, dockTop + 56, 17.5, t.ink, 600, true);
        rrFill(18, dockTop + 66, w - 36, 6, 3, rgba(t.ink, 0.1));
        rrFill(18, dockTop + 66, (w - 36) * coverage, 6, 3, first ? t.olive : t.accent);
        const markerX = 18 + (w - 36) * target;
        ctx.fillStyle = rgba(t.card, 0.95);
        ctx.fillRect(markerX - 1, dockTop + 64, 2, 10);
        text(first ? "轻轻来回擦，泛红会慢慢退下去" : "画圈推开，把水润光泽留在皮肤上", 18, dockTop + 86, 10.2, t.muted);
        const label = ready
          ? first ? "涂上修护乳  →" : "完成护理  ✦"
          : "继续" + (first ? "轻擦" : "推开") + " · 还差 " + Math.max(1, Math.ceil((target - coverage) * 100)) + "%";
        drawDockButton(18, dockTop + 98, w - 36, 43, label, ready, "care-next", advanceCare);
      }
    }

    function drawModalClose(x, y, onClick) {
      const t = theme();
      ctx.fillStyle = rgba(t.ink, 0.055);
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.fill();
      drawIcon("close", x, y, 15, t.ink, 1.8);
      addHit(x - 20, y - 20, 40, 40, "modal-close", "关闭", onClick);
    }

    function drawModalScrim(onClick) {
      ctx.fillStyle = "rgba(28,21,18,0.48)";
      ctx.fillRect(0, 0, view.w, view.h);
      addHit(0, 0, view.w, view.h, "modal-scrim", "弹窗背景", onClick || function () {});
    }

    function drawModalCard(x, y, w, h, radius) {
      const t = theme();
      ctx.save();
      ctx.shadowColor = "rgba(24,17,14,0.3)";
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
      rrFill(x, y, w, h, radius == null ? 28 : radius, t.card);
      ctx.restore();
      rrStroke(x, y, w, h, radius == null ? 28 : radius, rgba(t.ink, 0.12), 1);
    }

    function drawTutorialModal() {
      const t = theme();
      const w = view.w;
      const cardW = w - 32;
      const cardH = Math.min(490, view.h - 50);
      const x = 16;
      const y = (view.h - cardH) / 2;
      drawModalScrim();
      drawModalCard(x, y, cardW, cardH);
      text(spaced("FIRST CARE"), x + 24, y + 31, 8, t.accent, 600);
      text("先学 3 个小动作", x + 24, y + 65, 25, t.ink, 600, true);
      text("跟着手感走，不用着急。", x + 24, y + 87, 11.5, t.muted);
      const steps = [
        { icon: "towel", no: "01", title: "热敷软化", desc: "用热毛巾在皮肤上来回拖动，把角栓蒸软。" },
        { icon: "extractor", no: "02", title: "净肤清理", desc: "对准黑头按住挤压器，等圆环走满再松开。" },
        { icon: "toner", no: "03", title: "水润修护", desc: "用爽肤棉和修护乳轻扫，把泛红慢慢抚平。" }
      ];
      const rowH = 78;
      steps.forEach(function (step, index) {
        const ry = y + 109 + index * rowH;
        ctx.fillStyle = t.paper;
        ctx.beginPath();
        ctx.arc(x + 48, ry + 31, 26, 0, Math.PI * 2);
        ctx.fill();
        drawIcon(step.icon, x + 48, ry + 31, 29, t.accent, 1.55);
        text(step.no, x + 88, ry + 13, 8.5, t.accent, 600);
        text(step.title, x + 112, ry + 15, 16, t.ink, 600, true);
        text(step.desc, x + 88, ry + 37, 10.8, t.muted);
        if (index < steps.length - 1) {
          ctx.strokeStyle = t.line;
          ctx.beginPath();
          ctx.moveTo(x + 88, ry + 68);
          ctx.lineTo(x + cardW - 24, ry + 68);
          ctx.stroke();
        }
      });
      const tipY = y + 109 + 3 * rowH + 2;
      rrFill(x + 20, tipY, cardW - 40, 38, 12, rgba(t.accentSoft, 0.56));
      text("微针开口 · 镊子轻提 · 导出膜揉开 · 平时也能在右上角查看说明", x + cardW / 2, tipY + 19.5, 9.3, t.accent, 500, false, "center", "middle");
      const btnY = y + cardH - 60;
      drawDockButton(x + 20, btnY, cardW - 40, 44, "知道了，开始护理", true, "tutorial-close", function () {
        closeModal();
        if (run) showRunHint("用热毛巾在皮肤上来回拖动，让角栓慢慢变软", 3.2);
      });
    }

    function drawPauseModal() {
      const t = theme();
      const w = view.w;
      const cardW = Math.min(376, w - 36);
      const cardH = 410;
      const x = (w - cardW) / 2;
      const y = Math.max(40, (view.h - cardH) / 2);
      drawModalScrim();
      drawModalCard(x, y, cardW, cardH);
      drawModalClose(x + cardW - 28, y + 28, closeModal);
      text(spaced("TAKE A BREATH"), x + 24, y + 32, 8, t.accent, 600);
      text("先歇一会儿", x + 24, y + 67, 25, t.ink, 600, true);
      text("护理进度不会保存，但你的手感会留下。", x + 24, y + 90, 11.2, t.muted);
      const stats = run ? [
        { label: "已用时间", value: formatClock(run.elapsed) },
        { label: "已清理", value: run.clearCount + " / " + run.spots.length },
        { label: "最高连击", value: "x" + run.maxCombo }
      ] : [];
      const colW = (cardW - 48) / 3;
      stats.forEach(function (stat, index) {
        const cx = x + 24 + colW * (index + 0.5);
        text(stat.value, cx, y + 139, 18, t.ink, 600, true, "center");
        text(stat.label, cx, y + 157, 9.5, t.muted, 400, false, "center");
      });
      ctx.strokeStyle = t.line;
      ctx.beginPath();
      ctx.moveTo(x + 24, y + 176);
      ctx.lineTo(x + cardW - 24, y + 176);
      ctx.stroke();
      drawDockButton(x + 24, y + 194, cardW - 48, 46, "继续护理", true, "pause-continue", closeModal);
      rrFill(x + 24, y + 252, cardW - 48, 42, 21, t.paper);
      text("重新开始这一局", x + cardW / 2, y + 273.5, 12, t.ink, 600, false, "center", "middle");
      addHit(x + 24, y + 252, cardW - 48, 42, "pause-restart", "重新开始这一局", function () {
        const result = run;
        if (!result) return;
        if (result.mode === "case") startCase(result.caseDef.id);
        else if (result.mode === "daily") startDaily();
        else startZen(result.caseDef.scene);
      });
      rrFill(x + 24, y + 302, cardW - 48, 42, 21, rgba(t.ink, 0.035));
      rrStroke(x + 24, y + 302, cardW - 48, 42, 21, t.line, 1);
      text("返回事务所", x + cardW / 2, y + 323.5, 12, t.muted, 600, false, "center", "middle");
      addHit(x + 24, y + 302, cardW - 48, 42, "pause-exit", "返回事务所", function () {
        if (!ui.modal) return;
        ui.modal.exitTo = ui.pauseReturnTo || "home";
        closeModal();
      });
      text("今天的你，已经做得很好了。", x + cardW / 2, y + 376, 10.5, t.muted, 400, true, "center");
    }

    function drawHelpModal() {
      const t = theme();
      const w = view.w;
      const cardW = w - 32;
      const cardH = Math.min(610, view.h - 46);
      const x = 16;
      const y = (view.h - cardH) / 2;
      drawModalScrim(closeModal);
      drawModalCard(x, y, cardW, cardH);
      drawModalClose(x + cardW - 28, y + 28, closeModal);
      text("玩法说明", x + 24, y + 56, 25, t.ink, 600, true);
      text("把复杂的手感，变成三个温柔步骤。", x + 24, y + 78, 11, t.muted);
      const rows = [
        { icon: "towel", title: "热敷", desc: "拖动热毛巾，软化六成角栓后进入净肤。" },
        { icon: "extractor", title: "挤压器", desc: "黑头按住至圆环走满；深层角栓需要两次。" },
        { icon: "needle", title: "微针", desc: "轻点白头开口，再换挤压器。" },
        { icon: "tweezers", title: "镊子", desc: "按住角栓向上轻提，米粒粒尤其适合。" },
        { icon: "mask", title: "导出膜", desc: "贴在成片黑头上，来回揉开后整片带走。" },
        { icon: "toner", title: "修护", desc: "依次用爽肤棉、修护乳覆盖皮肤。" }
      ];
      const compact = cardH < 540;
      const rowH = compact ? 53 : 61;
      rows.forEach(function (row, index) {
        const ry = y + 99 + index * rowH;
        ctx.fillStyle = t.paper;
        ctx.beginPath();
        ctx.arc(x + 42, ry + 21, 18, 0, Math.PI * 2);
        ctx.fill();
        drawIcon(row.icon, x + 42, ry + 21, 20, t.accent, 1.55);
        text(row.title, x + 70, ry + 17, 13.5, t.ink, 600, true);
        text(fitText(row.desc, cardW - 94, 10.3, 400, false), x + 70, ry + 35, 10.3, t.muted);
      });
      const noteY = y + 99 + rows.length * rowH + 4;
      rrFill(x + 20, noteY, cardW - 40, 42, 13, rgba(t.blush, 0.1));
      text("虚构解压玩法，请勿模仿到真实皮肤。", x + cardW / 2, noteY + 21.5, 10.3, t.accent, 500, false, "center", "middle");
      drawDockButton(x + 20, y + cardH - 56, cardW - 40, 40, "知道了", true, "help-close", closeModal);
    }

    function drawZenModal(modal) {
      const t = theme();
      const w = view.w;
      const cardH = Math.min(466, view.h - 38);
      const y = view.h - cardH;
      const x = 12;
      const cw = w - 24;
      drawModalScrim(closeModal);
      drawModalCard(x, y, cw, cardH + 28, 28);
      rrFill(w / 2 - 18, y + 10, 36, 4, 2, rgba(t.ink, 0.18));
      drawModalClose(x + cw - 30, y + 34, closeModal);
      text("自由护理", x + 24, y + 52, 25, t.ink, 600, true);
      text("选一片想照顾的皮肤，不限时、不计星级。", x + 24, y + 74, 11, t.muted);
      const selected = modal.scene || save.profile.lastZenScene || "nose";
      const sceneKeys = ["nose", "cheek", "forehead", "back"];
      const gap = 10;
      const tileW = (cw - 44 - gap) / 2;
      const tileH = Math.min(139, (cardH - 190) / 2);
      sceneKeys.forEach(function (key, index) {
        const col = index % 2;
        const row = Math.floor(index / 2);
        const tx = x + 22 + col * (tileW + gap);
        const ty = y + 94 + row * (tileH + gap);
        const active = selected === key;
        rrFill(tx, ty, tileW, tileH, 19, t.paper);
        ctx.save();
        rrPath(ctx, tx, ty, tileW, tileH, 19);
        ctx.clip();
        drawSceneImage(key, tx, ty, tileW, tileH - 34, 0, C.SCENES[key].focus[0], C.SCENES[key].focus[1]);
        const veil = ctx.createLinearGradient(0, ty + tileH - 63, 0, ty + tileH);
        veil.addColorStop(0, rgba(t.card, 0));
        veil.addColorStop(1, rgba(t.card, 0.97));
        ctx.fillStyle = veil;
        ctx.fillRect(tx, ty + tileH - 64, tileW, 64);
        ctx.restore();
        rrStroke(tx, ty, tileW, tileH, 19, active ? t.accent : t.line, active ? 2 : 1);
        text(C.SCENES[key].name, tx + 12, ty + tileH - 12, 12.5, active ? t.accent : t.ink, 600, true);
        text(C.SCENES[key].zenTypes.length + " 颗角栓", tx + tileW - 11, ty + tileH - 12, 9.3, t.muted, 400, false, "right");
        if (active) {
          ctx.fillStyle = t.dark;
          ctx.beginPath();
          ctx.arc(tx + tileW - 18, ty + 18, 10, 0, Math.PI * 2);
          ctx.fill();
          drawIcon("check", tx + tileW - 18, ty + 18, 12, t.onDark, 2);
        }
        addHit(tx, ty, tileW, tileH, "zen-scene-" + key, C.SCENES[key].name, function () {
          ui.modal.scene = key;
          sound("tap");
          stateDirty = true;
        });
      });
      drawDockButton(x + 22, y + cardH - 58, cw - 44, 44, "开始自由护理", true, "zen-start", function () {
        startZen(selected);
      });
    }

    function drawSpecimenModal(modal) {
      const t = theme();
      const w = view.w;
      const cardH = Math.min(520, view.h - 38);
      const y = view.h - cardH;
      const x = 12;
      const cw = w - 24;
      const specimen = C.SPECIMENS.find(function (item) { return item.id === modal.id; });
      if (!specimen) {
        closeModal();
        return;
      }
      const record = save.profile.album[specimen.id];
      const unlocked = !!record;
      const rarity = C.RARITIES[specimen.rarity];
      drawModalScrim(closeModal);
      drawModalCard(x, y, cw, cardH + 28, 28);
      rrFill(w / 2 - 18, y + 10, 36, 4, 2, rgba(t.ink, 0.18));
      drawModalClose(x + cw - 30, y + 34, closeModal);
      drawSpecimen(specimen.id, w / 2, y + Math.min(125, cardH * 0.27), 128, !unlocked);
      if (unlocked) {
        text(specimen.name, w / 2, y + constY(cardH, 0.43), 25, t.ink, 600, true, "center");
        const rarityLabel = rarity.name + " · 已收录 ×" + record.count;
        const pw = measure(rarityLabel, 10, 600, false) + 24;
        drawPill(rarityLabel, w / 2 - pw / 2, y + constY(cardH, 0.46), {
          bg: rgba(rarity.color, 0.12),
          color: rarity.color,
          size: 10,
          h: 25,
          padX: 12
        });
        paragraph(specimen.desc, w / 2, y + constY(cardH, 0.58), cw - 64, 12, 19, t.muted, 400, false, 3, "center");
        rrFill(x + 22, y + cardH - 124, cw - 44, 46, 15, rgba(t.accentSoft, 0.56));
        drawIcon("info", x + 42, y + cardH - 101, 17, t.accent);
        text("遇见方式", x + 58, y + cardH - 106, 9.3, t.accent, 600);
        text(specimen.hint, x + 58, y + cardH - 91, 10.5, t.ink, 500);
      } else {
        text("还有一位小住客没见面", w / 2, y + constY(cardH, 0.43), 22, t.ink, 600, true, "center");
        text("尚未收录", w / 2, y + constY(cardH, 0.49), 11, t.muted, 500, false, "center");
        rrFill(x + 22, y + constY(cardH, 0.56), cw - 44, 72, 18, rgba(t.accentSoft, 0.48));
        text(spaced("HINT"), x + 40, y + constY(cardH, 0.56) + 22, 8, t.accent, 600);
        paragraph(specimen.hint, x + 40, y + constY(cardH, 0.56) + 31, cw - 80, 11.5, 18, t.ink, 500, false, 2);
      }
      drawDockButton(x + 22, y + cardH - 60, cw - 44, 44, unlocked ? "收好这枚图鉴" : "继续去遇见", true, "specimen-close", closeModal);
    }

    function constY(cardH, ratio) {
      return 78 + (cardH - 78) * ratio;
    }

    function drawAboutModal() {
      const t = theme();
      const w = view.w;
      const cardW = w - 32;
      const cardH = Math.min(470, view.h - 50);
      const x = 16;
      const y = (view.h - cardH) / 2;
      drawModalScrim(closeModal);
      drawModalCard(x, y, cardW, cardH);
      drawModalClose(x + cardW - 28, y + 28, closeModal);
      text(spaced("PERSONAL STUDIO"), x + 24, y + 34, 8, t.accent, 600);
      text("关于澄净事务所", x + 24, y + 68, 24, t.ink, 600, true);
      const intro = "一间只属于你的微距护理事务所。没有排行，没有催促，只有十份预约、四片皮肤和十二位小住客。";
      let cursorY = paragraph(intro, x + 24, y + 88, cardW - 48, 11.5, 19, t.muted, 400, false, 3);
      const facts = [
        ["内容", "10 份预约 · 4 个微距场景 · 12 枚图鉴"],
        ["成长", "4 类永久工具升级 · 3 套氛围香调"],
        ["日常", "每日微距 · 自由护理 · 连续到访手账"],
        ["数据", "个人离线版，进度只保存在当前设备"],
        ["声音", "所有音效均由程序实时合成"]
      ];
      cursorY += 12;
      facts.forEach(function (fact) {
        text(fact[0], x + 24, cursorY + 11, 10.5, t.accent, 600);
        text(fitText(fact[1], cardW - 108, 10.5, 400, false), x + 78, cursorY + 11, 10.5, t.ink, 400);
        cursorY += 28;
      });
      rrFill(x + 20, y + cardH - 102, cardW - 40, 40, 13, rgba(t.blush, 0.1));
      text("虚构解压玩法，不构成医疗或护肤建议。", x + cardW / 2, y + cardH - 82, 10.2, t.accent, 500, false, "center", "middle");
      drawDockButton(x + 20, y + cardH - 57, cardW - 40, 40, "知道了", true, "about-close", closeModal);
    }

    function drawConfirmResetModal() {
      const t = theme();
      const w = view.w;
      const cardW = Math.min(366, w - 36);
      const cardH = 282;
      const x = (w - cardW) / 2;
      const y = (view.h - cardH) / 2;
      drawModalScrim();
      drawModalCard(x, y, cardW, cardH);
      ctx.fillStyle = rgba(t.blush, 0.14);
      ctx.beginPath();
      ctx.arc(x + cardW / 2, y + 52, 25, 0, Math.PI * 2);
      ctx.fill();
      drawIcon("trash", x + cardW / 2, y + 52, 25, t.blush, 1.65);
      text("重置整本手账？", w / 2, y + 102, 22, t.ink, 600, true, "center");
      paragraph("预约进度、图鉴、净肤币、工具升级和偏好都会清空，且无法恢复。", w / 2, y + 119, cardW - 58, 11.2, 18, t.muted, 400, false, 3, "center");
      drawDockButton(x + 22, y + 182, cardW - 44, 42, "确认重置", true, "reset-confirm", function () {
        resetProgress();
      });
      rrFill(x + 22, y + 232, cardW - 44, 34, 17, rgba(t.ink, 0.04));
      text("再想想", w / 2, y + 249.5, 11.5, t.muted, 500, false, "center", "middle");
      addHit(x + 22, y + 232, cardW - 44, 34, "reset-cancel", "再想想", closeModal);
    }

    function drawModal() {
      const modal = ui.modal;
      if (!modal) return;
      if (modal.type === "tutorial") drawTutorialModal();
      else if (modal.type === "pause") drawPauseModal();
      else if (modal.type === "help") drawHelpModal();
      else if (modal.type === "zen") drawZenModal(modal);
      else if (modal.type === "specimen") drawSpecimenModal(modal);
      else if (modal.type === "about") drawAboutModal();
      else if (modal.type === "confirmReset") drawConfirmResetModal();
    }

    function drawToast() {
      if (!ui.toast || ui.toastLife <= 0) return;
      const alpha = Math.min(1, ui.toastLife / 0.28);
      const t = theme();
      const label = fitText(ui.toast, view.w - 54, 11.5, 500, false);
      const width = measure(label, 11.5, 500, false) + 28;
      const x = (view.w - width) / 2;
      let y = view.safeTop + 76;
      if (ui.screen === "play") y = view.h - (154 + view.safeBottom) - 76;
      if (ui.screen === "result") y = view.h - view.safeBottom - 166;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "rgba(26,19,16,0.22)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      rrFill(x, y, width, 34, 17, rgba(t.dark, 0.92));
      ctx.shadowColor = "transparent";
      text(label, view.w / 2, y + 17.5, 11.5, t.onDark, 500, false, "center", "middle");
      ctx.restore();
    }

    function render() {
      hits = [];
      hitCounter = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.setLineDash([]);
      ctx.clearRect(0, 0, canvas.width || view.w * view.dpr, canvas.height || view.h * view.dpr);
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";
      drawPaper();
      if (ui.screen === "home") drawHome();
      else if (ui.screen === "cases") drawCases();
      else if (ui.screen === "album") drawAlbum();
      else if (ui.screen === "shop") drawShop();
      else if (ui.screen === "journal") drawJournal();
      else if (ui.screen === "play") drawPlay();
      else if (ui.screen === "result") drawResult();
      else drawHome();
      if (ui.modal) drawModal();
      drawToast();
    }

    function tick(dt) {
      const step = clamp(dt || 0, 0, 0.05);
      time += step;
      if (ui.toastLife > 0) ui.toastLife = Math.max(0, ui.toastLife - step);
      if (ui.modal) ui.modalAge += step;
      if (ui.screen === "result") ui.resultAge += step;
      if (ui.screen === "play" && run && !ui.modal) updateRun(step);
      emitTimer += step;
      if (stateDirty && emitTimer >= 0.12) {
        emitTimer = 0;
        stateDirty = false;
        onState(getPublicState());
      }
    }

    function advanceTime(ms) {
      const steps = Math.max(1, Math.round((ms || 16.67) / (1000 / 60)));
      for (let i = 0; i < steps; i += 1) tick(1000 / 60);
      render();
      return getTextState();
    }

    function publicAlbumList() {
      return C.SPECIMENS.map(function (item) {
        const record = save.profile.album[item.id];
        return {
          id: item.id,
          name: item.name,
          rarity: item.rarity,
          rarityName: C.RARITIES[item.rarity].name,
          desc: item.desc,
          count: record ? record.count : 0,
          firstAt: record ? record.firstAt : null
        };
      });
    }

    function getPublicState() {
      const p = save.profile;
      const info = C.levelInfo(p.xp);
      const today = dateKey();
      const featured = featuredCase();
      const albumIds = Object.keys(p.album);
      const latestId = albumIds.length ? albumIds[albumIds.length - 1] : null;
      const latest = latestId ? C.SPECIMENS.find(function (item) { return item.id === latestId; }) : null;
      const nextEntry = C.CASES.map(function (item, index) { return { item: item, index: index }; }).find(function (entry) {
        return caseUnlocked(entry.index) && !p.cases[entry.item.id];
      });
      const dailyDef = dailyDefinition();
      return {
        screen: ui.screen,
        modal: ui.modal ? ui.modal.type : null,
        profile: {
          name: p.name,
          coins: p.coins,
          xp: p.xp,
          level: info.level,
          levelTitle: info.title,
          levelCurrent: info.current,
          levelNeed: info.need,
          streak: p.streak,
          dailyStreak: p.dailyStreak,
          totalSpots: p.totalSpots,
          totalCleared: p.totalCleared,
          totalSeconds: p.totalSeconds,
          bestCombo: p.bestCombo,
          perfectCount: p.perfectCount,
          zenCount: p.zenCount,
          completedCases: completedCaseCount(),
          casesTotal: C.CASES.length,
          albumCount: albumIds.length,
          specimensTotal: C.SPECIMENS.length,
          achievementCount: Object.keys(p.achievements).length,
          theme: p.theme,
          settings: Object.assign({}, p.settings),
          upgrades: Object.assign({}, p.upgrades)
        },
        featured: {
          id: featured.item.id,
          no: featured.item.no,
          group: featured.item.group,
          title: featured.item.title,
          patient: featured.item.patient,
          concern: featured.item.concern,
          desc: featured.item.desc,
          scene: featured.item.scene,
          sceneName: C.SCENES[featured.item.scene].name,
          count: featured.item.types.length,
          minutes: Math.max(2, Math.ceil(featured.item.types.length * 0.3)),
          reward: featured.item.reward,
          label: featured.label,
          completed: !!p.cases[featured.item.id],
          bestScore: p.cases[featured.item.id] ? p.cases[featured.item.id].bestScore : 0,
          stars: p.cases[featured.item.id] ? p.cases[featured.item.id].stars : 0
        },
        nextCase: nextEntry ? {
          id: nextEntry.item.id,
          no: nextEntry.item.no,
          group: nextEntry.item.group,
          title: nextEntry.item.title,
          patient: nextEntry.item.patient,
          count: nextEntry.item.types.length,
          reward: nextEntry.item.reward
        } : null,
        daily: {
          done: p.dailyRewardDate === today,
          title: dailyDef.title,
          sceneName: C.SCENES[dailyDef.scene].name,
          count: dailyDef.types.length
        },
        latestSpecimen: latest ? {
          id: latest.id,
          name: latest.name,
          rarityName: C.RARITIES[latest.rarity].name,
          desc: latest.desc,
          count: p.album[latest.id].count
        } : null,
        album: publicAlbumList()
      };
    }

    function getTextState() {
      const p = save.profile;
      const snapshot = {
        screen: ui.screen,
        modal: ui.modal ? ui.modal.type : null,
        view: {
          w: Math.round(view.w),
          h: Math.round(view.h),
          dpr: view.dpr,
          coordNote: "CSS pixels; origin top-left, x right, y down"
        },
        profile: {
          coins: p.coins,
          xp: p.xp,
          level: C.levelInfo(p.xp).level,
          completedCases: completedCaseCount(),
          albumCount: Object.keys(p.album).length,
          totalSpots: p.totalSpots,
          bestCombo: p.bestCombo,
          theme: p.theme,
          tutorialSeen: p.tutorialSeen,
          sound: p.settings.sound
        },
        scrollY: Math.round(ui.scrollY * 10) / 10,
        maxScroll: Math.round(ui.maxScroll * 10) / 10,
        hits: hits.map(function (hit) {
          return {
            id: hit.id,
            label: hit.label,
            x: Math.round(hit.x * 10) / 10,
            y: Math.round(hit.y * 10) / 10,
            w: Math.round(hit.w * 10) / 10,
            h: Math.round(hit.h * 10) / 10,
            cx: Math.round((hit.x + hit.w / 2) * 10) / 10,
            cy: Math.round((hit.y + hit.h / 2) * 10) / 10
          };
        })
      };
      if (run) {
        snapshot.run = {
          mode: run.mode,
          caseId: run.caseDef.id,
          caseTitle: run.caseDef.title,
          scene: run.caseDef.scene,
          phase: run.phase,
          phaseName: phaseName(),
          tool: run.tool,
          careStep: run.careStep,
          score: run.score,
          combo: run.combo,
          comboTimer: Math.round(run.comboTimer * 100) / 100,
          maxCombo: run.maxCombo,
          elapsed: Math.round(run.elapsed * 100) / 100,
          cleared: run.clearCount,
          total: run.spots.length,
          softened: warmedCount(),
          averageSoftness: Math.round(averageSoftness() * 100) / 100,
          cleanDone: run.cleanDone,
          pressure: Math.round(run.pressure * 100) / 100,
          pressureTarget: run.pressureTarget,
          mask: run.mask ? {
            x: Math.round(run.mask.x * 10) / 10,
            y: Math.round(run.mask.y * 10) / 10,
            r: Math.round(run.mask.r * 10) / 10,
            rub: Math.round(run.mask.rub * 100) / 100,
            ids: run.mask.ids.slice()
          } : null,
          maskCooldown: Math.round(run.maskCooldown * 100) / 100,
          care: {
            coverage: Math.round(careCoverage(run.careStep) * 1000) / 1000,
            target: Math.round(careTarget() * 1000) / 1000,
            toner: Math.round(careCoverage(0) * 1000) / 1000,
            cream: Math.round(careCoverage(1) * 1000) / 1000
          },
          hint: run.hint.life > 0 ? run.hint.text : "",
          hand: {
            x: Math.round(hand.x * 10) / 10,
            y: Math.round(hand.y * 10) / 10,
            down: hand.down
          },
          spots: run.spots.map(function (spot) {
            return {
              id: spot.id,
              type: spot.type,
              state: spot.state,
              x: Math.round(spot.x * 10) / 10,
              y: Math.round(spot.y * 10) / 10,
              soft: Math.round(spot.soft * 100) / 100,
              opened: spot.opened,
              layers: spot.layers,
              masked: spot.masked,
              pull: Math.round(spot.pull * 100) / 100,
              hitRadius: Math.round(39 * view.u * 10) / 10
            };
          })
        };
      }
      if (ui.result) {
        snapshot.result = Object.assign({}, ui.result, {
          achievements: ui.result.achievements.slice()
        });
      }
      return snapshot;
    }

    init();

    return {
      version: "1.0.0",
      resize: resize,
      tick: tick,
      render: render,
      advanceTime: advanceTime,
      pointerDown: pointerDown,
      pointerMove: pointerMove,
      pointerUp: pointerUp,
      pointerCancel: pointerCancel,
      wheel: wheel,
      navigate: navigate,
      startFeatured: startFeatured,
      startDaily: startDaily,
      startZen: startZen,
      startCase: startCase,
      closeModal: closeModal,
      openModal: openModal,
      toggleSetting: toggleSetting,
      buyUpgrade: buyUpgrade,
      chooseTheme: chooseTheme,
      resetProgress: resetProgress,
      getPublicState: getPublicState,
      getTextState: getTextState,
      getSnapshot: getTextState,
      isManualTime: function () { return manualTime; }
    };
  }

  return {
    createGame: createGame,
    content: C
  };
});
