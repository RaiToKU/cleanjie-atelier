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
  const DOCK_H = 186;
  const STRAND_FILES = {
    blackhead: "strand-blackhead.png",
    deep: "strand-deep.png",
    "deep-outer": "strand-deep-outer.png",
    pimple: "strand-pimple.png",
    whitehead: "strand-whitehead.png",
    milia: "strand-milia.png",
    sebum: "strand-sebum.png",
    glitter: "strand-glitter.png",
    hair: "strand-hair.png"
  };
  const STRAND_STYLE = {
    blackhead: {
      length: 105,
      width: 1.34,
      grow: 1.65,
      curl: 0.98,
      sway: 7,
      wave: 2.05,
      speed: 1.85,
      fallback: ["#362115", "#84552a", "#c49557"],
      skin: [
        "rgba(255,228,202,0.86)",
        "rgba(220,161,126,0.68)",
        "rgba(92,45,28,0.34)",
        "rgba(56,27,18,0.8)",
        "rgba(255,219,190,0.5)"
      ]
    },
    deep: {
      length: 118,
      width: 1.42,
      grow: 1.9,
      curl: 0.85,
      sway: 8,
      wave: 1.95,
      speed: 1.75,
      fallback: ["#3f2d1e", "#b49d72", "#dfcfa8"],
      skin: [
        "rgba(255,224,196,0.88)",
        "rgba(214,151,116,0.7)",
        "rgba(90,42,26,0.36)",
        "rgba(54,26,17,0.82)",
        "rgba(255,214,182,0.52)"
      ]
    },
    "deep-outer": {
      length: 66,
      width: 1.36,
      grow: 1.15,
      curl: 0.72,
      sway: 5,
      wave: 1.7,
      speed: 1.8,
      fallback: ["#35271c", "#6a5540", "#a38d6c"],
      skin: [
        "rgba(255,222,194,0.84)",
        "rgba(208,146,113,0.68)",
        "rgba(86,40,25,0.36)",
        "rgba(50,24,16,0.84)",
        "rgba(255,208,176,0.45)"
      ]
    },
    pimple: {
      length: 118,
      width: 1.52,
      grow: 1.9,
      curl: 0.62,
      sway: 8.5,
      wave: 2.0,
      speed: 1.7,
      fallback: ["#f1d394", "#e4ac8e", "#b4474b"],
      skin: [
        "rgba(255,205,176,0.92)",
        "rgba(211,106,84,0.78)",
        "rgba(120,39,31,0.42)",
        "rgba(76,25,21,0.86)",
        "rgba(255,175,146,0.58)"
      ]
    },
    whitehead: {
      length: 96,
      width: 1.3,
      grow: 1.5,
      curl: 0.58,
      sway: 6,
      wave: 1.8,
      speed: 1.7,
      fallback: ["#f1e2c4", "#e2cea8", "#cbb28a"],
      skin: [
        "rgba(255,229,204,0.88)",
        "rgba(222,165,130,0.68)",
        "rgba(96,48,30,0.34)",
        "rgba(62,30,20,0.8)",
        "rgba(255,222,194,0.52)"
      ]
    },
    milia: {
      length: 88,
      width: 1.24,
      grow: 1.42,
      curl: 0.48,
      sway: 5,
      wave: 1.6,
      speed: 1.65,
      fallback: ["#f3e7cf", "#e0cfab", "#c2aa80"],
      skin: [
        "rgba(255,230,206,0.88)",
        "rgba(224,169,136,0.68)",
        "rgba(98,50,32,0.32)",
        "rgba(64,32,22,0.78)",
        "rgba(255,224,198,0.52)"
      ]
    },
    sebum: {
      length: 106,
      width: 1.3,
      grow: 1.62,
      curl: 1.0,
      sway: 8,
      wave: 2.25,
      speed: 1.95,
      fallback: ["#d2962e", "#e2ad42", "#f0d078"],
      skin: [
        "rgba(255,230,198,0.88)",
        "rgba(226,173,128,0.68)",
        "rgba(100,54,28,0.34)",
        "rgba(72,38,18,0.78)",
        "rgba(255,229,178,0.55)"
      ]
    },
    glitter: {
      length: 102,
      width: 1.34,
      grow: 1.62,
      curl: 0.95,
      sway: 7.5,
      wave: 2.1,
      speed: 1.85,
      fallback: ["#8b5319", "#c58a2a", "#ebc15b"],
      skin: [
        "rgba(255,228,194,0.88)",
        "rgba(222,166,112,0.68)",
        "rgba(96,48,24,0.34)",
        "rgba(64,32,14,0.8)",
        "rgba(255,224,164,0.55)"
      ]
    },
    hair: {
      length: 132,
      width: 1.02,
      grow: 1.68,
      curl: 0.72,
      sway: 10,
      wave: 1.9,
      speed: 1.55,
      fallback: ["#1f140f", "#352419", "#553c2b"],
      skin: [
        "rgba(255,226,200,0.86)",
        "rgba(220,161,128,0.68)",
        "rgba(90,44,28,0.34)",
        "rgba(54,26,18,0.82)",
        "rgba(255,216,188,0.5)"
      ]
    }
  };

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

  function smoothstep(a, b, x) {
    const t = clamp((x - a) / Math.max(1e-6, b - a), 0, 1);
    return t * t * (3 - 2 * t);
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

  const PORE_FIELDS = (function () {
    const fields = {};
    ["nose", "cheek", "forehead", "back"].forEach(function (sceneKey, sceneIndex) {
      const rng = seededRandom(7319 + sceneIndex * 977);
      const list = [];
      const colors = ["#3A2A20", "#C54534", "#F4E7D0", "#B98741", "#4D7A5A"];
      for (let i = 0; i < 124; i += 1) {
        const nx = 0.5 + (rng() + rng() + rng() - 1.5) * 0.34;
        const ny = 0.46 + (rng() + rng() + rng() - 1.5) * 0.31;
        const roll = rng();
        const color =
          roll < 0.42 ? colors[0] : roll < 0.68 ? colors[1] : roll < 0.84 ? colors[2] : roll < 0.94 ? colors[3] : colors[4];
        list.push({
          x: clamp(nx, 0.06, 0.94),
          y: clamp(ny, 0.06, 0.9),
          r: 1.2 + rng() * rng() * 5.4,
          color: color,
          rot: rng() * 6.28,
          lift: rng()
        });
      }
      fields[sceneKey] = list;
    });
    return fields;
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
        lastResultUnlock: false,
        homeChoice: null,
        homeAmount: "std",
        coachStep: 0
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
      Object.keys(STRAND_FILES).forEach(function (strandKey) {
        const img = imageFactory();
        images["fx-" + strandKey] = img;
        img.onload = function () {
          stateDirty = true;
        };
        img.onerror = function () {
          stateDirty = true;
        };
        img.src = assetBase + STRAND_FILES[strandKey];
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
      ui.toast = null;
      ui.toastLife = 0;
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
      ui.toast = null;
      ui.toastLife = 0;
      if (type === "tutorial") ui.tutorialStep = 0;
      if (type === "pick") ui.modal.tab = (data && data.tab) || "guest";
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

    function homeSelectedCase() {
      const fallback = featuredCase();
      if (ui.homeChoice) {
        const index = C.CASES.findIndex(function (item) { return item.id === ui.homeChoice; });
        if (index >= 0 && caseUnlocked(index)) {
          return { item: C.CASES[index], index: index, label: index === 0 ? "今日预约" : "预约 " + C.CASES[index].no };
        }
      }
      return fallback;
    }

    function startHomeChoice() {
      const selected = homeSelectedCase();
      startCase(selected.item.id);
    }

    function expandTypes(types, amount) {
      const source = types && types.length ? types.slice() : ["blackhead"];
      let target = source.length;
      if (amount === "few") target = Math.max(4, Math.round(source.length * 0.65));
      else if (amount === "many") target = Math.max(source.length, Math.round(source.length * 1.5));
      else if (amount === "max") target = Math.max(source.length, Math.round(source.length * 2));
      const result = source.slice(0, Math.min(source.length, target));
      let cursor = 0;
      while (result.length < target) {
        result.push(source[cursor % source.length]);
        cursor += 1;
      }
      return result;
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
        patient: "今日限定",
        concern: "每日随机组合",
        desc: "每天随机一套角栓组合，首次完成额外奖励 60 净肤币。",
        types: types,
        reward: 120,
        pool: ["sesame", "golden", "crescent", "twin", "milkcaps", "pearl", "spiral", "amber", "sakura", "stardust", "meteor", "moon", "ruby", "bubble", "honey", "nectar", "curl", "moss"],
        tip: "每日微距的首次完成会额外获得 60 净肤币。"
      });
    }

    function zenDefinition(sceneKey) {
      const validKey = C.SCENES[sceneKey] ? sceneKey : "nose";
      const scene = C.SCENES[validKey];
      const types = scene.zenTypes.slice();
      return {
        id: "zen-" + validKey,
        no: "FREE",
        group: "自由",
        scene: validKey,
        title: "自由护理 · " + scene.short,
        patient: "自由模式",
        concern: "不限时 · 不计星级",
        desc: "不限时、不计星级，选一片皮肤慢慢清，也会掉落图鉴。",
        types: types,
        reward: 20,
        pool: ["sesame", "golden", "crescent", "twin", "milkcaps", "pearl", "spiral", "amber", "sakura", "stardust", "meteor", "moon", "ruby", "bubble", "honey", "nectar", "curl", "moss"],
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
        showRunHint(run.phase === 0 ? "在角栓周围慢慢画圈，至少六成变软后进入净肤" : run.caseDef.tip, 3.6);
      }
      sound("tap");
    }

    function buildRun(def, caseIndex, mode, seedText) {
      const seed = hashString(seedText + ":" + mode);
      const rng = seededRandom(seed);
      const fxRng = seededRandom(seed ^ 0x9e3779b9);
      const types = mode === "case" ? expandTypes(def.types, ui.homeAmount) : def.types.slice();
      const runDef = Object.assign({}, def, { types: types });
      const spots = createSpots(runDef, rng);
      const maxMaskCooldown = 15 - save.profile.upgrades.membrane * 2.5;
      run = {
        caseDef: runDef,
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
        suction: 0,
        suctionTarget: null,
        shake: 0,
        mask: null,
        maskCooldown: 0,
        maskCooldownMax: maxMaskCooldown,
        coldGrid: new Array(GRID_COLS * GRID_ROWS).fill(0),
        tonerGrid: new Array(GRID_COLS * GRID_ROWS).fill(0),
        creamGrid: new Array(GRID_COLS * GRID_ROWS).fill(0),
        hand: { active: false, targetId: null, mode: "", startX: 0, startY: 0, rubbing: false },
        hint: { text: "", life: 0, max: 1, tone: "normal" },
        coach: { key: "warm", age: 0, duration: 6.2, done: false },
        careIntro: null,
        particles: [],
        extrusions: [],
        floaters: [],
        warmZones: [],
        trail: [],
        wipeTrails: [],
        peelFlash: null,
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
      const top = view.safeTop + 92 * view.u;
      const dockH = DOCK_H + view.safeBottom;
      const bottom = view.h - dockH - 4;
      return {
        x: 0,
        y: top,
        w: view.w,
        h: Math.max(200, bottom - top)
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
      return run.careStep === 0 ? "冷敷镇静" : run.careStep === 1 ? "爽肤安抚" : "修护锁水";
    }

    function showRunHint(text, seconds, tone) {
      if (!run || !text) return;
      run.hint.text = text;
      run.hint.life = seconds || 3;
      run.hint.max = seconds || 3;
      run.hint.tone = tone || "normal";
    }

    function resetCoach(key, seconds) {
      if (!run) return;
      run.coach = {
        key: key,
        age: 0,
        duration: seconds || 5.2,
        done: false
      };
    }

    function finishCoach() {
      if (run && run.coach && !run.coach.done) run.coach.done = true;
    }

    function startCareIntro(step) {
      if (!run) return;
      run.careIntro = {
        step: step,
        age: 0,
        duration: 1.35
      };
      resetCoach("care-" + step, 6.2);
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
      return step === 0 ? run.coldGrid : step === 1 ? run.tonerGrid : run.creamGrid;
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
        finishCoach();
        run.hand.active = true;
        run.hand.mode = "towel";
        addWarmZone(x, y, true);
        warmAt(x, y, 0.022);
        sound("steam");
        return;
      }
      if (run.phase === 2) {
        finishCoach();
        run.hand.active = true;
        run.hand.mode = run.careStep === 0 ? "cold" : run.careStep === 1 ? "toner" : "cream";
        markCareAt(x, y, true);
        sound(run.careStep === 0 ? "cold" : run.careStep === 1 ? "water" : "tap");
        return;
      }
      if (run.cleanDone) return;
      if (run.tool === "extractor") beginExtractor(x, y);
      else if (run.tool === "needle") useNeedle(x, y);
      else if (run.tool === "tweezers") beginTweezers(x, y);
      else if (run.tool === "mask") beginMask(x, y);
      else if (run.tool === "suction") beginSuction(x, y);
      else if (run.tool === "wipe") beginWipe(x, y);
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
        } else if (run.tool === "suction" && run.suctionTarget) {
          const spot = run.spots.find(function (item) { return item.id === run.suctionTarget; });
          if (spot) {
            spot.pulse = Math.max(spot.pulse, 0.35 + run.suction * 0.55);
            spot.pull = Math.max(spot.pull, run.suction * 0.45);
          }
        } else if (run.tool === "wipe") {
          dragWipe(x, y);
        }
      }
    }

    function endStage(x, y, cancelled) {
      if (!run) return;
      if (run.phase === 1) {
        if (run.tool === "extractor") {
          run.pressureTarget = null;
          run.pressure = 0;
        } else if (run.tool === "suction") {
          run.suctionTarget = null;
          run.suction = 0;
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
        } else if (run.tool === "wipe") {
          run.hand.mode = "";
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
      const target = nearestSpot(x, y, 37 * view.u);
      if (!target) {
        showRunHint("对准一颗角栓，按住挤压器", 1.8);
        sound("tick");
        return;
      }
      if (target.type === "milia" || target.type === "hair") {
        showRunHint("米粒粒和杂毛用镊子向上提，别硬按", 2.2);
        sound("tick");
        return;
      }
      if (target.type === "sebum") {
        showRunHint("油脂粒用湿巾擦，或者换成吸管慢吸", 2.2);
        sound("tick");
        return;
      }
      if ((target.type === "whitehead" || target.type === "pimple") && !target.opened) {
        showRunHint(target.type === "pimple" ? "红肿痘先用微针开口，别直接挤" : "先用微针给白头开一个小口", 2.2);
        sound("tick");
        return;
      }
      finishCoach();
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
        showRunHint("对准白头或红肿痘，轻点一下开口", 1.8);
        return;
      }
      if (target.type !== "whitehead" && target.type !== "pimple") {
        const hint =
          target.type === "milia" || target.type === "hair"
            ? "米粒粒和杂毛不用开口，换镊子"
            : target.type === "sebum"
              ? "油脂粒不用扎，用湿巾或吸管"
              : "黑头或深层角栓直接挤压、吸出或贴膜";
        showRunHint(hint, 2);
        sound("tick");
        return;
      }
      if (target.opened) {
        showRunHint("小口已经开好了，换挤压器吧", 1.8);
        return;
      }
      finishCoach();
      target.opened = true;
      target.pulse = 1;
      run.score += 20;
      addFloater(target.x, target.y - 18, "开口 +20", theme().gold);
      spawnSparkle(target.x, target.y - 2, target.type === "pimple" ? "#FFE2D0" : "#FFF5DD", 5);
      if (target.type === "pimple") {
        for (let i = 0; i < 5; i += 1) {
          const angle = run.rng() * Math.PI * 2;
          spawnParticle({
            x: target.x,
            y: target.y,
            vx: Math.cos(angle) * (26 + run.rng() * 24),
            vy: Math.sin(angle) * (26 + run.rng() * 24),
            gravity: 60,
            life: 0.48,
            size: 3 + run.rng() * 2,
            color: "#D85C4B",
            shape: "drop",
            alpha: 0.8
          });
        }
      }
      sound("tick");
      haptic("light");
      showRunHint("口开好了，换挤压器按住它", 2);
    }

    function beginTweezers(x, y) {
      const target = nearestSpot(x, y, 36 * view.u);
      if (!target) {
        showRunHint("用镊子对准米粒粒或杂毛，按住后向上提", 2);
        return;
      }
      if (target.type !== "milia" && target.type !== "hair") {
        const hint =
          target.type === "sebum"
            ? "油脂粒用湿巾擦，或者用吸管吸"
            : target.type === "deep"
              ? "深层角栓用挤压器或吸管"
              : target.type === "glitter"
                ? "星屑角栓用挤压器按住，或贴膜导出"
                : target.type === "pimple"
                  ? "红肿痘先开口再用挤压器"
                  : "镊子负责米粒粒和杂毛，其他角栓换工具";
        showRunHint(hint, 2.1);
        sound("tick");
        return;
      }
      finishCoach();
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

    function beginSuction(x, y) {
      if (run.mask) {
        const distance = Math.hypot(x - run.mask.x, y - run.mask.y);
        if (distance <= run.mask.r + 30) {
          showRunHint("先把这片导出膜揉开，再吸旁边", 1.9);
          sound("tick");
          return;
        }
      }
      const target = nearestSpot(x, y, 40 * view.u, function (spot) {
        return (
          (spot.type === "blackhead" || spot.type === "deep" || spot.type === "glitter" || spot.type === "sebum") &&
          !(run.mask && spot.masked)
        );
      });
      if (!target) {
        showRunHint("吸管对付黑头、深层角栓、星屑和油脂粒", 2.1);
        sound("tick");
        return;
      }
      finishCoach();
      run.tool = "suction";
      run.suctionTarget = target.id;
      run.suction = 0;
      run.hand.active = true;
      run.hand.mode = "suction";
      run.hand.anchorX = target.x;
      run.hand.anchorY = target.y;
      target.pulse = 1;
      sound("suction");
      showRunHint("按住别松手，等吸力把它拔出来", 1.8);
    }

    function beginWipe(x, y) {
      run.hand.active = true;
      run.hand.mode = "wipe";
      addWipeTrail(x, y);
      dragWipe(x, y);
      sound("wipe");
    }

    function addWipeTrail(x, y) {
      if (!run) return;
      run.wipeTrails.push({ x: x, y: y, life: 0.9, max: 0.9, size: 30 * view.u, seed: run.rng() * 1000 });
      if (run.wipeTrails.length > 28) run.wipeTrails.shift();
    }

    function dragWipe(x, y) {
      if (!run || run.tool !== "wipe") return;
      if (time - run.lastTrailAt > 0.045) {
        run.lastTrailAt = time;
        addWipeTrail(x, y);
      }
      run.redness = Math.max(0, run.redness - 0.004);
      const target = nearestSpot(x, y, 28 * view.u, function (spot) {
        return spot.type === "sebum" && !(run.mask && spot.masked);
      });
      if (target) {
        finishCoach();
        target.pulse = 1;
        spawnSparkle(target.x, target.y, "#FFF2C8", 4);
        run.hand.active = false;
        extractSpot(target, "wipe");
      }
    }

    function updateSuction(dt) {
      if (!run || run.tool !== "suction" || !run.suctionTarget || !hand.down) return;
      const spot = run.spots.find(function (item) { return item.id === run.suctionTarget; });
      if (!spot || spot.state !== "active" || (run.mask && spot.masked)) {
        run.suctionTarget = null;
        run.suction = 0;
        return;
      }
      const reach = Math.max(46, spot.hit * 1.35) * view.u;
      const distance = Math.hypot(hand.x - spot.x, hand.y - spot.y);
      if (distance > reach) {
        run.suction = Math.max(0, run.suction - dt * 1.5);
        spot.pull = Math.max(0, spot.pull - dt * 1.6);
        return;
      }
      const duration = 1.32 - spot.soft * 0.46;
      run.suction = Math.min(1, run.suction + dt / duration);
      spot.pulse = Math.max(spot.pulse, 0.5 + run.suction * 0.5);
      spot.pull = Math.max(spot.pull, run.suction * 0.42);
      if (run.rng() > 0.8) {
        const angle = run.rng() * Math.PI * 2;
        const rim = 22 + run.rng() * 18;
        const px = spot.x + Math.cos(angle) * rim;
        const py = spot.y + Math.sin(angle) * rim;
        spawnParticle({
          x: px,
          y: py,
          vx: (hand.x - px) * 2.6,
          vy: (hand.y - py) * 2.6,
          life: 0.26,
          size: 1.8 + run.rng() * 2.2,
          color: "#FFF2D8",
          shape: "circle",
          alpha: 0.74
        });
      }
      if (run.suction >= 1) {
        run.suction = 0;
        run.suctionTarget = null;
        run.hand.active = false;
        extractSpot(spot, "suction");
      }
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
          finishCoach();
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
      finishCoach();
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
      run.peelFlash = {
        x: mask.x,
        y: mask.y,
        r: mask.r,
        seed: mask.seed,
        life: 0.95,
        max: 0.95,
        count: ids.length
      };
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
      if (!run || !spot) return;
      if (spot.state !== "active" && spot.state !== "extruding") return;
      const config = options || {};
      const canStrand =
        !config.batch &&
        !config.fromExtrusion &&
        (source === "extractor" || source === "tweezers" || source === "suction") &&
        !!STRAND_STYLE[spot.type];
      if (canStrand) {
        if (spot.layers > 1) {
          spot.layers -= 1;
          beginExtrusion(spot, source, { layerPass: true, texture: "deep-outer" });
          addFloater(spot.x, spot.y - 15, "外层正在带出", theme().gold, 0.86);
          sound("stretch", 0.8);
          haptic("light");
          stateDirty = true;
          return;
        }
        beginExtrusion(spot, source, {});
        sound("stretch", 0.95);
        haptic("light");
        stateDirty = true;
        return;
      }
      finalizeSpot(spot, source, config);
    }

    function beginExtrusion(spot, source, options) {
      if (!run || !spot) return null;
      const config = options || {};
      const texture = config.texture || spot.type;
      const style = STRAND_STYLE[texture] || STRAND_STYLE[spot.type] || STRAND_STYLE.blackhead;
      const layerPass = !!config.layerPass;
      let dirX = (run.rng() - 0.5) * 0.46;
      if (source === "suction") dirX = clamp((hand.x - spot.x) / 72, -0.7, 0.7);
      else if (source === "tweezers") dirX = clamp((hand.x - spot.x) / 96, -0.4, 0.4);
      const extrusion = {
        id: "ext-" + spot.id + "-" + Math.floor(run.rng() * 100000),
        spotId: spot.id,
        type: spot.type,
        texture: texture,
        source: source,
        age: 0,
        growDuration: layerPass ? 1.15 : style.grow,
        holdDuration: 0.16,
        releaseDuration: 0.42,
        baseLength: layerPass ? 68 : style.length,
        width: layerPass ? style.width * 1.06 : style.width,
        curl: style.curl * (source === "tweezers" ? 0.62 : source === "suction" ? 0.78 : 1),
        sway: style.sway,
        wave: style.wave,
        speed: style.speed,
        fallback: style.fallback,
        skin: style.skin,
        dirX: dirX,
        phase: (spot.variant % 1000) * 0.01,
        layerPass: layerPass,
        finalized: false,
        releaseAge: 0,
        releaseDir: run.rng() > 0.5 ? 1 : -1
      };
      spot.state = "extruding";
      spot.pull = 0;
      spot.pulse = 1;
      if (run.hint.life > 0.2) run.hint.life = 0.2;
      run.extrusions.push(extrusion);
      if (run.extrusions.length > 12) {
        const finishedIndex = run.extrusions.findIndex(function (item) {
          return item.finalized;
        });
        if (finishedIndex >= 0) run.extrusions.splice(finishedIndex, 1);
      }
      return extrusion;
    }

    function finalizeSpot(spot, source, options) {
      if (!run || !spot || spot.state === "removed") return;
      const config = options || {};
      spot.state = "removed";
      spot.removedAt = run.elapsed;
      spot.removedSource = source;
      spot.removedByStrand = !!config.fromExtrusion;
      spot.masked = false;
      spot.pull = 0;
      spot.pulse = 1;
      run.clearCount += 1;
      if ((source === "extractor" || source === "tweezers") && spot.soft < 0.32) {
        run.redness = clamp(run.redness + (source === "tweezers" ? 0.018 : 0.036), 0, 1);
      }
      if (spot.type === "pimple") {
        run.redness = clamp(run.redness + 0.05, 0, 1);
        run.shake = Math.max(run.shake, 0.5);
      } else if (spot.type === "hair" && spot.soft < 0.32) {
        run.redness = clamp(run.redness + 0.012, 0, 1);
      } else if (source === "wipe") {
        run.redness = Math.max(0, run.redness - 0.015);
        run.shake = Math.max(run.shake, 0.12);
      } else {
        run.shake = Math.max(run.shake, spot.type === "deep" ? 0.32 : 0.2);
      }
      run.combo += 1;
      run.comboTimer = 7.5;
      run.maxCombo = Math.max(run.maxCombo, run.combo);
      const multiplier = 1 + Math.min(9, run.combo - 1) * 0.08;
      const sourceFactor =
        source === "mask"
          ? 0.88
          : source === "tweezers"
            ? 1.06
            : source === "suction"
              ? 0.96
              : source === "wipe"
                ? 0.94
                : 1;
      const points = Math.round(spot.info.base * sourceFactor * multiplier);
      run.score += points;
      addFloater(spot.x, spot.y - 19, "+" + points, run.combo >= 5 ? theme().gold : theme().ink);
      if (run.combo >= 3) {
        addFloater(spot.x, spot.y - 40, "x" + run.combo + " 连击", theme().accent, 0.86);
      }
      spawnExtraction(spot, source, config);
      if (!config.batch) {
        const popPower = clamp(0.75 + run.combo * 0.05, 0.8, 1.3);
        let soundName = "pop";
        if (spot.type === "pimple") soundName = "pimple";
        else if (spot.type === "hair") soundName = "pluck";
        else if (source === "wipe") soundName = "wipe";
        else if (spot.type === "sebum") soundName = "squish";
        sound(soundName, popPower);
        if (run.combo > 0 && run.combo % 4 === 0) {
          setImmediateSafe(function () { sound("combo"); }, 45);
        }
        haptic(source === "mask" ? "light" : "medium");
        afterCleanChange();
      }
      stateDirty = true;
    }

    function spawnExtraction(spot, source, options) {
      const config = options || {};
      if (config.fromExtrusion) {
        if (spot.type === "hair") {
          for (let i = 0; i < 3; i += 1) {
            spawnParticle({
              x: spot.x + (run.rng() - 0.5) * 6,
              y: spot.y + (run.rng() - 0.5) * 4,
              vx: (run.rng() - 0.35) * 54,
              vy: -42 - run.rng() * 38,
              gravity: 175,
              life: 0.62 + run.rng() * 0.32,
              size: 9 + run.rng() * 7,
              color: i === 0 ? "#2E231D" : "#5D4636",
              shape: "hair",
              alpha: 0.92,
              rot: -0.4 + run.rng() * 0.8,
              vr: (run.rng() - 0.5) * 6
            });
          }
          return;
        }
        const palette =
          spot.type === "pimple"
            ? ["#F3D9A2", "#C7635B", "#F8E7C0"]
            : spot.type === "sebum" || spot.type === "glitter"
              ? ["#E5B54B", "#F5D580", "#C9902A"]
              : spot.type === "hair"
                ? ["#2B1E16", "#463225"]
                : spot.type === "whitehead" || spot.type === "milia"
                  ? ["#F4E7CC", "#E3D0AC"]
                  : ["#A36E3C", "#C89858", "#6F4826"];
        const wetType =
          spot.type === "pimple" ||
          spot.type === "sebum" ||
          spot.type === "glitter" ||
          spot.type === "whitehead" ||
          spot.type === "milia";
        const count =
          spot.type === "pimple"
            ? 8
            : spot.type === "sebum" || spot.type === "glitter"
              ? 6
              : 7;
        for (let i = 0; i < count; i += 1) {
          const angle = -Math.PI * (0.12 + run.rng() * 0.76);
          const speed = 22 + run.rng() * 56;
          const shape = wetType
            ? i % 3 === 0
              ? "blob"
              : "drop"
            : i % 2 === 0
              ? "flake"
              : "blob";
          spawnParticle({
            x: spot.x + (run.rng() - 0.5) * 9,
            y: spot.y - 2 + (run.rng() - 0.5) * 4,
            vx: Math.cos(angle) * speed * 0.62 + (run.rng() - 0.5) * 24,
            vy: Math.sin(angle) * speed - 18 - run.rng() * 20,
            gravity: spot.type === "pimple" ? 185 : 155,
            life: 0.52 + run.rng() * 0.36,
            size:
              (spot.type === "pimple" ? 2.6 : 2.1) +
              run.rng() * (wetType ? 3.8 : 3.1),
            color: palette[i % palette.length],
            shape: shape,
            alpha: 0.86,
            rot: run.rng() * Math.PI * 2,
            vr: (run.rng() - 0.5) * 9
          });
        }
        spawnParticle({
          x: spot.x + (run.rng() - 0.5) * 3,
          y: spot.y - 3,
          vx: (run.rng() - 0.5) * 18,
          vy: -34 - run.rng() * 16,
          gravity: 175,
          life: 0.68 + run.rng() * 0.22,
          size: spot.type === "pimple" ? 8.5 : 6.2,
          color: palette[0],
          shape: wetType ? "drop" : "blob",
          alpha: 0.9,
          rot: -0.4 + run.rng() * 0.8,
          vr: (run.rng() - 0.5) * 4
        });
        spawnParticle({
          x: spot.x,
          y: spot.y,
          vx: 0,
          vy: -6,
          gravity: 0,
          life: 0.46,
          size: 8 + spot.r * 0.18,
          color: spot.type === "pimple" ? "#FFE7D4" : "#FFF1D8",
          shape: "ring",
          alpha: 0.38
        });
        return;
      }
      if (spot.type === "hair") {
        for (let i = 0; i < 4; i += 1) {
          spawnParticle({
            x: spot.x + (run.rng() - 0.5) * 6,
            y: spot.y + (run.rng() - 0.5) * 4,
            vx: (run.rng() - 0.3) * 70,
            vy: -58 - run.rng() * 55,
            gravity: 190,
            life: 0.7 + run.rng() * 0.4,
            size: 13 + run.rng() * 8,
            color: i === 0 ? "#2E231D" : "#5D4636",
            shape: "hair",
            alpha: 0.96,
            rot: -0.4 + run.rng() * 0.8,
            vr: (run.rng() - 0.5) * 7
          });
        }
        spawnParticle({
          x: spot.x,
          y: spot.y,
          vx: 8,
          vy: -34,
          gravity: 140,
          life: 0.55,
          size: 4,
          color: "#FFF6E8",
          shape: "drop",
          alpha: 0.9,
          vr: 3
        });
        spawnSparkle(spot.x, spot.y, "#FFF2D4", 4);
        return;
      }

      let colors;
      let shape = "blob";
      let count = source === "mask" ? 4 : 7;
      if (spot.type === "whitehead" || spot.type === "milia") {
        colors = ["#FFF4DD", "#EBD0AB", "#F8E7CE"];
      } else if (spot.type === "glitter") {
        colors = ["#F3C75F", "#FFF0AA", "#D69A3B"];
        shape = "spark";
        count = source === "mask" ? 4 : 11;
      } else if (spot.type === "pimple") {
        colors = ["#E25A46", "#FFE7CE", "#AC362E", "#FFF3DF"];
        count = source === "mask" ? 4 : 12;
      } else if (spot.type === "sebum") {
        colors = ["#F0C766", "#FFE8A6", "#D49A34"];
        shape = "drop";
        count = source === "mask" ? 3 : 9;
      } else {
        colors = ["#A66F43", "#D5A062", "#8B5A37"];
        if (spot.type === "deep") count = source === "mask" ? 4 : 9;
      }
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
          size: (spot.type === "pimple" ? 4 : 3) + run.rng() * 4.8,
          color: colors[i % colors.length],
          shape: shape,
          alpha: 0.95,
          vr: (run.rng() - 0.5) * 12
        });
      }
      if (spot.type === "pimple") {
        spawnParticle({
          x: spot.x,
          y: spot.y,
          vx: 0,
          vy: -36,
          gravity: 120,
          life: 0.62,
          size: 10,
          color: "#FFF0D8",
          shape: "ring",
          alpha: 0.8
        });
        spawnSparkle(spot.x, spot.y, "#FFE8D0", 7);
      } else {
        spawnSparkle(spot.x, spot.y, "#FFF2D4", spot.type === "glitter" ? 9 : 4);
      }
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
        run.suctionTarget = null;
        run.suction = 0;
        showRunHint("全部清完了。接下来冷敷、爽肤、修护", 3.2);
        spawnSparkle(view.w * 0.5, stageRect().y + stageRect().h * 0.45, "#FFE7B4", 16);
        sound("sparkle");
        stateDirty = true;
      }
    }

    function switchTool(tool) {
      if (!run || run.phase !== 1 || run.cleanDone) return;
      if (!["extractor", "needle", "tweezers", "mask", "suction", "wipe"].includes(tool)) return;
      if (run.tool === tool) return;
      if (tool === "mask" && run.maskCooldown > 0 && !run.mask) {
        showRunHint("导出膜还需等待 " + Math.ceil(run.maskCooldown) + " 秒", 1.8);
        sound("tick");
        return;
      }
      run.tool = tool;
      run.pressure = 0;
      run.pressureTarget = null;
      run.suction = 0;
      run.suctionTarget = null;
      run.hand.targetId = null;
      run.hand.rubbing = false;
      run.hand.active = false;
      resetCoach("clean-" + tool, 4.8);
      const hints = {
        extractor: "按住黑头或开口痘，等角栓整段长出来",
        needle: "轻点白头或红肿痘，先开一个小口",
        tweezers: "按住米粒粒或杂毛，向上拔出来",
        mask: "贴在成片黑头上，来回揉开后整片揭掉",
        suction: "吸管按住黑头、深层、星屑或油脂粒，慢吸出来",
        wipe: "湿巾擦过油脂粒，也能带走表面油光"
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
      resetCoach("clean-extractor", 6.2);
      showRunHint("按住不放，等角栓整段长出来；白头先用微针开口", 3.3);
      sound("sparkle");
      haptic("light");
      stateDirty = true;
    }

    function advanceToCare() {
      if (!run || run.phase !== 1) return;
      if (!allCleared()) {
        showRunHint("还有角栓没清掉，再检查一遍", 2);
        sound("error");
        return;
      }
      run.phase = 2;
      run.careStep = 0;
      run.tool = "cold";
      run.phasePulse = 1;
      run.coldGrid.fill(0);
      run.tonerGrid.fill(0);
      run.creamGrid.fill(0);
      run.mask = null;
      run.hand.active = false;
      startCareIntro(0);
      showRunHint("01 冷敷：用冷敷棉扫过整片皮肤，先把泛红压下去", 3.3);
      sound("cold");
      stateDirty = true;
    }

    function markCareAt(x, y, force) {
      if (!run || run.phase !== 2) return;
      const stage = stageRect();
      if (y < stage.y - 12 || y > stage.y + stage.h + 20) return;
      const step = run.careStep;
      const grid = careGrid(step);
      const radius = (step === 0 ? 59 : step === 1 ? 57 : 61) * view.u;
      const cellW = stage.w / GRID_COLS;
      const cellH = stage.h / GRID_ROWS;
      const colors = ["#D9F1F5", "#E1F2EF", "#FFE8D1"];
      const shapes = ["ice", "drop", "blob"];
      const previousTrail = run.trail.length ? run.trail[run.trail.length - 1] : null;
      const trailAngle =
        previousTrail && Math.hypot(x - previousTrail.x, y - previousTrail.y) > 2
          ? Math.atan2(y - previousTrail.y, x - previousTrail.x)
          : step === 0
            ? -0.45
            : step === 1
              ? 0.25
              : -0.2;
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
            if (run.rng() > 0.38) {
              const particleShape =
                step === 0 ? (index % 3 === 0 ? "ice" : "drop") : shapes[step];
              spawnParticle({
                x: cx + (run.rng() - 0.5) * 26,
                y: cy + (run.rng() - 0.5) * 20,
                vx: (run.rng() - 0.5) * 16,
                vy: step === 0 ? -4 - run.rng() * 10 : step === 1 ? -8 - run.rng() * 14 : -3 - run.rng() * 8,
                gravity: step === 1 ? 22 : 4,
                life: 0.55 + run.rng() * 0.45,
                size: step === 0 ? 3.5 + run.rng() * 4 : step === 1 ? 3 + run.rng() * 4 : 5 + run.rng() * 5,
                color: colors[step],
                shape: particleShape,
                alpha: step === 0 ? 0.75 : step === 1 ? 0.8 : 0.62,
                rot: run.rng() * Math.PI * 2,
                vr: (run.rng() - 0.5) * 4
              });
            }
          }
        }
      }
      if (force) {
        for (let i = 0; i < 2; i += 1) {
          spawnParticle({
            x: x + (run.rng() - 0.5) * 24,
            y: y + (run.rng() - 0.5) * 18,
            vx: (run.rng() - 0.5) * 12,
            vy: step === 0 ? -3 - run.rng() * 6 : step === 1 ? -6 - run.rng() * 8 : -2 - run.rng() * 5,
            gravity: step === 2 ? 8 : 3,
            life: 0.65 + run.rng() * 0.35,
            size: step === 2 ? 5 + run.rng() * 4 : 3 + run.rng() * 3,
            color: colors[step],
            shape: step === 2 ? "blob" : "drop",
            alpha: step === 2 ? 0.58 : 0.72,
            rot: trailAngle + (run.rng() - 0.5) * 0.8,
            vr: (run.rng() - 0.5) * 2
          });
        }
      }
      if (force || added > 0 || time - run.lastTrailAt > 0.055) {
        run.lastTrailAt = time;
        run.trail.push({
          x: x,
          y: y,
          type: step === 0 ? "cold" : step === 1 ? "toner" : "cream",
          angle: trailAngle,
          seed: Math.floor(run.rng() * 100000),
          life: 0.98,
          max: 0.98,
          size: radius * 0.82
        });
        if (run.trail.length > 36) run.trail.shift();
      }
      if (time - run.lastWaterSound > 0.85 && (force || added > 0)) {
        run.lastWaterSound = time;
        sound(step === 0 ? "cold" : step === 1 ? "water" : "tap");
      }
      stateDirty = true;
    }

    function advanceCare() {
      if (!run || run.phase !== 2) return;
      const coverage = careCoverage(run.careStep);
      const target = careTarget();
      if (coverage < target) {
        const messages = ["冷敷棉还没铺满，再扫一遍", "爽肤棉还没擦匀，再扫一遍", "修护乳还没推开，再涂一点"];
        showRunHint(messages[run.careStep] || messages[2], 2);
        sound("error");
        return;
      }
      if (run.careStep === 0) {
        run.careStep = 1;
        run.tool = "toner";
        run.hand.active = false;
        run.trail.length = 0;
        startCareIntro(1);
        showRunHint("02 爽肤：换爽肤棉，擦过整片皮肤", 3);
        sound("water");
        addFloater(view.w * 0.5, stageRect().y + 40, "冷敷完成", theme().olive);
        haptic("light");
        stateDirty = true;
        return;
      }
      if (run.careStep === 1) {
        run.careStep = 2;
        run.tool = "cream";
        run.hand.active = false;
        run.trail.length = 0;
        startCareIntro(2);
        showRunHint("03 修护：把修护乳在脸上推开", 3);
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
      if (run.shake > 0) run.shake = Math.max(0, run.shake - dt * 2.8);
      if (run.peelFlash) {
        run.peelFlash.life -= dt;
        if (run.peelFlash.life <= 0) run.peelFlash = null;
      }
      if (run.comboTimer > 0) {
        run.comboTimer = Math.max(0, run.comboTimer - dt);
        if (run.comboTimer === 0) run.combo = 0;
      }
      if (run.maskCooldown > 0) run.maskCooldown = Math.max(0, run.maskCooldown - dt);
      if (run.hint.life > 0) run.hint.life = Math.max(0, run.hint.life - dt);
      if (run.coach && !run.coach.done && run.coach.age < run.coach.duration) {
        run.coach.age = Math.min(run.coach.duration, run.coach.age + dt);
      }
      if (run.careIntro) {
        run.careIntro.age += dt;
        if (run.careIntro.age >= run.careIntro.duration) run.careIntro = null;
      }
      run.spots.forEach(function (spot) {
        if (spot.pulse > 0) spot.pulse = Math.max(0, spot.pulse - dt * 2.6);
      });
      updateExtrusions(dt);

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
                run.hand.active = false;
                extractSpot(spot, "extractor");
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
        } else if (run.tool === "suction" && hand.down && run.suctionTarget) {
          updateSuction(dt);
        }
      } else if (run.phase === 2) {
        if (hand.down && run.hand.active) markCareAt(hand.x, hand.y, false);
        const rate = (run.careStep === 0 ? 0.11 : 0.055) * (1 + save.profile.upgrades.calm * 0.16);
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
      for (let i = run.wipeTrails.length - 1; i >= 0; i -= 1) {
        run.wipeTrails[i].life -= dt;
        if (run.wipeTrails[i].life <= 0) run.wipeTrails.splice(i, 1);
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

    function spawnStrandShed(extrusion) {
      const spot = run.spots.find(function (item) { return item.id === extrusion.spotId; });
      if (!spot) return;
      const palette =
        extrusion.type === "pimple"
          ? ["#F2D6A0", "#D27A6C", "#F9E7C8"]
          : extrusion.type === "sebum" || extrusion.type === "glitter"
            ? ["#E5B54B", "#F5D580", "#C9902A"]
            : extrusion.type === "whitehead" || extrusion.type === "milia"
              ? ["#F7EBD4", "#E6D3AF"]
              : ["#9B693C", "#BE8C52", "#6B4425"];
      const wet =
        extrusion.type === "pimple" ||
        extrusion.type === "sebum" ||
        extrusion.type === "glitter";
      const side = run.rng() > 0.5 ? 1 : -1;
      spawnParticle({
        x: spot.x + (run.rng() - 0.5) * 10,
        y: spot.y - run.rng() * 28,
        vx: side * (8 + run.rng() * 20),
        vy: -10 - run.rng() * 18,
        gravity: wet ? 60 : 36,
        life: 0.36 + run.rng() * 0.26,
        size: 1.5 + run.rng() * (wet ? 2.1 : 1.5),
        color: palette[Math.floor(run.rng() * palette.length)],
        shape: wet ? "drop" : "flake",
        alpha: 0.72,
        rot: run.rng() * Math.PI * 2,
        vr: (run.rng() - 0.5) * 5
      });
    }

    function updateExtrusions(dt) {
      if (!run || !run.extrusions || !run.extrusions.length) return;
      for (let i = run.extrusions.length - 1; i >= 0; i -= 1) {
        const ex = run.extrusions[i];
        ex.age += dt;
        if (!ex.finalized) {
          if (ex.age < ex.growDuration + ex.holdDuration) {
            if (ex.age <= ex.growDuration * 0.96) {
              ex.shedTimer = (ex.shedTimer == null ? 0.04 : ex.shedTimer) - dt;
              if (ex.shedTimer <= 0) {
                ex.shedTimer = ex.type === "pimple" ? 0.082 : 0.105;
                spawnStrandShed(ex);
              }
            }
            continue;
          }
          ex.finalized = true;
          ex.releaseAge = 0;
          const spot = run.spots.find(function (item) { return item.id === ex.spotId; });
          if (ex.layerPass) {
            if (spot && spot.state === "extruding") {
              spot.state = "active";
              spot.pulse = 1;
              run.score += 35;
              addFloater(
                spot.x,
                spot.y - 20,
                ex.source === "suction" ? "外层吸出 +35" : "外层出来了 +35",
                theme().gold
              );
              sound("pop", 0.8);
              haptic("light");
              showRunHint("还有一层，再按住一次", 2);
              spawnExtraction(spot, ex.source, { fromExtrusion: true });
              stateDirty = true;
            }
          } else if (spot && spot.state === "extruding") {
            finalizeSpot(spot, ex.source, { fromExtrusion: true });
          }
        } else {
          ex.releaseAge += dt;
          if (ex.releaseAge >= ex.releaseDuration) run.extrusions.splice(i, 1);
        }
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
      const coldCov = careCoverage(0);
      const tonerCov = careCoverage(1);
      const creamCov = careCoverage(2);
      const careBonus = Math.round((coldCov + tonerCov + creamCov) * 120);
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
      if (
        stars === 3 ||
        (run.phase === 2 &&
          coldCov >= careTarget() &&
          tonerCov >= careTarget() &&
          creamCov >= careTarget())
      ) {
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
      let ratingText = "完成了，下次会更顺";
      if (score >= thresholds[2]) {
        rating = "S";
        ratingText = "清得干净，节奏也稳";
      } else if (score >= thresholds[1]) {
        rating = "A";
        ratingText = "工具用对了，速度不错";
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
        coldCoverage: coldCov,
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
      showToast("进度已清空");
      sound("sparkle");
      commit();
    }

    function getResultActions() {
      const result = ui.result;
      if (!result) return [];
      const replay = result.mode === "case" ? function () { startCase(result.caseId); } : result.mode === "daily" ? startDaily : function () { startZen(result.scene); };
      return [
        { id: "result-home", label: "返回首页", onClick: function () { sound("tap"); setScreen("home"); } },
        { id: "result-replay", label: "再玩一次", onClick: replay },
        { id: "result-album", label: "看图鉴", onClick: function () { sound("tap"); setScreen("album"); } }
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
      const noLineStart = "，。、；：！？）》」』】…％%·";
      const noLineEnd = "（《「『【￥";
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
          const ch = paragraph[i];
          const next = line + ch;
          if (line && ctx.measureText(next).width > maxWidth) {
            if (noLineStart.indexOf(ch) !== -1 && line.length > 1) {
              lines.push(line.slice(0, -1));
              line = line.slice(-1) + ch;
            } else if (noLineEnd.indexOf(line.slice(-1)) !== -1 && line.length > 1) {
              lines.push(line.slice(0, -1));
              line = line.slice(-1) + ch;
            } else {
              lines.push(line);
              line = ch;
            }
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
      rrPath(ctx, x, y, w, h, Math.min(r == null ? 0 : r, 2.5));
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function rrStroke(x, y, w, h, r, stroke, lineWidth) {
      rrPath(ctx, x, y, w, h, Math.min(r == null ? 0 : r, 2.5));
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
      } else if (name === "suction") {
        ctx.moveTo(-6, -9);
        ctx.lineTo(3, -9);
        ctx.quadraticCurveTo(7, -9, 7, -4);
        ctx.lineTo(7, 1);
        ctx.lineTo(1, 1);
        ctx.lineTo(1, 10);
        ctx.lineTo(-1.5, 10);
        ctx.lineTo(-1.5, 1);
        ctx.lineTo(-6, -2);
        ctx.closePath();
        ctx.moveTo(0, -9);
        ctx.lineTo(0, 1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(10, 5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (name === "wipe") {
        ctx.moveTo(-9, -6);
        ctx.lineTo(6, -8);
        ctx.lineTo(9, 5);
        ctx.lineTo(-6, 8);
        ctx.closePath();
        ctx.moveTo(-5, -2);
        ctx.quadraticCurveTo(0, -5, 5, -2);
        ctx.moveTo(-4, 3);
        ctx.quadraticCurveTo(1, 0, 6, 3);
        ctx.stroke();
      } else if (name === "cold") {
        ctx.moveTo(0, -9);
        ctx.lineTo(0, 9);
        ctx.moveTo(-8, -4.5);
        ctx.lineTo(8, 4.5);
        ctx.moveTo(-8, 4.5);
        ctx.lineTo(8, -4.5);
        ctx.moveTo(-3, -6);
        ctx.lineTo(0, -3);
        ctx.lineTo(3, -6);
        ctx.moveTo(-3, 6);
        ctx.lineTo(0, 3);
        ctx.lineTo(3, 6);
        ctx.stroke();
      } else if (name === "pause") {
        ctx.moveTo(-4, -7);
        ctx.lineTo(-4, 7);
        ctx.moveTo(4, -7);
        ctx.lineTo(4, 7);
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
      } else if (shape === "ruby") {
        const gradient = ctx.createLinearGradient(-22, -24, 22, 24);
        gradient.addColorStop(0, "#FFD4C8");
        gradient.addColorStop(0.35, specimen.color);
        gradient.addColorStop(1, "#6E1F22");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(19, -12);
        ctx.lineTo(24, 8);
        ctx.lineTo(6, 25);
        ctx.lineTo(-14, 20);
        ctx.lineTo(-23, 1);
        ctx.lineTo(-16, -17);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = rgba("#FFE2D7", 0.55);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(-4, -3);
        ctx.lineTo(24, 8);
        ctx.moveTo(-4, -3);
        ctx.lineTo(-23, 1);
        ctx.moveTo(-4, -3);
        ctx.lineTo(6, 25);
        ctx.stroke();
        ctx.fillStyle = rgba("#FFFFFF", 0.58);
        ctx.beginPath();
        ctx.ellipse(-11, -12, 4, 8, -0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "bubble") {
        const gradient = ctx.createRadialGradient(-11, -13, 2, 0, 0, 29);
        gradient.addColorStop(0, "#FFFDF5");
        gradient.addColorStop(0.5, specimen.color);
        gradient.addColorStop(1, "#C18A3D");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = rgba("#8E5B29", 0.34);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(10, 7, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = rgba("#FFFFFF", 0.78);
        ctx.beginPath();
        ctx.ellipse(-11, -12, 7, 4, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba("#FFF5D4", 0.66);
        ctx.beginPath();
        ctx.arc(13, 10, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "thread") {
        const gradient = ctx.createLinearGradient(-24, -24, 24, 24);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.55, specimen.color);
        gradient.addColorStop(1, "#9A6A25");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 8.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-18, 19);
        ctx.bezierCurveTo(-4, 14, 12, 10, -8, 4);
        ctx.bezierCurveTo(-25, -2, 2, -8, 2, -17);
        ctx.bezierCurveTo(2, -24, 16, -24, 20, -16);
        ctx.stroke();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = rgba("#FFF4CC", 0.7);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, 16);
        ctx.bezierCurveTo(-2, 11, 9, 8, -6, 3);
        ctx.stroke();
      } else if (shape === "drop") {
        const gradient = ctx.createLinearGradient(-16, -28, 18, 26);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.46, specimen.color);
        gradient.addColorStop(1, "#9B651E");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.bezierCurveTo(8, -12, 25, 2, 19, 16);
        ctx.bezierCurveTo(13, 28, -13, 28, -19, 16);
        ctx.bezierCurveTo(-25, 2, -8, -12, 0, -28);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = rgba("#FFFBE6", 0.72);
        ctx.beginPath();
        ctx.ellipse(-8, 6, 5, 10, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba("#8F5B1D", 0.3);
        ctx.beginPath();
        ctx.arc(6, 14, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "curl") {
        ctx.strokeStyle = specimen.color;
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-8, 24);
        ctx.bezierCurveTo(-6, 8, -1, -2, 5, -8);
        ctx.bezierCurveTo(13, -16, 25, -18, 23, -8);
        ctx.bezierCurveTo(21, 1, 8, 0, 3, -10);
        ctx.stroke();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = specimen.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, 20);
        ctx.bezierCurveTo(-3, 7, 2, -3, 8, -9);
        ctx.stroke();
        ctx.fillStyle = "#FFF7EA";
        ctx.beginPath();
        ctx.ellipse(-8, 21, 4.5, 3.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "moss") {
        const gradient = ctx.createRadialGradient(-10, -12, 2, 0, 0, 30);
        gradient.addColorStop(0, specimen.accent);
        gradient.addColorStop(0.5, specimen.color);
        gradient.addColorStop(1, "#263E2C");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-17, 12);
        ctx.bezierCurveTo(-27, -5, -13, -25, 2, -22);
        ctx.bezierCurveTo(18, -23, 28, -5, 20, 13);
        ctx.bezierCurveTo(10, 27, -11, 27, -17, 12);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = rgba("#D9E9C8", 0.5);
        [[-9, -8, 3.2], [5, -11, 2.6], [11, 2, 3], [-3, 8, 2.4], [-13, 7, 2]].forEach(function (dot) {
          ctx.beginPath();
          ctx.arc(dot[0], dot[1], dot[2], 0, Math.PI * 2);
          ctx.fill();
        });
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
      const wash = ctx.createLinearGradient(0, 0, 0, view.h);
      wash.addColorStop(0, rgba(t.card, 0.6));
      wash.addColorStop(0.42, rgba(t.paper, 0));
      wash.addColorStop(1, rgba(t.paper2, 0.5));
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, view.w, view.h);
      for (let i = 0; i < PAPER_DOTS.length; i += 1) {
        const dot = PAPER_DOTS[i];
        ctx.fillStyle = rgba(t.ink, dot.alpha * 0.7);
        ctx.beginPath();
        ctx.arc(dot.x * view.w, dot.y * view.h, dot.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawSceneImage(sceneKey, x, y, w, h, radius, focusX, focusY, zoom) {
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
        const scale = Math.max(w / imgW, h / imgH) * (zoom || 1);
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
      const depth = ctx.createLinearGradient(0, y, 0, y + h);
      depth.addColorStop(0, "rgba(26,14,10,0.22)");
      depth.addColorStop(0.16, "rgba(26,14,10,0)");
      depth.addColorStop(0.82, "rgba(26,14,10,0)");
      depth.addColorStop(1, "rgba(26,14,10,0.24)");
      ctx.fillStyle = depth;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    function drawPoreTexture(sceneKey, alpha, scale) {
      const field = PORE_FIELDS[sceneKey] || PORE_FIELDS.nose;
      const strength = alpha == null ? 0.9 : alpha;
      const size = scale || 1;
      ctx.save();
      field.forEach(function (p) {
        const x = p.x * view.w;
        const y = p.y * view.h;
        const r = p.r * size * view.u;
        ctx.globalAlpha = strength * 0.32;
        ctx.fillStyle = "rgba(54,28,18,0.85)";
        ctx.beginPath();
        ctx.ellipse(x, y + r * 0.34, r * 1.28, r * 0.92, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = strength;
        const grad = ctx.createRadialGradient(x - r * 0.34, y - r * 0.38, r * 0.06, x, y, r);
        grad.addColorStop(0, p.color);
        grad.addColorStop(0.7, p.color);
        grad.addColorStop(1, "rgba(45,24,16,0.72)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.9, (p.rot % 0.6) - 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = strength * 0.7;
        ctx.fillStyle = "rgba(255,247,230,0.82)";
        ctx.beginPath();
        ctx.ellipse(x - r * 0.3, y - r * 0.36, r * 0.28, r * 0.17, -0.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    function drawHeader() {
      const t = theme();
      const top = view.safeTop;
      const headerH = top + 52;
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, 0, view.w, headerH);
      ctx.fillStyle = t.accent;
      ctx.fillRect(16, top + 17, 5, 17);
      text("澄净事务所", 29, top + 30.5, 18, t.ink, 600, true, "left", "middle");
      text("净肤币 " + save.profile.coins, view.w - 16, top + 30, 11.5, t.muted, 500, false, "right", "middle");
      addHit(view.w - 122, top + 9, 112, 38, "header-coins", "净肤币", function () {
        sound("tap");
        setScreen("shop");
      });
      ctx.fillStyle = rgba(t.ink, 0.22);
      ctx.fillRect(0, headerH - 1, view.w, 1);
      return headerH;
    }

    function drawBottomNav() {
      const t = theme();
      const navH = 48 + view.safeBottom;
      const top = view.h - navH;
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, top, view.w, navH);
      ctx.fillStyle = rgba(t.ink, 0.22);
      ctx.fillRect(0, top, view.w, 1);

      const items = [
        { id: "home", label: "今日" },
        { id: "cases", label: "预约簿" },
        { id: "album", label: "图鉴" },
        { id: "shop", label: "护肤间" },
        { id: "journal", label: "手账" }
      ];
      const slot = view.w / items.length;
      items.forEach(function (item, index) {
        const cx = slot * (index + 0.5);
        const active = ui.screen === item.id || (ui.screen === "result" && item.id === "home");
        text(item.label, cx, top + 25, 12.5, active ? t.ink : t.muted, active ? 600 : 400, active, "center", "middle");
        if (active) {
          ctx.fillStyle = t.ink;
          ctx.fillRect(cx - 13, top, 26, 3);
        }
        addHit(cx - slot / 2 + 2, top, slot - 4, navH - view.safeBottom, "nav-" + item.id, item.label, function () {
          navigate(item.id);
        });
      });
      return top;
    }

    function drawHome() {
      const t = theme();
      const w = view.w;
      const h = view.h;
      const safeTop = view.safeTop;
      const selected = homeSelectedCase();
      const item = selected.item;
      const scene = C.SCENES[item.scene] || C.SCENES.nose;
      const count = expandTypes(item.types, ui.homeAmount).length;
      const focusX = item.scene === "nose" ? 0.5 : scene.focus[0];
      const focusY = item.scene === "nose" ? 0.56 : scene.focus[1];

      ui.maxScroll = 0;
      ui.scrollY = 0;

      drawSceneImage(item.scene, 0, 0, w, h, 0, focusX, focusY, 1.08);
      drawPoreTexture(item.scene, 0.96, 1.12);

      const topShade = ctx.createLinearGradient(0, 0, 0, safeTop + 150);
      topShade.addColorStop(0, "rgba(24,14,10,0.55)");
      topShade.addColorStop(1, "rgba(24,14,10,0)");
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 0, w, safeTop + 150);

      const btnY = safeTop + 12;
      rrFill(14, btnY, 58, 34, 0, rgba(t.paper, 0.93));
      rrStroke(14, btnY, 58, 34, 0, rgba(t.ink, 0.55), 1);
      text("玩法", 43, btnY + 17.5, 12, t.ink, 600, false, "center", "middle");
      addHit(12, btnY - 2, 62, 38, "home-help", "玩法说明", function () {
        sound("tap");
        openModal("help");
      });

      const soundW = 66;
      const soundX = w - 14 - soundW;
      rrFill(soundX, btnY, soundW, 34, 0, rgba(t.paper, 0.93));
      rrStroke(soundX, btnY, soundW, 34, 0, rgba(t.ink, 0.55), 1);
      text(save.profile.settings.sound ? "声音 开" : "声音 关", soundX + soundW / 2, btnY + 17.5, 11.5, t.ink, 500, false, "center", "middle");
      addHit(soundX, btnY - 2, soundW, 38, "home-sound", "声音", function () {
        toggleSetting("sound");
      });

      const title = "清洁达人";
      const charSize = view.compact ? 43 : 50;
      const stepY = charSize * 1.1;
      const tx = w - (view.compact ? 43 : 52);
      const ty = safeTop + 104;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      title.split("").forEach(function (ch, index) {
        const cy = ty + index * stepY;
        ctx.save();
        ctx.shadowColor = "rgba(255,248,238,0.92)";
        ctx.shadowBlur = 18;
        text(ch, tx, cy, charSize, "#1B1714", 400, true, "center", "middle");
        ctx.restore();
        text(ch, tx, cy, charSize, "#1B1714", 400, true, "center", "middle");
      });
      const sub = "澄净事务所";
      const subSize = view.compact ? 12.5 : 13.5;
      const sx = tx - (view.compact ? 31 : 37);
      sub.split("").forEach(function (ch, index) {
        const sy = ty + (view.compact ? 6 : 10) + index * (subSize + 8);
        ctx.save();
        ctx.shadowColor = "rgba(255,248,238,0.95)";
        ctx.shadowBlur = 10;
        text(ch, sx, sy, subSize, "rgba(35,27,22,0.92)", 500, true, "center", "middle");
        ctx.restore();
      });
      ctx.restore();

      const panelH = view.compact ? 238 : 258;
      const panelY = h - panelH;
      const fade = ctx.createLinearGradient(0, panelY - 76, 0, panelY + 16);
      fade.addColorStop(0, rgba(t.paper, 0));
      fade.addColorStop(0.62, rgba(t.paper, 0.74));
      fade.addColorStop(1, t.paper);
      ctx.fillStyle = fade;
      ctx.fillRect(0, panelY - 76, w, 92);
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, panelY + 16, w, panelH - 16);

      const pad = 20;
      const metaY = panelY + 10;
      text("预约 " + item.no + " · " + item.patient, pad, metaY, 11.5, t.accent, 600);
      text(scene.name + " · " + count + " 颗", w - pad, metaY, 11.5, t.muted, 500, false, "right");
      text(fitText(item.title, w - pad * 2, 23, 600, true), pad, metaY + 31, 23, t.ink, 600, true);
      const descEnd = paragraph(item.desc, pad, metaY + 43, w - pad * 2, 11.5, 17.5, t.muted, 400, false, 2);

      const linksY = Math.max(descEnd + 10, panelY + 100);
      const today = dateKey();
      const dailyDone = save.profile.dailyRewardDate === today;
      const dailyLabel = "今日微距" + (dailyDone ? " · 已完成" : "");
      text(dailyLabel, pad, linksY, 11.5, t.ink, 600);
      const dailyW = measure(dailyLabel, 11.5, 600, false);
      ctx.fillStyle = rgba(t.ink, 0.38);
      ctx.fillRect(pad, linksY + 5, dailyW, 1);
      addHit(pad - 8, linksY - 14, dailyW + 16, 34, "home-daily", "今日微距", startDaily);

      const zenLabel = "自由护理 · " + C.SCENES[save.profile.lastZenScene].short;
      const zenW = measure(zenLabel, 11.5, 600, false);
      text(zenLabel, w - pad, linksY, 11.5, t.ink, 600, false, "right");
      ctx.fillStyle = rgba(t.ink, 0.38);
      ctx.fillRect(w - pad - zenW, linksY + 5, zenW, 1);
      addHit(w - pad - zenW - 8, linksY - 14, zenW + 16, 34, "home-zen", "自由护理", function () {
        sound("tap");
        openModal("zen");
      });

      const ctaY = linksY + 16;
      const ctaH = 48;
      ctx.fillStyle = t.dark;
      ctx.fillRect(pad, ctaY, w - pad * 2, ctaH);
      text("开始清洁", w / 2, ctaY + ctaH / 2 + 0.5, 15, t.onDark, 600, false, "center", "middle");
      addHit(pad, ctaY, w - pad * 2, ctaH, "home-start", "开始清洁", function () {
        sound("tap");
        openModal("pick", { tab: "guest" });
      });

      const footY = h - view.safeBottom - 38;
      const footItems = [
        { label: "预约簿", id: "nav-cases", screen: "cases" },
        { label: "图鉴", id: "nav-album", screen: "album" },
        { label: "护肤间", id: "nav-shop", screen: "shop" },
        { label: "手账", id: "nav-journal", screen: "journal" }
      ];
      const labelsTotal = footItems.reduce(function (sum, entry) {
        return sum + measure(entry.label, 11.5, 500, false);
      }, 0);
      const sepW = 18;
      let fx = (w - (labelsTotal + sepW * (footItems.length - 1))) / 2;
      footItems.forEach(function (entry, index) {
        const itemW = measure(entry.label, 11.5, 500, false);
        text(entry.label, fx, footY, 11.5, t.muted, 500, false, "left", "middle");
        addHit(fx - 6, footY - 17, itemW + 12, 34, entry.id, entry.label, function () {
          sound("tap");
          setScreen(entry.screen);
        });
        fx += itemW;
        if (index < footItems.length - 1) {
          text("|", fx + sepW / 2, footY - 1, 10, rgba(t.muted, 0.5), 400, false, "center", "middle");
          fx += sepW;
        }
      });
      text("个人版 · 自动存档", w / 2, footY + 20, 9, t.faint, 400, false, "center", "middle");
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
      text("按顺序完成，解锁下一位客人", pad, docY + 47, 11.5, t.muted);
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
        rrStroke(x, y, tileW, tileH, 22, cleared ? rgba(t.ink, 0.75) : rgba(t.ink, 0.28), cleared ? 1.5 : 1);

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
        ctx.fillRect(arrowX - 12, arrowY - 12, 24, 24);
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
        text("这里还没有预约", w / 2, docY + 40, 13, t.muted, 400, false, "center");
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
      text("完成护理后随机遇见，重复会累加次数", pad, docY + 47, 11.5, t.muted);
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
        if (unlocked) {
          text("已收录 ×" + record.count, x + tileW / 2, y + 140, 8.8, t.muted, 400, false, "center");
        }
        addDocHit(x, y, tileW, tileH, "specimen-" + specimen.id, specimen.name, function () {
          sound("tap");
          openModal("specimen", { id: specimen.id });
        });
      });
      docY += Math.ceil(C.SPECIMENS.length / cols) * (tileH + gap) + 6;
      const hint = "每次护理结束都会遇见一枚图鉴。优先掉落尚未收录的，重复遇见会累加收藏次数。";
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
      text("升级永久生效，也可以换一套配色", pad, docY + 47, 11.5, t.muted);
      docY += 72;

      text("工具升级", pad, docY, 17, t.ink, 600, true);
      text("当前净肤币 " + save.profile.coins, w - pad, docY + 1, 10, t.muted, 500, false, "right");
      docY += 22;
      C.UPGRADE_ORDER.forEach(function (id) {
        const config = C.UPGRADES[id];
        const level = save.profile.upgrades[id] || 0;
        const maxed = level >= 3;
        const cost = maxed ? 0 : config.costs[level];
        const canAfford = save.profile.coins >= cost;
        const h = 109;
        ctx.fillStyle = rgba(t.card, 0.72);
        ctx.fillRect(pad, docY, cardW, h);
        ctx.strokeStyle = rgba(t.ink, 0.24);
        ctx.lineWidth = 1;
        ctx.strokeRect(pad + 0.5, docY + 0.5, cardW - 1, h - 1);
        ctx.fillStyle = rgba(t.paper, 0.9);
        ctx.fillRect(pad + 13, docY + 22, 44, 44);
        ctx.strokeRect(pad + 13.5, docY + 22.5, 43, 43);
        drawIcon(config.icon, pad + 35, docY + 44, 25, t.ink, 1.55);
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
        rrFill(bx, by, 65, 36, 0, maxed ? rgba(t.ink, 0.05) : canAfford ? t.dark : rgba(t.ink, 0.08));
        rrStroke(bx, by, 65, 36, 0, maxed || !canAfford ? rgba(t.ink, 0.2) : t.dark, 1);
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
      text("界面主题", pad, docY, 17, t.ink, 600, true);
      text(save.profile.theme === "ivory" ? "当前 · 暖白" : save.profile.theme === "sage" ? "当前 · 灰绿" : "当前 · 浅粉", w - pad, docY + 1, 10, t.muted, 500, false, "right");
      docY += 22;
      C.THEME_ORDER.forEach(function (id) {
        const item = C.THEMES[id];
        const owned = save.profile.themes.includes(id);
        const active = save.profile.theme === id;
        const h = 76;
        rrFill(pad, docY, cardW, h, 0, active ? t.card : rgba(t.card, 0.6));
        rrStroke(pad, docY, cardW, h, 0, active ? rgba(t.ink, 0.75) : rgba(t.ink, 0.22), active ? 1.5 : 1);
        [item.paper, item.accent, item.olive].forEach(function (color, index) {
          ctx.fillStyle = color;
          ctx.fillRect(pad + 17 + index * 18, docY + 22, 16, 32);
          ctx.strokeStyle = rgba(t.ink, 0.25);
          ctx.lineWidth = 1;
          ctx.strokeRect(pad + 17.5 + index * 18, docY + 22.5, 15, 31);
        });
        text(item.name, pad + 86, docY + 31, 15.5, t.ink, 600, true);
        text(item.desc, pad + 86, docY + 51, 10.2, t.muted);
        const bx = pad + cardW - 78;
        const by = docY + 21;
        rrFill(bx, by, 64, 34, 0, active ? t.dark : owned ? rgba(t.card, 0.9) : t.paper);
        rrStroke(bx, by, 64, 34, 0, active ? t.dark : rgba(t.ink, 0.28), 1);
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
      ctx.strokeStyle = rgba(t.ink, 0.16);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, docY);
      ctx.lineTo(pad + cardW, docY);
      ctx.stroke();
      text("净肤币", pad, docY + 22, 12.5, t.ink, 600);
      text("完成预约、每日微距和自由护理都能获得；首次完成奖励更多。", pad, docY + 42, 10.3, t.muted);
      text("升级永久生效，所有进度自动保存在当前设备。", pad, docY + 59, 10.3, t.muted);
      docY += 108;
      ctx.restore();
      ui.maxScroll = Math.max(0, docY - (clipBottom - headerH));
      ui.scrollY = clamp(ui.scrollY, 0, ui.maxScroll);
      drawBottomNav();
    }

    function drawSwitch(x, y, on) {
      const t = theme();
      ctx.fillStyle = on ? t.ink : rgba(t.card, 0.8);
      ctx.fillRect(x, y, 42, 24);
      ctx.strokeStyle = rgba(t.ink, 0.65);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, 41, 23);
      ctx.fillStyle = on ? t.onDark : rgba(t.ink, 0.55);
      ctx.fillRect(on ? x + 21 : x + 4, y + 4, 17, 16);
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
      text("等级、记录和设置", pad, docY + 47, 11.5, t.muted);
      docY += 62;

      ctx.fillStyle = t.dark;
      ctx.fillRect(pad, docY, cardW, 112);
      text("小澄", pad + 20, docY + 36, 24, t.onDark, 600, true);
      text("Lv." + info.level + " · " + info.title, pad + 20, docY + 58, 11.5, rgba(t.onDark, 0.8), 500);
      ctx.fillStyle = rgba(t.onDark, 0.18);
      ctx.fillRect(pad + 20, docY + 74, cardW - 40, 5);
      ctx.fillStyle = rgba(t.onDark, 0.92);
      ctx.fillRect(pad + 20, docY + 74, (cardW - 40) * clamp(info.current / info.need, 0, 1), 5);
      text("连续到访 " + p.streak + " 天 · 再过 " + (info.need - info.current) + " 经验升级", pad + 20, docY + 98, 9.8, rgba(t.onDark, 0.72));
      docY += 126;

      const stats = [
        { label: "完成预约", value: completedCaseCount() + " / " + C.CASES.length },
        { label: "清除角栓", value: String(p.totalSpots) },
        { label: "最高连击", value: "x" + p.bestCombo },
        { label: "护理时长", value: formatTime(p.totalSeconds) }
      ];
      ctx.fillStyle = rgba(t.card, 0.75);
      ctx.fillRect(pad, docY, cardW, 76);
      ctx.strokeStyle = rgba(t.ink, 0.22);
      ctx.lineWidth = 1;
      ctx.strokeRect(pad + 0.5, docY + 0.5, cardW - 1, 75);
      const statW = cardW / 4;
      stats.forEach(function (stat, index) {
        const cx = pad + statW * (index + 0.5);
        text(fitText(stat.value, statW - 12, 19, 600, true), cx, docY + 30, 19, t.ink, 600, true, "center", "middle");
        text(stat.label, cx, docY + 55, 9.5, t.muted, 400, false, "center", "middle");
        if (index < 3) {
          ctx.fillStyle = rgba(t.ink, 0.14);
          ctx.fillRect(pad + statW * (index + 1), docY + 14, 1, 48);
        }
      });
      docY += 76 + 26;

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
        rrFill(x, y, achW, achH, 0, unlocked ? rgba(t.card, 0.8) : rgba(t.card, 0.3));
        rrStroke(x, y, achW, achH, 0, unlocked ? rgba(t.ink, 0.55) : rgba(t.ink, 0.16), 1);
        ctx.fillStyle = unlocked ? rgba(t.paper, 0.9) : rgba(t.ink, 0.03);
        ctx.fillRect(x + 10, y + 15, 38, 38);
        ctx.strokeStyle = unlocked ? rgba(t.ink, 0.55) : rgba(t.ink, 0.18);
        ctx.strokeRect(x + 10.5, y + 15.5, 37, 37);
        drawIcon(item.icon, x + 29, y + 34, 20, unlocked ? t.ink : t.faint, 1.6);
        text(item.name, x + 58, y + 28, 13.2, unlocked ? t.ink : t.muted, 600, true);
        text(fitText(item.desc, achW - 66, 9.3, 400, false), x + 58, y + 46, 9.3, unlocked ? t.muted : t.faint);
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
          label: "音效",
          sub: "全部由程序实时合成",
          type: "switch",
          on: p.settings.sound,
          action: function () { toggleSetting("sound"); }
        },
        {
          id: "haptics",
          icon: "haptics",
          label: "震动",
          sub: "取出角栓时轻震一下",
          type: "switch",
          on: p.settings.haptics,
          action: function () { toggleSetting("haptics"); }
        },
        {
          id: "tutorial",
          icon: "book",
          label: "新手引导",
          sub: "再看一遍三个步骤",
          type: "arrow",
          action: function () { sound("tap"); openModal("tutorial"); }
        },
        {
          id: "about",
          icon: "info",
          label: "关于",
          sub: "个人版 · 虚构解压玩法",
          type: "arrow",
          action: function () { sound("tap"); openModal("about"); }
        },
        {
          id: "reset",
          icon: "reset",
          label: "重置进度",
          sub: "清空全部进度，重新开始",
          type: "arrow",
          danger: true,
          action: function () { sound("tap"); openModal("confirmReset"); }
        }
      ];
      settings.forEach(function (item) {
        const h = 55;
        drawIcon(item.icon, pad + 10, docY + 27.5, 20, item.danger ? t.accent : t.ink, 1.55);
        text(item.label, pad + 32, docY + 23, 13.2, item.danger ? t.accent : t.ink, 600);
        text(item.sub, pad + 32, docY + 40, 9.5, t.muted);
        if (item.type === "switch") drawSwitch(pad + cardW - 58, docY + 15.5, item.on);
        else drawIcon("chevron-right", pad + cardW - 24, docY + 27.5, 15, t.muted);
        ctx.fillStyle = rgba(t.ink, 0.14);
        ctx.fillRect(pad, docY + h - 1, cardW, 1);
        addDocHit(pad, docY, cardW, h, "setting-" + item.id, item.label, item.action);
        docY += h;
      });
      docY += 12;
      const note = "本作品为虚构解压游戏，不提供医疗建议。现实皮肤问题请咨询医生。";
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

      text("护理结果", pad, view.safeTop + 20, 10.5, t.muted, 600);
      text(result.completedAt.replace(/-/g, "."), w - pad, view.safeTop + 20, 10, t.muted, 500, false, "right");

      rrFill(pad, cardY, cardW, cardH, 0, t.card);
      rrStroke(pad, cardY, cardW, cardH, 0, rgba(t.ink, 0.65), 1);

      const modeLabel = result.mode === "case" ? "预约护理" : result.mode === "daily" ? "每日微距" : "自由护理";
      text(modeLabel, pad + 24, sy(30), fs(9.5), t.muted, 600);
      const sealX = pad + cardW - 46;
      const sealY = sy(48);
      ctx.strokeStyle = rgba(t.ink, 0.78);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sealX - 23, sealY - 23, 46, 46);
      ctx.strokeStyle = rgba(t.ink, 0.24);
      ctx.lineWidth = 1;
      ctx.strokeRect(sealX - 18.5, sealY - 18.5, 37, 37);
      text(result.mode === "zen" ? "净" : result.rating, sealX, sealY + 1, fs(22), t.ink, 600, true, "center", "middle");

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
        drawIcon("check", pad + 32, starY, 16, t.ink, 1.8);
        text("不计星级，完成即记录", pad + 48, starY, fs(10.5), t.muted, 500, false, "left", "middle");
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
      rrFill(pad + 20, specY, cardW - 40, specH, 0, rgba(t.paper, 0.9));
      rrStroke(pad + 20, specY, cardW - 40, specH, 0, rgba(t.ink, 0.2), 1);
      const specimen = C.SPECIMENS.find(function (item) { return item.id === result.specimenId; });
      if (specimen) {
        drawSpecimen(specimen.id, pad + 63, specY + specH / 2, 80 * Math.max(0.78, scaleY), false);
        const tx = pad + 108;
        const rarity = C.RARITIES[specimen.rarity];
        drawPill(result.specimenNew ? "新收录" : "再次遇见", tx, specY + 15, {
          bg: result.specimenNew ? t.dark : rgba(t.card, 0.8),
          color: result.specimenNew ? t.onDark : t.muted,
          size: fs(9),
          h: 21,
          padX: 8,
          radius: 0,
          border: result.specimenNew ? t.dark : rgba(t.ink, 0.3)
        });
        text(specimen.name, tx, specY + 58, fs(19), t.ink, 600, true);
        text(rarity.name + " · 图鉴", pad + cardW - 32, specY + 54, fs(9.5), rarity.color, 600, false, "right");
        paragraph(specimen.desc, tx, specY + 70, cardW - 140, fs(10.2), fs(15), t.muted, 400, false, 2);
      }

      const rewardY = sy(474);
      drawPill("净肤币 +" + result.coins, pad + 24, rewardY, {
        bg: rgba(t.paper, 0.9),
        color: t.ink,
        size: fs(10.5),
        weight: 600,
        h: 28 * Math.max(0.86, scaleY),
        padX: 10,
        radius: 0,
        border: rgba(t.ink, 0.35)
      });
      const firstPillW = measure("净肤币 +" + result.coins, fs(10.5), 600, false) + 20;
      drawPill("经验 +" + result.xp, pad + 33 + firstPillW, rewardY, {
        bg: rgba(t.paper, 0.9),
        color: t.ink,
        size: fs(10.5),
        weight: 600,
        h: 28 * Math.max(0.86, scaleY),
        padX: 10,
        radius: 0,
        border: rgba(t.ink, 0.35)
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
          ? "已记入预约簿，下一位客人已解锁"
          : result.mode === "case"
            ? "已更新预约簿最佳成绩"
            : "已记入手账与图鉴";
      text(fitText(footText, cardW - 48, fs(10), 500, false), pad + 24, sy(527), fs(10), achNames.length ? t.accent : t.muted, 500);

      const bottomY = sy(574);
      ctx.strokeStyle = t.line;
      ctx.beginPath();
      ctx.moveTo(pad + 24, bottomY);
      ctx.lineTo(pad + cardW - 24, bottomY);
      ctx.stroke();
      text("个人版 · 本地存档", pad + 24, bottomY + 27, fs(11), t.muted, 500, false, "left", "middle");
      text(result.cleared + " 颗 · " + formatClock(result.elapsed), pad + cardW - 24, bottomY + 27, fs(10), t.faint, 400, false, "right", "middle");

      const actions = getResultActions();
      rrFill(pad, actionsTop, cardW, 48, 0, t.dark);
      text(actions[0].label, w / 2, actionsTop + 24.5, 13.5, t.onDark, 600, false, "center", "middle");
      addHit(pad, actionsTop, cardW, 48, actions[0].id, actions[0].label, actions[0].onClick);

      const secondaryY = actionsTop + 56;
      const secW = (cardW - 10) / 2;
      actions.slice(1).forEach(function (action, index) {
        const x = pad + index * (secW + 10);
        rrFill(x, secondaryY, secW, 42, 0, rgba(t.card, 0.82));
        rrStroke(x, secondaryY, secW, 42, 0, rgba(t.ink, 0.3), 1);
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
        const r = spot.r * u;
        ctx.save();
        ctx.translate(spot.x, spot.y);
        if (spot.type === "pimple") {
          const markFade = clamp(1 - age / 6, 0, 1);
          const halo = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 1.35);
          halo.addColorStop(0, "rgba(192,72,60," + (0.5 * markFade).toFixed(3) + ")");
          halo.addColorStop(0.52, "rgba(203,96,80," + (0.22 * markFade).toFixed(3) + ")");
          halo.addColorStop(1, "rgba(203,96,80,0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(112,38,32," + (0.4 * markFade).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (spot.type === "hair") {
          ctx.strokeStyle = "rgba(64,40,28," + (0.58 * fade).toFixed(3) + ")";
          ctx.lineWidth = 1.5 * u;
          ctx.beginPath();
          ctx.arc(0, 0, 2.8 * u, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "rgba(64,40,28," + (0.32 * fade).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(0, 0, 1.2 * u, 0, Math.PI * 2);
          ctx.fill();
        } else if (spot.removedSource === "wipe" || spot.type === "sebum") {
          const sheen = ctx.createRadialGradient(-r * 0.2, -r * 0.24, 1, 0, 0, r * 1.5);
          sheen.addColorStop(0, "rgba(255,251,238," + (0.62 * fade).toFixed(3) + ")");
          sheen.addColorStop(0.5, "rgba(246,242,226," + (0.22 * fade).toFixed(3) + ")");
          sheen.addColorStop(1, "rgba(246,242,226,0)");
          ctx.fillStyle = sheen;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(110,74,48," + (0.2 * fade).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(0, 0, 1.6 * u, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 1.9);
          glow.addColorStop(0, "rgba(255,246,226," + (0.34 * fade).toFixed(3) + ")");
          glow.addColorStop(0.45, "rgba(255,231,206," + (0.13 * fade).toFixed(3) + ")");
          glow.addColorStop(1, "rgba(255,231,206,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(92,52,36," + (0.34 * fade).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.16 + 1 * u, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,228,204," + (0.3 * fade).toFixed(3) + ")";
          ctx.lineWidth = 1 * u;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.42, Math.PI * 0.15, Math.PI * 0.85);
          ctx.stroke();
        }
        if (spot.removedByStrand && age < 1.45) {
          const p = clamp(age / 1.45, 0, 1);
          const shrink = 1 - easeOutCubic(p) * 0.58;
          ctx.fillStyle = "rgba(64,31,20," + (0.44 * (1 - p)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.ellipse(
            0,
            r * 0.03,
            Math.max(1.2 * u, r * 0.24 * shrink),
            Math.max(0.8 * u, r * 0.15 * shrink),
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.strokeStyle = "rgba(255,231,207," + (0.34 * (1 - p)).toFixed(3) + ")";
          ctx.lineWidth = 1.1 * u;
          ctx.beginPath();
          ctx.arc(0, 0, r * (0.48 + p * 0.18), Math.PI * 1.1, Math.PI * 1.72);
          ctx.stroke();
          ctx.fillStyle = "rgba(255,248,236," + (0.58 * (1 - p)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(-r * 0.22, -r * 0.2, 1.7 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        if (age < 1.15 && !spot.removedByStrand) {
          const p = age / 1.15;
          ctx.strokeStyle = "rgba(255,247,228," + (0.55 * (1 - p)).toFixed(3) + ")";
          ctx.lineWidth = 1.8 * u;
          ctx.beginPath();
          ctx.arc(0, 0, (r * 0.9 + easeOutCubic(p) * 32 * u), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      });
    }

    function drawActiveSpot(spot) {
      const u = view.u;
      const r = spot.r * u;
      const info = spot.info;
      const isExtruding = spot.state === "extruding";
      let squeeze = 0;
      if (isExtruding && run.extrusions) {
        const extrusion = run.extrusions.find(function (item) { return item.spotId === spot.id; });
        if (extrusion) squeeze = clamp(extrusion.age / extrusion.growDuration, 0, 1);
      }
      const isPulling = spot.pull > 0 && (run.hand.targetId === spot.id || run.suctionTarget === spot.id);
      const isSuction = run.suctionTarget === spot.id;
      const angle = ((spot.variant % 100) - 50) * 0.004;

      ctx.save();
      ctx.translate(spot.x, spot.y);
      if (isExtruding) {
        const shrink = 1 - squeeze * 0.24;
        ctx.scale(shrink, shrink * (1 - squeeze * 0.08));
      }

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

      if (
        spot.soft > 0.55 &&
        spot.type !== "whitehead" &&
        spot.type !== "milia" &&
        spot.type !== "pimple" &&
        spot.type !== "hair" &&
        spot.type !== "sebum"
      ) {
        ctx.fillStyle = "rgba(255,249,232," + (0.28 + spot.soft * 0.28).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(-r * 0.55, -r * 0.75, r * 0.28, r * 0.48, -0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      if (spot.type === "pimple") {
        const halo = ctx.createRadialGradient(0, r * 0.1, r * 0.3, 0, 0, r * 2.35);
        halo.addColorStop(0, "rgba(198,66,54,0.42)");
        halo.addColorStop(0.55, "rgba(206,92,78,0.2)");
        halo.addColorStop(1, "rgba(206,92,78,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, r * 0.1, r * 2.35, 0, Math.PI * 2);
        ctx.fill();
        const squash = 1 + Math.sin(time * 5 + spot.variant) * 0.015;
        const bump = ctx.createRadialGradient(-r * 0.34, -r * 0.42, r * 0.08, 0, 0, r * 1.15);
        bump.addColorStop(0, "#F29A83");
        bump.addColorStop(0.45, "#DC6D59");
        bump.addColorStop(0.84, "#BB4639");
        bump.addColorStop(1, "rgba(140,48,40,0.92)");
        ctx.fillStyle = bump;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.04 * squash, (r * 0.96) / squash, angle, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,240,226,0.5)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.36, -r * 0.4, r * 0.26, r * 0.14, -0.5, 0, Math.PI * 2);
        ctx.fill();
        if (spot.opened) {
          ctx.fillStyle = "rgba(88,38,32,0.86)";
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.34, r * 0.27, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(252,236,204,0.92)";
          ctx.beginPath();
          ctx.ellipse(0, r * 0.02, r * 0.14, r * 0.18, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,214,196,0.55)";
          ctx.lineWidth = 1.4 * u;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const core = ctx.createRadialGradient(-r * 0.08, -r * 0.12, r * 0.04, 0, 0, r * 0.44);
          core.addColorStop(0, "#FFF4D8");
          core.addColorStop(0.62, "#F5D59B");
          core.addColorStop(1, "rgba(228,174,110,0)");
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(0, -r * 0.04, r * 0.46, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,252,240,0.86)";
          ctx.beginPath();
          ctx.ellipse(-r * 0.09, -r * 0.2, r * 0.12, r * 0.07, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (spot.type === "sebum") {
        ctx.fillStyle = "rgba(76,46,32,0.62)";
        ctx.beginPath();
        ctx.ellipse(0, r * 0.1, r * 0.72, r * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        const lift = spot.pull * 8 * u + Math.sin(time * 2.2 + spot.variant) * 0.6 * u;
        const bead = ctx.createRadialGradient(-r * 0.3, -r * 0.42 - lift, r * 0.06, 0, -lift, r * 1.06);
        bead.addColorStop(0, "#FFF5C2");
        bead.addColorStop(0.42, "#F1CB64");
        bead.addColorStop(0.82, "#D2A03C");
        bead.addColorStop(1, "rgba(150,106,40,0.92)");
        ctx.fillStyle = bead;
        ctx.beginPath();
        ctx.ellipse(0, -lift, r * 0.86, r * 0.94, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,242,0.82)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.32, -r * 0.36 - lift, r * 0.2, r * 0.11, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,240,178,0.4)";
        ctx.beginPath();
        ctx.ellipse(r * 0.22, r * 0.28 - lift, r * 0.22, r * 0.13, 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (spot.type === "hair") {
        ctx.fillStyle = "rgba(54,34,24,0.48)";
        ctx.beginPath();
        ctx.ellipse(0, r * 0.14, r * 0.66, r * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        const lift = spot.pull * 26 * u;
        ctx.strokeStyle = "rgba(255,232,206,0.32)";
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.arc(0, r * 0.24, r * 0.88, 0.2, Math.PI - 0.2);
        ctx.stroke();
        const strands = [
          { len: 2.25, bend: -0.7, width: 2.5 },
          { len: 1.7, bend: 0.95, width: 2.1 },
          { len: 1.25, bend: -0.2, width: 1.7 }
        ];
        strands.forEach(function (strand, index) {
          const endY = -r * strand.len - lift;
          const sway = Math.sin(time * 2 + spot.variant + index) * 1.6 * u;
          ctx.strokeStyle = index === 0 ? "#281E18" : index === 1 ? "#3E2E23" : "#574132";
          ctx.lineWidth = strand.width * u;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(index * 1.4 * u, r * 0.18);
          ctx.bezierCurveTo(
            r * 0.25 + sway,
            endY * 0.34,
            r * strand.bend + sway,
            endY * 0.7,
            r * strand.bend * 0.62 + sway,
            endY
          );
          ctx.stroke();
          if (isPulling && index === 0) {
            ctx.fillStyle = "#2B2019";
            ctx.beginPath();
            ctx.arc(r * strand.bend * 0.62 + sway, endY, 2.1 * u, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.fillStyle = "rgba(255,244,224," + (0.16 + spot.soft * 0.24).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(-r * 0.28, r * 0.12, r * 0.24, r * 0.3, -0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (spot.type === "blackhead" || spot.type === "deep" || spot.type === "glitter") {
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

      if (run.hand.targetId === spot.id && spot.pull > 0) {
        if (spot.type === "milia") {
          const lift = spot.pull * 27 * u;
          ctx.strokeStyle = "rgba(136,82,48,0.76)";
          ctx.lineWidth = Math.max(2, (5.5 - spot.pull * 3.5) * u);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.2 - lift);
          ctx.quadraticCurveTo(4 * u, -lift * 0.5, 0, -r * 0.25);
          ctx.stroke();
          const pearl = ctx.createRadialGradient(-r * 0.3, -r * 0.5 - lift, 1, 0, -r * 0.55 - lift, r);
          pearl.addColorStop(0, "#FFFFFF");
          pearl.addColorStop(0.55, "#F8EBDA");
          pearl.addColorStop(1, "#D9BD9C");
          ctx.fillStyle = pearl;
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.55 - lift, r * (0.58 - spot.pull * 0.08), r * (0.76 + spot.pull * 0.25), 0.08, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,252,0.7)";
          ctx.beginPath();
          ctx.ellipse(-r * 0.17, -r * 0.8 - lift, r * 0.14, r * 0.24, 0.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (spot.type === "hair") {
          ctx.strokeStyle = "rgba(255,244,224," + (0.3 + spot.pull * 0.4).toFixed(3) + ")";
          ctx.lineWidth = 1.4 * u;
          ctx.beginPath();
          ctx.arc(0, r * 0.1, r * (1 + spot.pull * 0.35), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (isSuction && !isExtruding) {
        const power = run.suction || 0;
        const ringR = r + (16 - power * 8) * u;
        ctx.save();
        ctx.rotate(time * 1.6);
        ctx.strokeStyle = "rgba(255,250,238,0.8)";
        ctx.lineWidth = 2 * u;
        ctx.setLineDash([5 * u, 5 * u]);
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.strokeStyle = "rgba(46,40,35,0.16)";
        ctx.lineWidth = 4 * u;
        ctx.beginPath();
        ctx.arc(0, 0, ringR + 3 * u, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * power);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,252,242,0.92)";
        ctx.lineWidth = 2 * u;
        ctx.beginPath();
        ctx.arc(0, 0, ringR + 3 * u, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * power);
        ctx.stroke();
        for (let i = 0; i < 4; i += 1) {
          const a = time * 2.2 + i * (Math.PI / 2);
          const dist = ringR + 14 * u - ((time * 26) % (14 * u));
          ctx.fillStyle = "rgba(255,250,236," + (0.25 + power * 0.5).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, 1.8 * u, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (run.pressureTarget === spot.id && !isExtruding) {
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
      } else if (spot.pulse > 0.05 && !isExtruding) {
        ctx.strokeStyle = "rgba(255,246,228," + (0.48 * spot.pulse).toFixed(3) + ")";
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        ctx.arc(0, 0, (r + 6 * u) + (1 - spot.pulse) * 8 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function imageReady(img) {
      return !!img && img.complete !== false && (img.naturalWidth || img.width || 0) > 0;
    }

    function buildStrandSpine(extrusion, length, progress, release, lean) {
      const segments = 44;
      const phase = extrusion.phase || 0;
      const waveAmp = (extrusion.sway || 6) / 125;
      const waveGate = 0.4 + 0.6 * Math.sin(Math.PI * clamp(progress * 1.08, 0, 1));
      const curlAmount = (extrusion.curl || 0.8) * (0.86 + 0.14 * Math.sin(time * 1.16 + phase));
      const totalLength = length * (release > 0 ? 1 + 0.07 * Math.sin(release * Math.PI) : 1);
      const step = totalLength / segments;
      const points = [];
      let x = 0;
      let y = 0;
      for (let i = 0; i <= segments; i += 1) {
        const s = i / segments;
        const vibration = Math.sin(
          time * (extrusion.speed || 1.8) + phase + s * (extrusion.wave || 2) * Math.PI
        );
        const whip =
          release > 0 ? Math.sin(release * Math.PI * 1.35 - s * 2.2) * 0.2 * release : 0;
        const angle =
          -Math.PI / 2 +
          (extrusion.dirX || 0) * (0.38 + 0.55 * s) +
          curlAmount * Math.pow(s, 1.5) +
          vibration * waveAmp * (0.32 + 0.68 * s) * waveGate +
          whip * s;
        if (i > 0) {
          x += Math.cos(angle) * step;
          y += Math.sin(angle) * step;
        }
        points.push({ x: x, y: y, angle: angle, s: s });
      }
      if (lean) {
        const cosLean = Math.cos(lean);
        const sinLean = Math.sin(lean);
        points.forEach(function (point) {
          const rotatedX = point.x * cosLean - point.y * sinLean;
          const rotatedY = point.x * sinLean + point.y * cosLean;
          point.x = rotatedX;
          point.y = rotatedY;
          point.angle += lean;
        });
      }
      return points;
    }

    function drawSqueezeTent(spot, extrusion, progress, release) {
      const u = view.u;
      const r = spot.r * u;
      const skin = extrusion.skin || STRAND_STYLE.blackhead.skin;
      const fade = release > 0 ? clamp(1 - release / 0.55, 0, 1) : 1;
      if (fade <= 0.01) return;
      const tension = clamp(progress / 0.18, 0, 1) * (release > 0 ? 1 - release : 1);
      ctx.save();
      ctx.translate(spot.x + Math.sin(time * 7.2 + extrusion.phase) * 0.6 * tension, spot.y);

      const shadow = ctx.createRadialGradient(0, r * 0.16, r * 0.12, 0, r * 0.24, r * 1.42);
      shadow.addColorStop(0, "rgba(52,22,13,0.26)");
      shadow.addColorStop(0.55, "rgba(52,22,13,0.1)");
      shadow.addColorStop(1, "rgba(52,22,13,0)");
      ctx.globalAlpha = 0.78 * fade;
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.26, r * 1.42, r * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();

      if (spot.type === "pimple") {
        const hot = ctx.createRadialGradient(0, r * 0.05, r * 0.12, 0, r * 0.1, r * 1.55);
        hot.addColorStop(0, "rgba(146,40,32," + (0.24 * fade).toFixed(3) + ")");
        hot.addColorStop(0.6, "rgba(180,64,52," + (0.1 * fade).toFixed(3) + ")");
        hot.addColorStop(1, "rgba(180,64,52,0)");
        ctx.fillStyle = hot;
        ctx.beginPath();
        ctx.ellipse(0, r * 0.08, r * 1.42, r * 0.98, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(137,45,37," + (0.36 * tension).toFixed(3) + ")";
        ctx.lineWidth = 1.35 * u;
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.56 + tension * 0.12), Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,221,202," + (0.36 * tension).toFixed(3) + ")";
        ctx.lineWidth = 1.05 * u;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.88, Math.PI * 1.12, Math.PI * 1.68);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const scale = spot.type === "hair" ? 0.62 : 1;
      const tentH = r * (0.22 + tension * 0.62) * scale;
      ctx.globalAlpha = 0.64 * fade;
      const grad = ctx.createLinearGradient(-r, -tentH, r, r * 0.55);
      grad.addColorStop(0, skin[0]);
      grad.addColorStop(0.46, skin[1]);
      grad.addColorStop(1, "rgba(150,78,52,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-r * 0.86 * scale, r * 0.28);
      ctx.bezierCurveTo(-r * 0.8 * scale, -tentH * 0.35, -r * 0.46 * scale, -tentH * 0.72, -r * 0.18 * scale, -tentH);
      ctx.quadraticCurveTo(0, -tentH - r * 0.2, r * 0.18 * scale, -tentH);
      ctx.bezierCurveTo(r * 0.46 * scale, -tentH * 0.72, r * 0.8 * scale, -tentH * 0.35, r * 0.86 * scale, r * 0.28);
      ctx.quadraticCurveTo(0, r * 0.72, -r * 0.86 * scale, r * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = skin[0];
      ctx.globalAlpha = 0.42 * fade;
      ctx.lineWidth = 1.3 * u;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.3 * scale, -tentH * 0.58);
      ctx.quadraticCurveTo(-r * 0.56 * scale, r * 0.02, -r * 0.5 * scale, r * 0.3);
      ctx.stroke();

      ctx.globalAlpha = 0.38 * fade;
      ctx.strokeStyle = skin[2];
      ctx.lineWidth = 1.05 * u;
      for (let side = -1; side <= 1; side += 2) {
        ctx.beginPath();
        ctx.moveTo(side * r * 1.02, r * 0.06);
        ctx.quadraticCurveTo(side * r * 1.26, r * 0.28, side * r * 1.12, r * 0.58);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(side * r * 0.58, -tentH * 0.4);
        ctx.quadraticCurveTo(side * r * 0.88, -tentH * 0.18, side * r * 0.95, r * 0.16);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.38 * fade * tension;
      ctx.fillStyle = skin[0];
      ctx.beginPath();
      ctx.ellipse(0, -tentH * 0.52, r * 0.34, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawStrandJunction(spot, extrusion, fade) {
      if (fade <= 0.01) return;
      const u = view.u;
      const r = spot.r * u;
      const skin = extrusion.skin || STRAND_STYLE.blackhead.skin;
      ctx.save();
      ctx.translate(spot.x, spot.y);
      const tension =
        clamp(extrusion.age / Math.max(0.12, extrusion.growDuration * 0.52), 0, 1) *
        (1 - clamp((extrusion.releaseAge || 0) / 0.28, 0, 1));
      ctx.globalAlpha = fade;
      ctx.fillStyle = "rgba(48,22,14,0.42)";
      ctx.beginPath();
      ctx.ellipse(
        0,
        r * 0.04,
        r * (0.26 + tension * 0.12),
        r * (0.13 + tension * 0.07),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.fillStyle = skin[3];
      ctx.globalAlpha = 0.42 * fade;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.04, r * 0.36, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = skin[4];
      ctx.globalAlpha = 0.4 * fade;
      ctx.lineWidth = 1.15 * u;
      ctx.beginPath();
      ctx.arc(-r * 0.04, r * 0.04, r * 0.55, Math.PI * 1.04, Math.PI * 1.72);
      ctx.stroke();
      if (spot.type === "pimple") {
        ctx.globalAlpha = 0.42 * fade;
        ctx.strokeStyle = "rgba(167,52,44,0.8)";
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.48, Math.PI * 0.16, Math.PI * 0.84);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.58 * fade * tension;
      ctx.fillStyle = "rgba(255,249,235,0.92)";
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.02, Math.max(1.1, 1.7 * u), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawStrandFallback(extrusion, points, fullLength, grow) {
      const count = points.length;
      const baseWidth = fullLength * 0.058 * extrusion.width;
      const left = [];
      const right = [];
      for (let i = 0; i < count; i += 1) {
        const s = points[i].s;
        let width = baseWidth * (0.38 + 0.62 * smoothstep(0, 0.55, s));
        width += baseWidth * 0.8 * Math.exp(-Math.pow((s - 0.86) / 0.12, 2));
        if (s > 0.95) {
          width *= Math.max(0.1, Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.95) / 0.05, 2))));
        }
        const normalAngle = points[i].angle + Math.PI / 2;
        const nx = Math.cos(normalAngle);
        const ny = Math.sin(normalAngle);
        left.push({ x: points[i].x - nx * width, y: points[i].y - ny * width });
        right.push({ x: points[i].x + nx * width, y: points[i].y + ny * width });
      }
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i < count; i += 1) ctx.lineTo(left[i].x, left[i].y);
      for (let i = count - 1; i >= 0; i -= 1) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      const gradient = ctx.createLinearGradient(0, 0, 0, -fullLength * grow);
      gradient.addColorStop(0, extrusion.fallback[2]);
      gradient.addColorStop(0.55, extrusion.fallback[1]);
      gradient.addColorStop(1, extrusion.fallback[0]);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,247,228,0.5)";
      ctx.lineWidth = Math.max(1, baseWidth * 0.32);
      ctx.lineCap = "round";
      ctx.beginPath();
      const from = Math.floor(count * 0.32);
      for (let i = from; i < count - 2; i += 1) {
        const px = points[i].x + (left[i].x - points[i].x) * 0.46;
        const py = points[i].y + (left[i].y - points[i].y) * 0.46;
        if (i === from) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    function drawStrandRibbon(img, extrusion, points, fullLength, grow) {
      const texH = img.naturalHeight || img.height || 640;
      const texW = img.naturalWidth || img.width || 160;
      const top = texH * 0.014;
      const bottom = texH * 0.986;
      const contentH = bottom - top;
      const visibleH = contentH * clamp(grow, 0, 1);
      if (visibleH < 2) return;
      const destW = texW * (fullLength / contentH) * extrusion.width;
      const segments = points.length - 1;
      const destStep = (fullLength * grow) / segments;
      const bandHeight = visibleH / segments;
      for (let i = 0; i < points.length; i += 1) {
        const s = i / segments;
        const sourceY = top + (1 - Math.min(1, s + 0.5 / segments)) * visibleH;
        const srcH = Math.max(0.7, bandHeight);
        const angle = i === 0 ? points[i].angle : (points[i].angle + points[i - 1].angle) / 2;
        ctx.save();
        ctx.translate(points[i].x, points[i].y);
        ctx.rotate(angle + Math.PI / 2);
        ctx.drawImage(
          img,
          0,
          clamp(sourceY, top, Math.max(top, bottom - srcH - 0.5)),
          texW,
          srcH + 0.5,
          -destW / 2,
          -destStep * 0.56,
          destW,
          destStep * 1.12
        );
        ctx.restore();
      }
    }

    function drawStrandGlints(extrusion, points, fullLength, grow) {
      if (grow < 0.42) return;
      const u = view.u;
      const isGlitter = extrusion.type === "glitter" || extrusion.texture === "glitter";
      const wetTypes = isGlitter || extrusion.type === "pimple" || extrusion.type === "sebum";
      if (!wetTypes) return;
      const count = points.length - 1;
      if (isGlitter) {
        for (let k = 0; k < 2; k += 1) {
          const s = k === 0 ? 0.56 : 0.82;
          const point = points[Math.floor(s * count)];
          const twinkle = Math.pow(0.5 + 0.5 * Math.sin(time * 3.2 + extrusion.phase + k * 2.1), 3);
          const nx = Math.cos(point.angle + Math.PI / 2);
          const ny = Math.sin(point.angle + Math.PI / 2);
          const ox = point.x - nx * fullLength * 0.025;
          const oy = point.y - ny * fullLength * 0.025;
          const size = (1.5 + twinkle * 2.4) * u;
          starPath(ctx, ox, oy, size, size * 0.26, 4, time * 0.5 + k);
          ctx.fillStyle = "rgba(255,241,184," + (0.72 * twinkle * grow).toFixed(3) + ")";
          ctx.fill();
        }
        return;
      }
      const point = points[Math.floor(0.82 * count)];
      const nx = Math.cos(point.angle + Math.PI / 2);
      const ny = Math.sin(point.angle + Math.PI / 2);
      const ox = point.x - nx * fullLength * 0.018;
      const oy = point.y - ny * fullLength * 0.018;
      const pulse = 0.55 + 0.35 * Math.sin(time * 3.6 + extrusion.phase);
      ctx.fillStyle = "rgba(255,250,236," + (0.55 * pulse * grow).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(ox, oy, Math.max(1.1, 1.7 * u), Math.max(2.2, 3.2 * u), point.angle + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawStrandCompanions(img, extrusion, fullLength, grow, release, lean) {
      const specs = [
        {
          delay: 0.08,
          span: 0.64,
          scale: 0.56,
          width: 0.58,
          dir: -0.46,
          curl: 1.3,
          phase: 1.7,
          sway: 0.88
        },
        {
          delay: 0.2,
          span: 0.56,
          scale: 0.38,
          width: 0.5,
          dir: 0.52,
          curl: 0.94,
          phase: 3.2,
          sway: 0.74
        }
      ];
      specs.forEach(function (spec, index) {
        const localGrow = clamp((grow - spec.delay) / spec.span, 0, 1);
        if (localGrow < 0.07) return;
        const eased = Math.pow(localGrow, 0.88);
        const compFullLength = fullLength * spec.scale;
        const compLength = compFullLength * eased;
        if (compLength < 2.2) return;
        const companion = {
          phase: extrusion.phase + spec.phase,
          sway: extrusion.sway * spec.sway,
          curl: extrusion.curl * spec.curl,
          speed: extrusion.speed * (1.06 - index * 0.05),
          wave: extrusion.wave * (0.92 + index * 0.08),
          dirX: spec.dir + (extrusion.dirX || 0) * 0.18,
          type: extrusion.type,
          texture: extrusion.texture,
          width: extrusion.width * spec.width,
          fallback: extrusion.fallback,
          skin: extrusion.skin
        };
        const compPoints = buildStrandSpine(
          companion,
          compLength,
          localGrow,
          release,
          lean + (index === 0 ? -0.09 : 0.08)
        );
        if (imageReady(img)) {
          drawStrandRibbon(img, companion, compPoints, compFullLength, eased);
        } else {
          drawStrandFallback(companion, compPoints, compFullLength, eased);
        }
      });
    }

    function drawStrandBeads(extrusion, points, fullLength, grow) {
      if (grow < 0.2) return;
      const u = view.u;
      const type = extrusion.type;
      const wet = ["pimple", "sebum", "glitter", "whitehead", "milia"].includes(type);
      const wetColors =
        type === "pimple"
          ? ["#F7E2AE", "#E4B177", "rgba(171,69,59,0.78)"]
          : type === "sebum" || type === "glitter"
            ? ["#FFF0AE", "#DFAE47", "rgba(139,89,22,0.7)"]
            : ["#FFF9E9", "#E7D4AE", "rgba(165,138,96,0.62)"];
      const waxColors =
        type === "deep"
          ? ["#C9B184", "#8B6D49"]
          : type === "hair"
            ? ["#483428", "#261C17"]
            : ["#A87643", "#6D4729"];
      const seeds = wet ? [0.42, 0.66, 0.84] : [0.3, 0.5, 0.7, 0.88];
      const last = points.length - 1;
      ctx.save();
      seeds.forEach(function (s, index) {
        const visible = clamp((grow - s * 0.72 - 0.05) / 0.18, 0, 1);
        if (visible <= 0.01) return;
        const point = points[Math.min(last, Math.ceil(s * last))];
        const normal = point.angle + Math.PI / 2;
        const side = index % 2 === 0 ? -1 : 1;
        const offset =
          fullLength *
          (wet ? 0.028 : 0.038) *
          side *
          (0.72 + (index % 3) * 0.16);
        const bx = point.x + Math.cos(normal) * offset;
        const by = point.y + Math.sin(normal) * offset;
        if (wet) {
          const radius = Math.max(1.5, (2.85 - index * 0.34) * u) * (0.82 + visible * 0.24);
          const grad = ctx.createRadialGradient(
            bx - radius * 0.35,
            by - radius * 0.38,
            radius * 0.06,
            bx,
            by,
            radius * 1.16
          );
          grad.addColorStop(0, "rgba(255,255,246,0.96)");
          grad.addColorStop(0.32, wetColors[0]);
          grad.addColorStop(0.79, wetColors[1]);
          grad.addColorStop(1, wetColors[2]);
          ctx.globalAlpha = visible;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(bx, by, radius * 1.08, radius * 0.82, point.angle, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,250," + (0.66 * visible).toFixed(3) + ")";
          ctx.beginPath();
          ctx.ellipse(
            bx - radius * 0.32,
            by - radius * 0.3,
            radius * 0.26,
            radius * 0.15,
            -0.5,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else {
          const radius = (1.4 + (index % 2) * 0.75) * u * (0.74 + visible * 0.26);
          ctx.globalAlpha = 0.76 * visible;
          ctx.fillStyle = waxColors[index % waxColors.length];
          ctx.beginPath();
          ctx.ellipse(
            bx,
            by,
            radius * 1.35,
            radius * 0.7,
            point.angle + side * 0.4,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.fillStyle = "rgba(255,244,222," + (0.42 * visible).toFixed(3) + ")";
          ctx.beginPath();
          ctx.ellipse(
            bx - radius * 0.3,
            by - radius * 0.22,
            radius * 0.32,
            radius * 0.17,
            -0.4,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      });
      ctx.restore();
    }

    function drawExtrusions() {
      if (!run || !run.extrusions || !run.extrusions.length) return;
      const u = view.u;
      const stage = stageRect();
      run.extrusions.forEach(function (extrusion) {
        const spot = run.spots.find(function (item) { return item.id === extrusion.spotId; });
        if (!spot) return;
        const progress = clamp(extrusion.age / extrusion.growDuration, 0, 1);
        const grow = Math.pow(progress, 0.82);
        const release = extrusion.finalized
          ? clamp(extrusion.releaseAge / extrusion.releaseDuration, 0, 1)
          : 0;
        const fullLength = extrusion.baseLength * u;
        const baseX = spot.x;
        const baseY = spot.y - 2 * u;
        const style = STRAND_STYLE[extrusion.texture] || STRAND_STYLE[extrusion.type] || STRAND_STYLE.blackhead;

        drawSqueezeTent(spot, extrusion, progress, release);
        const rawLength = fullLength * grow;
        const headroom = Math.max(36 * u, baseY - (stage.y + 18 * u));
        const sidePos = Math.max(26 * u, view.w - 16 * u - baseX);
        const sideNeg = Math.max(26 * u, baseX - 16 * u);
        let leanDir = (extrusion.dirX || 0) >= 0 ? 1 : -1;
        let sideRoom = leanDir > 0 ? sidePos : sideNeg;
        if (sideRoom < 56 * u) {
          leanDir = -leanDir;
          sideRoom = leanDir > 0 ? sidePos : sideNeg;
        }
        const maxFit = Math.sqrt(headroom * headroom + sideRoom * sideRoom);
        const fitScale = rawLength > 0 ? Math.min(1, (maxFit * 0.92) / rawLength) : 1;
        const effectiveGrow = grow * fitScale;
        const length = fullLength * effectiveGrow;
        if (length < 1.2) return;
        let lean = 0;
        if (length > headroom) {
          lean = leanDir * Math.min(1.25, Math.acos(clamp((headroom * 0.88) / length, 0.1, 1)));
        }

        const releaseEase = 1 - Math.pow(1 - release, 3);
        const lift = releaseEase * Math.min(44 * u, Math.max(18 * u, headroom * 0.55));
        const drift =
          ((extrusion.releaseDir || 1) * 18 + (extrusion.dirX || 0) * 16) * u * releaseEase;
        const releaseRot =
          release > 0
            ? (extrusion.releaseDir || 1) *
                (0.22 + 0.12 * Math.abs(extrusion.dirX || 0)) *
                Math.sin(release * Math.PI * 0.92) +
              (extrusion.dirX || 0) * 0.3 * releaseEase
            : 0;
        const alpha = release > 0 ? clamp(1 - Math.pow(release, 2.6), 0, 1) : 1;
        const points = buildStrandSpine(extrusion, length, progress, release, lean);

        ctx.save();
        ctx.translate(baseX + drift + 2 * u, baseY - lift + 3 * u);
        ctx.rotate(releaseRot);
        ctx.globalAlpha = 0.2 * alpha;
        ctx.strokeStyle = spot.type === "pimple" ? "#61281f" : "#35200f";
        ctx.lineWidth = Math.max(2.5, length * 0.06 * extrusion.width);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (let i = 1; i < points.length; i += 1) {
          if (i === 1) ctx.moveTo(points[i].x, points[i].y);
          else ctx.lineTo(points[i].x, points[i].y);
        }
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(baseX + drift, baseY - lift);
        ctx.rotate(releaseRot);
        ctx.globalAlpha = alpha;
        const strandImage = images["fx-" + extrusion.texture];
        drawStrandCompanions(
          imageReady(strandImage) ? strandImage : null,
          extrusion,
          fullLength,
          effectiveGrow,
          release,
          lean
        );
        if (imageReady(strandImage)) {
          drawStrandRibbon(strandImage, extrusion, points, fullLength, effectiveGrow);
        } else {
          drawStrandFallback(extrusion, points, fullLength, effectiveGrow);
        }
        drawStrandBeads(extrusion, points, fullLength, effectiveGrow);
        drawStrandGlints(extrusion, points, fullLength, effectiveGrow);
        ctx.restore();

        if (release < 0.28) drawStrandJunction(spot, extrusion, 1 - release / 0.28);

        if (release > 0 && release < 0.42) {
          const threadAlpha = 1 - release / 0.42;
          ctx.save();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = rgba(style.fallback[1], 0.6 * threadAlpha);
          ctx.lineWidth = Math.max(0.6, 2.1 * u * threadAlpha);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(baseX, baseY);
          ctx.quadraticCurveTo(
            baseX + drift * 0.35 + 4 * u,
            baseY - lift * 0.5,
            baseX + drift,
            baseY - lift
          );
          ctx.stroke();
          ctx.restore();
        }
      });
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

    function careCoveredAt(x, y, grid) {
      const stage = stageRect();
      if (x < stage.x || x > stage.x + stage.w || y < stage.y || y > stage.y + stage.h) {
        return false;
      }
      const col = clamp(Math.floor(((x - stage.x) / stage.w) * GRID_COLS), 0, GRID_COLS - 1);
      const row = clamp(Math.floor(((y - stage.y) / stage.h) * GRID_ROWS), 0, GRID_ROWS - 1);
      return !!grid[row * GRID_COLS + col];
    }

    function drawCareDew(x, y, radius, step, alpha, angle) {
      const u = view.u;
      const r = Math.max(1.4 * u, radius);
      const palettes = [
        ["205,240,249", "157,215,231", "96,157,178"],
        ["219,245,240", "162,222,214", "92,159,150"],
        ["255,247,234", "239,213,185", "180,137,102"]
      ];
      const shade = palettes[clamp(step, 0, 2)];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle || 0);
      const grad = ctx.createRadialGradient(-r * 0.36, -r * 0.42, r * 0.04, 0, 0, r * 1.16);
      grad.addColorStop(0, "rgba(255,255,255," + (0.95 * alpha).toFixed(3) + ")");
      grad.addColorStop(0.28, "rgba(" + shade[0] + "," + (0.92 * alpha).toFixed(3) + ")");
      grad.addColorStop(0.74, "rgba(" + shade[1] + "," + (0.86 * alpha).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(" + shade[2] + "," + (0.72 * alpha).toFixed(3) + ")");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.12, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,252," + (0.48 * alpha).toFixed(3) + ")";
      ctx.lineWidth = Math.max(0.65, r * 0.18);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, Math.PI * 1.08, Math.PI * 1.68);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,252," + (0.74 * alpha).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(-r * 0.35, -r * 0.32, r * 0.24, r * 0.12, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawCreamDab(x, y, radius, alpha, angle) {
      const u = view.u;
      const r = Math.max(2.2 * u, radius);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle || 0);
      ctx.fillStyle = "rgba(88,51,32," + (0.11 * alpha).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(0, r * 0.34, r * 1.24, r * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,240,219," + (0.86 * alpha).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, 0, r * 1.06, r * 0.68, -0.16, 0, Math.PI * 2);
      ctx.ellipse(r * 0.32, r * 0.08, r * 0.75, r * 0.58, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,249,238," + (0.55 * alpha).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.2, r * 0.55, r * 0.22, -0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,249," + (0.48 * alpha).toFixed(3) + ")";
      ctx.lineWidth = Math.max(0.7, r * 0.15);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.7, Math.PI * 1.1, Math.PI * 1.7);
      ctx.stroke();
      ctx.restore();
    }

    function drawCareTrail(trail) {
      const u = view.u;
      const a = clamp(trail.life / trail.max, 0, 1);
      const travel = 1 - a;
      const size = trail.size;
      const step = trail.type === "cold" ? 0 : trail.type === "toner" ? 1 : 2;
      const rng = seededRandom(trail.seed || 1);
      const glowColors = ["213,240,248", "224,243,239", "255,232,209"];
      ctx.save();
      ctx.translate(trail.x, trail.y);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 1.32);
      glow.addColorStop(0, "rgba(" + glowColors[step] + "," + (0.12 * a).toFixed(3) + ")");
      glow.addColorStop(0.56, "rgba(" + glowColors[step] + "," + (0.045 * a).toFixed(3) + ")");
      glow.addColorStop(1, "rgba(" + glowColors[step] + ",0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, size * 1.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(trail.angle || 0);
      if (step === 0) {
        ctx.fillStyle = "rgba(211,241,250," + (0.2 * a).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 1.16, size * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(246,254,255," + (0.42 * a).toFixed(3) + ")";
        ctx.lineWidth = 1.35 * u;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          size * (0.68 + travel * 0.24),
          size * (0.35 + travel * 0.12),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.strokeStyle = "rgba(245,254,255," + (0.38 * a).toFixed(3) + ")";
        ctx.lineWidth = 1.1 * u;
        for (let i = 0; i < 3; i += 1) {
          const px = (i - 1) * size * 0.48;
          const py = (i % 2 === 0 ? -1 : 1) * size * 0.15;
          ctx.beginPath();
          ctx.moveTo(px - 7 * u, py);
          ctx.lineTo(px + 7 * u, py);
          ctx.moveTo(px, py - 7 * u);
          ctx.lineTo(px, py + 7 * u);
          ctx.stroke();
        }
        ctx.rotate(-(trail.angle || 0));
        for (let i = 0; i < 3; i += 1) {
          drawCareDew(
            (rng() - 0.5) * size * 1.25,
            (rng() - 0.5) * size * 0.68,
            (2.2 + rng() * 2.2) * u,
            0,
            0.76 * a,
            (rng() - 0.5) * 1.5
          );
        }
      } else if (step === 1) {
        const wet = ctx.createLinearGradient(-size, -size * 0.5, size, size * 0.5);
        wet.addColorStop(0, "rgba(228,247,243," + (0.12 * a).toFixed(3) + ")");
        wet.addColorStop(0.5, "rgba(245,255,252," + (0.26 * a).toFixed(3) + ")");
        wet.addColorStop(1, "rgba(201,235,228," + (0.1 * a).toFixed(3) + ")");
        ctx.fillStyle = wet;
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 1.2, size * 0.66, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(248,255,253," + (0.44 * a).toFixed(3) + ")";
        ctx.lineWidth = 1.25 * u;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          size * (0.74 + travel * 0.28),
          size * (0.38 + travel * 0.13),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,252," + (0.42 * a).toFixed(3) + ")";
        ctx.lineWidth = 1.4 * u;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.78, Math.PI * 1.12, Math.PI * 1.62);
        ctx.stroke();
        ctx.rotate(-(trail.angle || 0));
        for (let i = 0; i < 4; i += 1) {
          drawCareDew(
            (rng() - 0.5) * size * 1.36,
            (rng() - 0.5) * size * 0.76,
            (2.1 + rng() * 2.5) * u,
            1,
            0.8 * a,
            (rng() - 0.5) * 1.7
          );
        }
      } else {
        ctx.fillStyle = "rgba(91,52,32," + (0.12 * a).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(1 * u, 4 * u, size * 1.22, size * 0.63, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,239,217," + (0.64 * a).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(-size * 0.18, 0, size * 1.12, size * 0.62, 0, 0, Math.PI * 2);
        ctx.ellipse(size * 0.46, size * 0.06, size * 0.56, size * 0.42, 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,249,238," + (0.42 * a).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(-size * 0.38, -size * 0.16, size * 0.64, size * 0.3, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,248," + (0.56 * a).toFixed(3) + ")";
        ctx.lineWidth = 1.25 * u;
        for (let i = -1; i <= 1; i += 1) {
          const py = i * size * 0.2;
          ctx.beginPath();
          ctx.moveTo(-size * 0.78, py + 3 * u);
          ctx.bezierCurveTo(
            -size * 0.24,
            py - 5 * u,
            size * 0.26,
            py + 6 * u,
            size * 0.8,
            py - 2 * u
          );
          ctx.stroke();
        }
        for (let i = 0; i < 2; i += 1) {
          drawCreamDab(
            (rng() - 0.5) * size * 0.9,
            (rng() - 0.5) * size * 0.42,
            (4 + rng() * 2.6) * u,
            0.68 * a,
            (rng() - 0.5) * 0.8
          );
        }
      }
      ctx.restore();
    }

    function drawCareIntro(intro, stage) {
      const step = clamp(intro.step || 0, 0, 2);
      const t = clamp(intro.age / intro.duration, 0, 1);
      const spread = smoothstep(0, 0.78, t);
      const fade = Math.min(1, t / 0.14) * Math.min(1, (1 - t) / 0.26);
      if (fade <= 0.02) return;
      const u = view.u;
      const lightColors = ["239,252,255", "244,255,251", "255,249,238"];
      const pointAt = function (s) {
        return {
          x: stage.x + stage.w * (0.08 + s * 0.84),
          y: stage.y + stage.h * (0.47 + Math.sin(s * Math.PI * 2.2 + 0.35) * 0.115)
        };
      };
      ctx.save();
      ctx.beginPath();
      ctx.rect(stage.x, stage.y, stage.w, stage.h);
      ctx.clip();

      const points = [];
      const pointCount = 32;
      for (let index = 0; index <= pointCount; index += 1) {
        const s = (index / pointCount) * spread;
        points.push(pointAt(s));
      }

      const traceSwath = function () {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let index = 1; index < points.length - 1; index += 1) {
          const midX = (points[index].x + points[index + 1].x) / 2;
          const midY = (points[index].y + points[index + 1].y) / 2;
          ctx.quadraticCurveTo(points[index].x, points[index].y, midX, midY);
        }
        const last = points[points.length - 1];
        ctx.lineTo(last.x, last.y);
      };

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      traceSwath();
      ctx.strokeStyle = "rgba(40,25,16," + (0.055 * fade).toFixed(3) + ")";
      ctx.lineWidth = 38 * u;
      ctx.stroke();
      traceSwath();
      ctx.strokeStyle =
        step === 0
          ? "rgba(198,235,246," + (0.2 * fade).toFixed(3) + ")"
          : step === 1
            ? "rgba(211,241,235," + (0.18 * fade).toFixed(3) + ")"
            : "rgba(255,235,212," + (0.42 * fade).toFixed(3) + ")";
      ctx.lineWidth = 30 * u;
      ctx.stroke();
      traceSwath();
      ctx.strokeStyle = "rgba(255,254,248," + ((step === 2 ? 0.26 : 0.14) * fade).toFixed(3) + ")";
      ctx.lineWidth = 9 * u;
      ctx.stroke();

      if (step === 2) {
        for (let ridge = -1; ridge <= 1; ridge += 1) {
          ctx.beginPath();
          for (let index = 0; index < points.length; index += 1) {
            const px = points[index].x;
            const py =
              points[index].y +
              ridge * 7 * u +
              Math.sin(px * 0.055 + index * 0.55) * 1.8 * u;
            if (index === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = "rgba(255,255,249," + (0.4 * fade).toFixed(3) + ")";
          ctx.lineWidth = 1.5 * u;
          ctx.stroke();
        }
      }
      ctx.restore();

      const rng = seededRandom(4703 + step * 131);
      for (let index = 0; index < 11; index += 1) {
        const s = (index + 0.35 + rng() * 0.3) / 11;
        const jitterY = (rng() - 0.5) * 14 * u;
        const radius = (2.2 + rng() * 1.6) * u;
        const angle = (rng() - 0.5) * 1.6;
        const kind = rng();
        if (s > spread + 0.005) continue;
        const point = pointAt(s);
        const px = point.x + Math.sin(s * 34) * 2 * u;
        const py = point.y + jitterY;
        const pop = clamp((spread - s) / 0.06, 0, 1);
        if (step === 0) {
          drawCareDew(px, py, radius, 0, 0.84 * fade * pop, angle);
          if (kind > 0.56) {
            ctx.save();
            ctx.globalAlpha = 0.5 * fade * pop;
            ctx.strokeStyle = "#F5FDFF";
            ctx.lineWidth = 1.1 * u;
            ctx.beginPath();
            const crossR = 3.2 * u;
            ctx.moveTo(px - crossR, py);
            ctx.lineTo(px + crossR, py);
            ctx.moveTo(px, py - crossR);
            ctx.lineTo(px, py + crossR);
            ctx.stroke();
            ctx.restore();
          }
        } else if (step === 1) {
          drawCareDew(px, py, radius * 1.08, 1, 0.86 * fade * pop, angle);
          if (kind > 0.45) {
            ctx.save();
            ctx.globalAlpha = 0.34 * fade * pop;
            ctx.strokeStyle = "#F8FFFC";
            ctx.lineWidth = 1.1 * u;
            ctx.beginPath();
            ctx.ellipse(
              px,
              py,
              radius * 3.1,
              radius * 1.2,
              angle * 0.4,
              Math.PI * 1.05,
              Math.PI * 1.8
            );
            ctx.stroke();
            ctx.restore();
          }
        } else {
          drawCreamDab(px, py, radius * 1.55, 0.8 * fade * pop, angle * 0.5);
        }
      }

      const front = pointAt(spread);
      const frontGlow = ctx.createRadialGradient(front.x, front.y, 2, front.x, front.y, 36 * u);
      frontGlow.addColorStop(0, "rgba(" + lightColors[step] + "," + (0.28 * fade).toFixed(3) + ")");
      frontGlow.addColorStop(1, "rgba(" + lightColors[step] + ",0)");
      ctx.fillStyle = frontGlow;
      ctx.beginPath();
      ctx.arc(front.x, front.y, 36 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawCareGlow() {
      if (!run || run.phase !== 2) return;
      const stage = stageRect();
      const cellW = stage.w / GRID_COLS;
      const cellH = stage.h / GRID_ROWS;
      const grids = [run.coldGrid, run.tonerGrid, run.creamGrid];
      const filmColors = ["205,239,248", "215,243,238", "255,232,210"];
      grids.forEach(function (grid, gridIndex) {
        const current = gridIndex === run.careStep;
        const strength = current ? 1 : 0.64;
        ctx.save();
        ctx.fillStyle =
          "rgba(" + filmColors[gridIndex] + "," + (0.122 * strength).toFixed(3) + ")";
        ctx.beginPath();
        for (let i = 0; i < grid.length; i += 1) {
          if (!grid[i]) continue;
          const col = i % GRID_COLS;
          const row = Math.floor(i / GRID_COLS);
          const cx = stage.x + (col + 0.5) * cellW + Math.sin(i * 2.4) * cellW * 0.12;
          const cy = stage.y + (row + 0.5) * cellH + Math.cos(i * 1.7) * cellH * 0.1;
          const rw = cellW * (0.67 + ((i * 7) % 4) * 0.035);
          const rh = cellH * (0.82 + ((i * 3) % 5) * 0.025);
          ctx.moveTo(cx + rw, cy);
          ctx.ellipse(cx, cy, rw, rh, ((i % 5) - 2) * 0.07, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();

        for (let i = 0; i < grid.length; i += 1) {
          if (!grid[i]) continue;
          if ((i * 5 + gridIndex * 3) % 4 !== 0) continue;
          const col = i % GRID_COLS;
          const row = Math.floor(i / GRID_COLS);
          const cx =
            stage.x +
            (col + 0.5) * cellW +
            Math.sin(i * 2.7) * cellW * 0.2;
          const cy =
            stage.y +
            (row + 0.5) * cellH +
            Math.cos(i * 1.9) * cellH * 0.18;
          const pulse = 0.72 + 0.28 * Math.sin(time * 1.15 + i * 0.73 + gridIndex);
          const weight = (current ? 1 : 0.62) * pulse;
          if (gridIndex === 0) {
            if (i % 5 === 0) {
              drawSparkShape(cx, cy, (2.5 + (i % 3) * 0.5) * view.u, "#E7F8FC", 0.36 * weight);
            } else {
              drawCareDew(
                cx,
                cy,
                (2.9 + (i % 3) * 0.55) * view.u,
                0,
                0.7 * weight,
                i * 0.7
              );
            }
          } else if (gridIndex === 1) {
            drawCareDew(
              cx,
              cy,
              (3.05 + (i % 3) * 0.6) * view.u,
              1,
              0.76 * weight,
              i * 0.9
            );
            if (i % 6 === 0) {
              drawCareDew(
                cx + cellW * 0.2,
                cy - cellH * 0.13,
                2.1 * view.u,
                1,
                0.56 * weight,
                -i * 0.3
              );
            }
            if (i % 12 === 0) {
              ctx.save();
              ctx.strokeStyle = "rgba(255,255,252," + (0.3 * weight).toFixed(3) + ")";
              ctx.lineWidth = 1.2 * view.u;
              ctx.beginPath();
              ctx.ellipse(
                cx,
                cy,
                cellW * 0.42,
                cellH * 0.2,
                -0.35,
                Math.PI * 1.06,
                Math.PI * 1.72
              );
              ctx.stroke();
              ctx.restore();
            }
          } else {
            drawCreamDab(
              cx,
              cy,
              (4.2 + (i % 3) * 0.6) * view.u,
              0.62 * weight,
              i * 0.5
            );
          }
        }
      });

      run.trail.forEach(drawCareTrail);
      if (run.careIntro) drawCareIntro(run.careIntro, stage);

      const coverage = (careCoverage(0) + careCoverage(1) + careCoverage(2)) / 3;
      if (coverage > 0) {
        const glow = ctx.createRadialGradient(
          stage.x + stage.w * 0.46,
          stage.y + stage.h * 0.43,
          10,
          stage.x + stage.w * 0.5,
          stage.y + stage.h * 0.48,
          stage.w * 0.74
        );
        glow.addColorStop(0, "rgba(255,250,241," + (coverage * 0.2).toFixed(3) + ")");
        glow.addColorStop(0.58, "rgba(255,243,230," + (coverage * 0.075).toFixed(3) + ")");
        glow.addColorStop(1, "rgba(255,243,230,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, stage.y, view.w, stage.h);
      }

      run.spots.forEach(function (spot) {
        if (spot.state !== "removed") return;
        if (careCoveredAt(spot.x, spot.y, run.creamGrid)) {
          drawCreamDab(spot.x, spot.y, 4.1 * view.u, 0.62, spot.variant * 0.01);
        } else if (careCoveredAt(spot.x, spot.y, run.tonerGrid)) {
          drawCareDew(spot.x, spot.y, 3.5 * view.u, 1, 0.76, spot.variant * 0.01);
        } else if (careCoveredAt(spot.x, spot.y, run.coldGrid)) {
          drawCareDew(spot.x, spot.y, 3.2 * view.u, 0, 0.66, spot.variant * 0.01);
        }
      });
    }

    function drawPeelFlash() {
      if (!run || !run.peelFlash) return;
      const flash = run.peelFlash;
      const u = view.u;
      const progress = clamp(1 - flash.life / flash.max, 0, 1);
      const ease = easeOutCubic(progress);
      const alpha = progress < 0.72 ? 1 : clamp((1 - progress) / 0.28, 0, 1);
      const lift = ease * 74 * u;
      const grow = 0.94 + ease * 0.22;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(flash.x, flash.y - lift);
      ctx.rotate(-ease * 0.22);
      ctx.scale(grow, grow * (0.72 + ease * 0.28));

      ctx.save();
      ctx.shadowColor = "rgba(45,29,20,0.28)";
      ctx.shadowBlur = 16 * u;
      ctx.shadowOffsetY = 10 * u;
      const rng = seededRandom(flash.seed);
      const blobs = 9;
      ctx.beginPath();
      for (let i = 0; i <= blobs; i += 1) {
        const a = (i / blobs) * Math.PI * 2;
        const wobble = 0.82 + rng() * 0.2;
        const px = Math.cos(a) * flash.r * wobble * 0.94;
        const py = Math.sin(a) * flash.r * wobble * 0.8;
        if (i === 0) ctx.moveTo(px, py);
        else {
          const prev = ((i - 0.5) / blobs) * Math.PI * 2;
          ctx.quadraticCurveTo(
            Math.cos(prev) * flash.r * 1.07,
            Math.sin(prev) * flash.r * 0.86,
            px,
            py
          );
        }
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(244,226,207,0.9)";
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(255,251,242,0.92)";
      ctx.lineWidth = 1.6 * u;
      ctx.stroke();

      const rng2 = seededRandom(flash.seed);
      ctx.fillStyle = "rgba(160,104,66,0.62)";
      for (let i = 0; i < Math.min(14, flash.count * 2 + 4); i += 1) {
        const px = (rng2() - 0.5) * flash.r * 1.25;
        const py = (rng2() - 0.5) * flash.r * 1.02;
        const pr = (2 + rng2() * 3) * u;
        ctx.beginPath();
        ctx.ellipse(px, py, pr, pr * 1.25, rng2() * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const label = "整片带走 " + flash.count + " 颗";
      const tw = measure(label, 11, 600, false) + 22;
      const labelY = flash.y - lift - flash.r * 0.82 - 20 * u;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = rgba(theme().dark, 0.9);
      ctx.fillRect(flash.x - tw / 2, labelY, tw, 26);
      text(label, flash.x, labelY + 13.5, 11, theme().onDark, 600, false, "center", "middle");
      ctx.restore();
    }

    function drawWipeTrails() {
      if (!run || !run.wipeTrails.length) return;
      const u = view.u;
      run.wipeTrails.forEach(function (trail) {
        const a = clamp(trail.life / trail.max, 0, 1);
        const radius = trail.size * (0.82 + (1 - a) * 0.3);
        const sheen = ctx.createRadialGradient(
          trail.x - radius * 0.2,
          trail.y - radius * 0.2,
          2,
          trail.x,
          trail.y,
          radius
        );
        sheen.addColorStop(0, "rgba(255,253,244," + (0.3 * a).toFixed(3) + ")");
        sheen.addColorStop(0.55, "rgba(222,242,236," + (0.15 * a).toFixed(3) + ")");
        sheen.addColorStop(1, "rgba(222,242,236,0)");
        ctx.fillStyle = sheen;
        ctx.beginPath();
        ctx.arc(trail.x, trail.y, radius, 0, Math.PI * 2);
        ctx.fill();
        const rng = seededRandom(trail.seed);
        for (let i = 0; i < 3; i += 1) {
          const bx = trail.x + (rng() - 0.5) * radius * 1.05;
          const by = trail.y + (rng() - 0.5) * radius * 0.8;
          const br = (1 + rng() * 1.8) * u;
          ctx.fillStyle = "rgba(255,255,250," + (0.55 * a).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "rgba(255,255,250," + (0.24 * a).toFixed(3) + ")";
        ctx.lineWidth = 1 * u;
        ctx.beginPath();
        ctx.arc(trail.x, trail.y, radius * 0.68, Math.PI * 1.08, Math.PI * 1.52);
        ctx.stroke();
      });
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
        } else if (particle.shape === "hair") {
          ctx.strokeStyle = particle.color;
          ctx.lineWidth = Math.max(1.2, particle.size * 0.17);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-particle.size * 0.5, particle.size * 0.5);
          ctx.bezierCurveTo(
            particle.size * 0.2,
            particle.size * 0.15,
            -particle.size * 0.25,
            -particle.size * 0.2,
            particle.size * 0.42,
            -particle.size * 0.62
          );
          ctx.moveTo(-particle.size * 0.22, particle.size * 0.45);
          ctx.bezierCurveTo(
            particle.size * 0.35,
            particle.size * 0.05,
            -particle.size * 0.05,
            -particle.size * 0.3,
            particle.size * 0.58,
            -particle.size * 0.36
          );
          ctx.stroke();
        } else if (particle.shape === "ring") {
          ctx.strokeStyle = particle.color;
          ctx.lineWidth = Math.max(1.4, particle.size * 0.24);
          ctx.beginPath();
          ctx.arc(0, 0, particle.size * (0.7 + (1 - life) * 1.6), 0, Math.PI * 2);
          ctx.stroke();
        } else if (particle.shape === "ice") {
          const s = particle.size;
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.1);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, s * 1.1);
          ctx.lineTo(-s * 0.72, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.72)";
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.1);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, 0);
          ctx.closePath();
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
      if (
        run.extrusions &&
        run.extrusions.some(function (extrusion) { return !extrusion.finalized; })
      ) {
        return;
      }
      const stage = stageRect();
      const u = view.u;
      const x = hand.x;
      const y = hand.y;
      const inStage = x > 4 && x < view.w - 4 && y > stage.y - 24 && y < stage.y + stage.h + 34;
      if (!inStage && !hand.down) return;
      const tool =
        run.phase === 0
          ? "towel"
          : run.phase === 2
            ? run.careStep === 0
              ? "cold"
              : run.careStep === 1
                ? "toner"
                : "cream"
            : run.tool;

      ctx.save();
      if (tool === "towel") {
        const pressing = hand.down ? 1 : 0;
        ctx.translate(x, y + 4 * u);
        ctx.rotate(-0.12 + Math.sin((run.elapsed || 0) * 2.4) * (hand.down ? 0.025 : 0));
        if (pressing) ctx.scale(0.96, 0.92);
        ctx.shadowColor = "rgba(62,37,24,0.28)";
        ctx.shadowBlur = 14 * u;
        ctx.shadowOffsetY = 6 * u;
        const cloth = ctx.createLinearGradient(-44 * u, -30 * u, 44 * u, 32 * u);
        cloth.addColorStop(0, "rgba(255,252,244,0.94)");
        cloth.addColorStop(0.55, "rgba(243,229,211,0.9)");
        cloth.addColorStop(1, "rgba(222,198,172,0.86)");
        rrPath(ctx, -46 * u, -27 * u, 92 * u, 54 * u, 4 * u);
        ctx.fillStyle = cloth;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(255,250,240,0.72)";
        ctx.lineWidth = 1.3 * u;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-44 * u, -9 * u);
        ctx.lineTo(44 * u, -9 * u);
        ctx.strokeStyle = "rgba(174,137,102,0.26)";
        ctx.stroke();
        rrPath(ctx, -42 * u, -16 * u, 84 * u, 38 * u, 2 * u);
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
          const heat = 0.3 + 0.25 * Math.sin(time * 5);
          ctx.strokeStyle = "rgba(255,236,206," + heat.toFixed(3) + ")";
          ctx.lineWidth = 1.5 * u;
          ctx.beginPath();
          ctx.ellipse(x, y + 2 * u, 54 * u, 36 * u, -0.12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,246,224," + (heat * 0.6).toFixed(3) + ")";
          ctx.beginPath();
          ctx.ellipse(x, y + 2 * u, 64 * u, 44 * u, -0.12, 0, Math.PI * 2);
          ctx.stroke();
          drawSteamCurl(x - 2 * u, y - 33 * u, u, 0.45);
          ctx.restore();
        }
        return;
      }

      if (tool === "extractor") {
        const ringR = lerp(17, 13.2, run.pressure || 0) * u;
        const squeeze = run.pressure || 0;
        ctx.save();
        if (squeeze > 0.55) {
          const jitter = (squeeze - 0.55) * 2.4 * u;
          ctx.translate(Math.sin(time * 46) * jitter, Math.cos(time * 39) * jitter * 0.8);
        }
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
        if (squeeze > 0.04) {
          ctx.strokeStyle = "rgba(255,248,234," + (0.32 + squeeze * 0.5).toFixed(3) + ")";
          ctx.lineWidth = 1.6 * u;
          for (let i = 0; i < 4; i += 1) {
            const a = i * (Math.PI / 2) + Math.PI / 4;
            const inner = ringR + 6 * u;
            const outer = ringR + (11 + squeeze * 4) * u;
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
            ctx.lineTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
            ctx.stroke();
          }
        }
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
        if (hand.down) {
          ctx.strokeStyle = "rgba(255,250,238,0.9)";
          ctx.lineWidth = 1.6 * u;
          ctx.beginPath();
          ctx.arc(x, y, 7 * u + Math.sin(time * 18) * 1.4 * u, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "tweezers") {
        const open = run.hand.targetId ? 1 : 0;
        const grip = run.hand.targetId
          ? run.spots.reduce(function (value, spot) {
              return spot.id === run.hand.targetId ? Math.max(value, spot.pull || 0) : value;
            }, 0)
          : 0;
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
          ctx.fillStyle = "rgba(255,248,230," + (0.5 + grip * 0.4).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(0, 1 * u, (3.4 - grip * 1.2) * u, 0, Math.PI * 2);
          ctx.fill();
          if (grip > 0.15) {
            ctx.strokeStyle = "rgba(255,246,226,0.7)";
            ctx.lineWidth = 1.4 * u;
            ctx.beginPath();
            ctx.arc(0, 1 * u, (9 + grip * 6) * u, -Math.PI * 0.9, -Math.PI * 0.1);
            ctx.stroke();
          }
        }
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "mask") {
        ctx.save();
        const rubbing = run.hand.rubbing && hand.down;
        if (rubbing) {
          ctx.translate(Math.sin(time * 22) * 2.4 * u, Math.cos(time * 19) * 1.8 * u);
        }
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

      if (tool === "suction") {
        const power = run.suction || 0;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.58);
        ctx.shadowColor = "rgba(36,28,24,0.3)";
        ctx.shadowBlur = 10 * u;
        ctx.shadowOffsetY = 5 * u;
        // glass tube body
        const tube = ctx.createLinearGradient(-8 * u, 0, 8 * u, 0);
        tube.addColorStop(0, "rgba(255,255,252,0.94)");
        tube.addColorStop(0.45, "rgba(232,242,240,0.82)");
        tube.addColorStop(1, "rgba(188,205,204,0.86)");
        ctx.fillStyle = tube;
        ctx.beginPath();
        ctx.moveTo(-3.4 * u, 0);
        ctx.lineTo(-8.5 * u, 14 * u);
        ctx.lineTo(-8.5 * u, 46 * u);
        ctx.lineTo(8.5 * u, 46 * u);
        ctx.lineTo(8.5 * u, 14 * u);
        ctx.lineTo(3.4 * u, 0);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(71,82,80,0.48)";
        ctx.lineWidth = 1.2 * u;
        ctx.stroke();
        // rubber bulb
        const bulb = ctx.createLinearGradient(-10 * u, 44 * u, 10 * u, 70 * u);
        bulb.addColorStop(0, "#4A4642");
        bulb.addColorStop(1, "#221F1D");
        ctx.fillStyle = bulb;
        rrPath(ctx, -10.5 * u, 46 * u, 21 * u, 24 * u, 9 * u);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,252,0.28)";
        ctx.beginPath();
        ctx.ellipse(-4 * u, 53 * u, 2.2 * u, 5 * u, 0.2, 0, Math.PI * 2);
        ctx.fill();
        // liquid droplet inside the tube
        ctx.fillStyle = "rgba(224,190,120," + (0.2 + power * 0.6).toFixed(3) + ")";
        ctx.fillRect(-4.6 * u, 30 * u - power * 10 * u, 9.2 * u, 14 * u + power * 10 * u);
        ctx.restore();
        // suction rings at the tip
        const pulse = 0.5 + 0.5 * Math.sin(time * 9);
        for (let i = 0; i < 3; i += 1) {
          const a = (1 - ((time * 1.4 + i / 3) % 1));
          const ring = (8 + (1 - a) * 26) * u;
          ctx.strokeStyle = "rgba(255,250,238," + (a * (0.3 + power * 0.5)).toFixed(3) + ")";
          ctx.lineWidth = 1.6 * u;
          ctx.beginPath();
          ctx.arc(x, y, ring, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (hand.down) {
          ctx.fillStyle = "rgba(255,248,230," + (0.4 + pulse * 0.4).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(x, y, 3.2 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      if (tool === "wipe") {
        ctx.save();
        ctx.translate(x, y);
        const drag = hand.down ? 1 : 0;
        ctx.rotate(-0.34 + drag * Math.sin(time * 6) * 0.05);
        if (drag) ctx.scale(1.04, 0.92);
        ctx.shadowColor = "rgba(36,30,24,0.28)";
        ctx.shadowBlur = 12 * u;
        ctx.shadowOffsetY = 5 * u;
        const cloth = ctx.createLinearGradient(-34 * u, -26 * u, 34 * u, 26 * u);
        cloth.addColorStop(0, "rgba(255,255,252,0.97)");
        cloth.addColorStop(0.6, "rgba(238,248,246,0.95)");
        cloth.addColorStop(1, "rgba(208,228,224,0.92)");
        rrPath(ctx, -34 * u, -24 * u, 68 * u, 48 * u, 3 * u);
        ctx.fillStyle = cloth;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(82,110,106,0.42)";
        ctx.lineWidth = 1.1 * u;
        ctx.stroke();
        // embossed dots on the wet wipe
        ctx.fillStyle = "rgba(120,158,152,0.3)";
        for (let row = 0; row < 3; row += 1) {
          for (let col = 0; col < 4; col += 1) {
            ctx.beginPath();
            ctx.arc((-22 + col * 14) * u, (-11 + row * 11) * u, 1.3 * u, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.strokeStyle = "rgba(255,255,252,0.85)";
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.moveTo(-30 * u, 0);
        ctx.lineTo(30 * u, -2 * u);
        ctx.stroke();
        // moisture glints
        for (let i = 0; i < 3; i += 1) {
          const a = time * 2.4 + i * 2.1;
          ctx.fillStyle = "rgba(226,246,246," + (0.35 + 0.25 * Math.sin(a)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc((22 - i * 22) * u, -26 * u - (i === 1 ? 4 : 0) * u, 2 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        return;
      }

      if (tool === "cold") {
        ctx.save();
        ctx.translate(x, y);
        const pressing = hand.down ? 1 : 0;
        ctx.rotate(-0.16 + Math.sin(time * 2.2) * 0.04);
        if (pressing) ctx.scale(0.96, 0.92);
        ctx.shadowColor = "rgba(30,44,52,0.26)";
        ctx.shadowBlur = 12 * u;
        ctx.shadowOffsetY = 5 * u;
        const pad = ctx.createLinearGradient(-38 * u, -32 * u, 38 * u, 32 * u);
        pad.addColorStop(0, "rgba(240,252,255,0.96)");
        pad.addColorStop(0.55, "rgba(208,238,247,0.93)");
        pad.addColorStop(1, "rgba(166,212,227,0.9)");
        rrPath(ctx, -38 * u, -32 * u, 76 * u, 64 * u, 4 * u);
        ctx.fillStyle = pad;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(70,120,136,0.5)";
        ctx.lineWidth = 1.2 * u;
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.beginPath();
        ctx.moveTo(-33 * u, -27 * u);
        ctx.lineTo(33 * u, -27 * u);
        ctx.stroke();
        drawIcon("cold", 0, 0, 26 * u, "rgba(44,104,124,0.72)", 1.7);
        for (let i = 0; i < 3; i += 1) {
          const a = time * 1.8 + i * 2.1;
          ctx.fillStyle = "rgba(255,255,255," + (0.4 + 0.3 * Math.sin(a)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc((20 - i * 20) * u, (-12 + (i % 2) * 20) * u, 2.1 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        if (pressing) {
          ctx.save();
          const mist = 0.3 + 0.2 * Math.sin(time * 4);
          ctx.strokeStyle = "rgba(226,246,252," + mist.toFixed(3) + ")";
          ctx.lineWidth = 1.6 * u;
          ctx.beginPath();
          ctx.ellipse(x, y, 48 * u, 40 * u, -0.16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(x, y, 58 * u, 48 * u, -0.16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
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
        if (hand.down) {
          const wet = 0.35 + 0.25 * Math.sin(time * 5);
          ctx.strokeStyle = "rgba(214,240,236," + wet.toFixed(3) + ")";
          ctx.lineWidth = 1.5 * u;
          ctx.beginPath();
          ctx.arc(x, y, 35 * u, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y, 42 * u, 0, Math.PI * 2);
          ctx.stroke();
        }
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
        if (hand.down) {
          ctx.strokeStyle = "rgba(255,244,226,0.55)";
          ctx.lineWidth = 1.4 * u;
          ctx.beginPath();
          ctx.arc(x, y, (24 + Math.sin(time * 5) * 2) * u, time * 1.4, time * 1.4 + Math.PI * 1.4);
          ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
        return;
      }
      ctx.restore();
    }

    function drawPlayHud(stage, dockTop) {
      const t = theme();
      const w = view.w;
      const top = view.safeTop;
      const barY = top + 8;
      const barH = 34;
      const btn = 34;

      ctx.fillStyle = rgba(t.paper, 0.95);
      ctx.fillRect(14, barY, btn, barH);
      ctx.strokeStyle = rgba(t.ink, 0.55);
      ctx.lineWidth = 1;
      ctx.strokeRect(14.5, barY + 0.5, btn - 1, barH - 1);
      drawIcon("back", 14 + btn / 2, barY + barH / 2, 18, t.ink, 1.8);
      addHit(10, barY - 4, btn + 8, barH + 8, "play-back", "暂停与返回", function () {
        openModal("pause");
      });

      const helpX = w - 14 - btn;
      ctx.fillStyle = rgba(t.paper, 0.95);
      ctx.fillRect(helpX, barY, btn, barH);
      ctx.strokeStyle = rgba(t.ink, 0.55);
      ctx.strokeRect(helpX + 0.5, barY + 0.5, btn - 1, barH - 1);
      drawIcon("help", helpX + btn / 2, barY + barH / 2, 18, t.ink, 1.7);
      addHit(helpX - 4, barY - 4, btn + 8, barH + 8, "play-help", "玩法说明", function () {
        sound("tap");
        openModal("help");
      });

      const stripX = 14 + btn + 8;
      const stripW = w - stripX * 2;
      ctx.fillStyle = rgba(t.paper, 0.95);
      ctx.fillRect(stripX, barY, stripW, barH);
      ctx.strokeStyle = rgba(t.ink, 0.24);
      ctx.strokeRect(stripX + 0.5, barY + 0.5, stripW - 1, barH - 1);
      const modeLabel = run.mode === "case" ? "预约 " + run.caseDef.no : run.mode === "daily" ? "每日微距" : "自由护理";
      text(modeLabel + " · " + phaseName(), stripX + 10, barY + 12, 9.2, t.accent, 600, false, "left", "middle");
      text(formatClock(run.elapsed), stripX + stripW - 10, barY + 12, 9.6, t.muted, 600, false, "right", "middle");
      text(fitText(run.caseDef.title, stripW - 20, 12.5, 600, true), stripX + 10, barY + 24.5, 12.5, t.ink, 600, true, "left", "middle");
      addHit(stripX, barY, stripW, barH, "play-hud-title", "当前进度", function () {});

      const stepY = barY + barH + 5;
      const stepH = 34;
      const stepGap = 4;
      const stepW = (w - 28 - stepGap * 2) / 3;
      const labels = ["热敷", "净肤", "修护"];
      let stepNote = "";
      if (run.phase === 0) stepNote = Math.round((warmedCount() / Math.max(1, run.spots.length)) * 100) + "%";
      else if (run.phase === 1) stepNote = run.clearCount + "/" + run.spots.length;
      else stepNote = Math.round(careCoverage(run.careStep) * 100) + "%";
      labels.forEach(function (label, index) {
        const x = 14 + index * (stepW + stepGap);
        const current = index === run.phase;
        const done = index < run.phase;
        const pulse = current && run.phasePulse > 0 ? 1 + run.phasePulse * 0.05 : 1;
        ctx.save();
        ctx.translate(x + stepW / 2, stepY + stepH / 2);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = current ? t.dark : rgba(t.paper, done ? 0.92 : 0.64);
        ctx.fillRect(-stepW / 2, -stepH / 2, stepW, stepH);
        ctx.strokeStyle = current ? t.dark : rgba(t.ink, done ? 0.42 : 0.18);
        ctx.lineWidth = 1;
        ctx.strokeRect(-stepW / 2 + 0.5, -stepH / 2 + 0.5, stepW - 1, stepH - 1);
        const fg = current ? t.onDark : done ? t.ink : t.muted;
        text((index + 1) + " " + label, -stepW / 2 + 10, 0.5, 11.5, fg, current || done ? 600 : 500, false, "left", "middle");
        if (done) {
          drawIcon("check", stepW / 2 - 15, 0, 13, t.accent, 2);
        } else if (current) {
          text(stepNote, stepW / 2 - 10, 0.5, 10.2, t.onDark, 600, false, "right", "middle");
        }
        ctx.restore();
      });
      addHit(14, stepY, w - 28, stepH, "play-hud-steps", "护理阶段", function () {});

      if (run.combo >= 2 && run.comboTimer > 0 && run.phase !== 0) {
        const comboText = "x" + run.combo + " 连击";
        const comboW = measure(comboText, 10.8, 600, false) + 24;
        const comboX = w - 14 - comboW;
        const comboY = dockTop - 32;
        ctx.fillStyle = rgba(t.dark, 0.88);
        ctx.fillRect(comboX, comboY, comboW, 24);
        text(comboText, comboX + 12, comboY + 12.5, 10.8, t.onDark, 600, false, "left", "middle");
        const remain = clamp(run.comboTimer / 7.5, 0, 1);
        ctx.fillStyle = "#E7B95E";
        ctx.fillRect(comboX, comboY + 21.5, comboW * remain, 2);
      }
    }

    function drawHintBubble(stage, dockTop) {
      if (!run || !run.hint.life || ui.modal) return;
      const alpha = Math.min(1, run.hint.life / 0.35) * Math.min(1, (run.hint.max - run.hint.life) / 0.18 + 0.2);
      if (alpha <= 0.01) return;
      const t = theme();
      const maxW = view.w - 44;
      const label = fitText(run.hint.text, maxW - 24, 11, 500, false);
      const width = measure(label, 11, 500, false) + 24;
      const x = (view.w - width) / 2;
      const y = stage.y + 8;
      const warn = run.hint.tone === "warn";
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = warn ? rgba(t.dark, 0.94) : rgba(t.paper, 0.95);
      ctx.fillRect(x, y, width, 28);
      ctx.strokeStyle = warn ? rgba(t.onDark, 0.35) : rgba(t.ink, 0.72);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, width - 1, 27);
      text(label, view.w / 2, y + 14.5, 11, warn ? t.onDark : t.ink, 500, false, "center", "middle");
      ctx.restore();
    }

    function cleanCoachTarget(tool) {
      const available = run.spots.filter(function (spot) {
        return spot.state === "active" && !(run.mask && spot.masked);
      });
      if (tool === "extractor") {
        const ready = available.find(function (spot) {
          return (
            spot.type === "blackhead" ||
            spot.type === "deep" ||
            spot.type === "glitter" ||
            ((spot.type === "whitehead" || spot.type === "pimple") && spot.opened)
          );
        });
        if (ready) {
          return {
            spot: ready,
            gesture: "press",
            icon: "extractor",
            label: "按住不放 · 等它整段长出来"
          };
        }
        const needle = available.find(function (spot) {
          return (spot.type === "whitehead" || spot.type === "pimple") && !spot.opened;
        });
        if (needle) {
          return {
            spot: needle,
            gesture: "tap",
            icon: "needle",
            label: "先换微针 · 轻点痘头开口"
          };
        }
        return null;
      }
      if (tool === "needle") {
        const target = available.find(function (spot) {
          return (spot.type === "whitehead" || spot.type === "pimple") && !spot.opened;
        });
        return target
          ? { spot: target, gesture: "tap", icon: "needle", label: "轻点一下 · 给痘头开小口" }
          : null;
      }
      if (tool === "tweezers") {
        const target = available.find(function (spot) {
          return spot.type === "milia" || spot.type === "hair";
        });
        return target
          ? { spot: target, gesture: "pull", icon: "tweezers", label: "按住以后 · 轻轻向上拔" }
          : null;
      }
      if (tool === "mask") {
        const target = available.find(function (spot) {
          return spot.type === "blackhead" || spot.type === "deep" || spot.type === "glitter";
        });
        return target
          ? { spot: target, gesture: "press", icon: "mask", label: "点一下贴膜 · 再按住来回揉开" }
          : null;
      }
      if (tool === "suction") {
        const target = available.find(function (spot) {
          return (
            spot.type === "blackhead" ||
            spot.type === "deep" ||
            spot.type === "glitter" ||
            spot.type === "sebum"
          );
        });
        return target
          ? { spot: target, gesture: "press", icon: "suction", label: "按住吸管 · 慢慢把角栓带出来" }
          : null;
      }
      if (tool === "wipe") {
        const target = available.find(function (spot) {
          return spot.type === "sebum";
        });
        return target
          ? { spot: target, gesture: "swipe", icon: "wipe", label: "轻轻擦过油脂粒" }
          : null;
      }
      return null;
    }

    function coachInfo() {
      if (!run || !run.coach || run.coach.done || ui.modal) return null;
      const coach = run.coach;
      if (coach.age >= coach.duration) return null;
      const base = {
        key: coach.key,
        age: coach.age,
        duration: coach.duration
      };
      if (run.phase === 0 && coach.key === "warm") {
        const target =
          run.spots.find(function (spot) { return spot.soft < 0.65; }) || run.spots[0];
        if (!target) return null;
        return Object.assign(base, {
          phase: "warm",
          targetId: target.id,
          x: target.x,
          y: target.y,
          gesture: "circle",
          icon: "towel",
          label: "按住热毛巾 · 在角栓周围画圈"
        });
      }
      if (run.phase === 1 && coach.key.indexOf("clean-") === 0) {
        const target = cleanCoachTarget(run.tool);
        if (!target) return null;
        return Object.assign(base, {
          phase: "clean",
          targetId: target.spot.id,
          x: target.spot.x,
          y: target.spot.y,
          gesture: target.gesture,
          icon: target.icon,
          label: target.label
        });
      }
      if (run.phase === 2 && coach.key.indexOf("care-") === 0) {
        const stage = stageRect();
        const labels = [
          "按住冷敷棉 · 从一边扫满整片皮肤",
          "换爽肤棉 · 来回擦到每一处都发亮",
          "按住修护乳 · 画圈推开直到吸收"
        ];
        const icons = ["cold", "toner", "cream"];
        return Object.assign(base, {
          phase: "care",
          targetId: null,
          x: stage.x + stage.w * 0.5,
          y: stage.y + stage.h * 0.52,
          gesture: "sweep",
          icon: icons[run.careStep] || "cream",
          label: labels[run.careStep] || labels[2]
        });
      }
      return null;
    }

    function drawCoachGhost(x, y, size, icon, alpha) {
      const u = view.u;
      const t = theme();
      const r = size * 0.5;
      ctx.save();
      ctx.globalAlpha *= alpha == null ? 1 : alpha;
      ctx.shadowColor = "rgba(18,12,9,0.3)";
      ctx.shadowBlur = 9 * u;
      ctx.shadowOffsetY = 3 * u;
      ctx.fillStyle = rgba(t.dark, 0.94);
      rrPath(ctx, x - r, y - r, size, size, 2 * u);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(255,250,241,0.8)";
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();
      drawIcon(icon, x, y, size * 0.58, t.onDark, 1.65);
      ctx.restore();
    }

    function strokeCoachPath(points, close, alpha) {
      const u = view.u;
      if (!points.length) return;
      ctx.save();
      ctx.globalAlpha *= alpha == null ? 1 : alpha;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.setLineDash([6.5 * u, 6.5 * u]);
      ctx.lineDashOffset = -time * 15 * u;
      ctx.beginPath();
      points.forEach(function (point, index) {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      if (close) ctx.closePath();
      ctx.strokeStyle = "rgba(30,21,16,0.38)";
      ctx.lineWidth = 5.2 * u;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,250,241,0.94)";
      ctx.lineWidth = 1.8 * u;
      ctx.stroke();
      ctx.restore();
    }

    function drawCoachOverlay() {
      const info = coachInfo();
      if (!info) return;
      const stage = stageRect();
      const u = view.u;
      const t = theme();
      const fadeIn = clamp(info.age / 0.24, 0, 1);
      const fadeOut = clamp((info.duration - info.age) / 0.58, 0, 1);
      const alpha = Math.min(1, fadeIn, fadeOut) * 0.96;
      if (alpha <= 0.01) return;
      const tx = info.x;
      const ty = info.y;

      ctx.save();
      ctx.globalAlpha = alpha;
      if (info.gesture === "circle" || info.gesture === "sweep") {
        const points = [];
        const count = 36;
        if (info.gesture === "circle") {
          for (let i = 0; i < count; i += 1) {
            const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
            points.push({
              x: tx + Math.cos(angle) * 43 * u,
              y: ty + Math.sin(angle) * 34 * u
            });
          }
        } else {
          for (let i = 0; i <= count; i += 1) {
            const s = i / count;
            points.push({
              x: stage.x + stage.w * (0.16 + s * 0.68),
              y: stage.y + stage.h * (0.52 + Math.sin(s * Math.PI * 3) * 0.075)
            });
          }
        }
        strokeCoachPath(points, info.gesture === "circle", 1);
        const loop = info.gesture === "circle" ? (time * 0.42) % 1 : (time * 0.31) % 1;
        const point = points[Math.min(points.length - 1, Math.floor(loop * points.length))];
        drawCoachGhost(point.x, point.y, 27 * u, info.icon, 1);
      } else if (info.gesture === "press") {
        const radius = 36 * u;
        const progress = (time * 0.56) % 1;
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(30,21,16,0.4)";
        ctx.lineWidth = 5 * u;
        ctx.beginPath();
        ctx.arc(tx, ty, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,250,241,0.94)";
        ctx.lineWidth = 1.8 * u;
        ctx.beginPath();
        ctx.arc(tx, ty, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#F0C36E";
        ctx.lineWidth = 3.2 * u;
        ctx.beginPath();
        ctx.arc(tx, ty, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
        ctx.stroke();
        ctx.restore();
        drawCoachGhost(tx + radius * 0.74, ty + radius * 0.6, 24 * u, info.icon, 1);
      } else if (info.gesture === "tap") {
        for (let ringIndex = 0; ringIndex < 2; ringIndex += 1) {
          const progress = (time * 0.9 + ringIndex * 0.5) % 1;
          ctx.save();
          ctx.globalAlpha = alpha * (1 - progress) * 0.88;
          ctx.strokeStyle = "#FFFAF1";
          ctx.lineWidth = 2.1 * u;
          ctx.beginPath();
          ctx.arc(tx, ty, (26 + progress * 20) * u, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        drawCoachGhost(tx, ty + 3 * u, 24 * u, info.icon, 1);
      } else if (info.gesture === "pull") {
        const topY = ty - 68 * u;
        strokeCoachPath(
          [
            { x: tx, y: ty + 8 * u },
            { x: tx, y: topY }
          ],
          false,
          1
        );
        ctx.save();
        ctx.strokeStyle = "rgba(255,250,241,0.96)";
        ctx.lineWidth = 2.2 * u;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(tx - 9 * u, topY + 10 * u);
        ctx.lineTo(tx, topY);
        ctx.lineTo(tx + 9 * u, topY + 10 * u);
        ctx.stroke();
        ctx.restore();
        const travel = (time * 0.52) % 1;
        drawCoachGhost(tx, ty + 8 * u - travel * 68 * u, 25 * u, info.icon, 1);
      } else {
        const points = [];
        for (let i = 0; i <= 12; i += 1) {
          const s = i / 12;
          points.push({
            x: tx - 50 * u + s * 100 * u,
            y: ty + Math.sin(s * Math.PI * 2) * 7 * u
          });
        }
        strokeCoachPath(points, false, 1);
        const travel = (time * 0.48) % 1;
        const point = points[Math.min(points.length - 1, Math.floor(travel * points.length))];
        drawCoachGhost(point.x, point.y, 25 * u, info.icon, 1);
      }
      ctx.restore();

      const labelW = Math.max(112, Math.min(view.w - 24, measure(info.label, 10.6, 600, false) + 50));
      const fitted = fitText(info.label, labelW - 48, 10.6, 600, false);
      const pillW = Math.min(view.w - 24, measure(fitted, 10.6, 600, false) + 50);
      let pillX = clamp(tx - pillW / 2, 12, view.w - pillW - 12);
      let pillY;
      if (info.gesture === "sweep") {
        pillY = stage.y + 44;
      } else if (info.gesture === "press" || info.gesture === "tap" || info.gesture === "pull") {
        pillY = ty + 54 * u;
        if (pillY > stage.y + stage.h - 38) pillY = ty - 118 * u;
      } else {
        pillY = ty - 72 * u;
        if (pillY < stage.y + 42) pillY = ty + 48 * u;
      }
      pillY = clamp(pillY, stage.y + 40, stage.y + stage.h - 38);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(22,16,12,0.18)";
      ctx.fillRect(pillX + 2, pillY + 3, pillW, 30);
      ctx.fillStyle = rgba(t.paper, 0.97);
      ctx.fillRect(pillX, pillY, pillW, 30);
      ctx.strokeStyle = rgba(t.ink, 0.78);
      ctx.lineWidth = 1;
      ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, 29);
      drawIcon(info.icon, pillX + 18, pillY + 15, 19 * u, t.ink, 1.6);
      text(fitted, pillX + 34, pillY + 15.5, 10.6, t.ink, 600, false, "left", "middle");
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
      const scene = C.SCENES[run.caseDef.scene] || C.SCENES.nose;
      const stage = stageRect();
      const dockH = DOCK_H + view.safeBottom;
      const dockTop = h - dockH;

      ctx.save();
      if (run.shake > 0.01) {
        const shake = run.shake * 2.8;
        ctx.translate(Math.sin(time * 74) * shake, Math.cos(time * 61) * shake * 0.65);
      }

      drawSceneImage(run.caseDef.scene, -6, -6, w + 12, h + 12, 0, scene.focus[0], scene.focus[1], 1.12);
      drawPoreTexture(run.caseDef.scene, 0.78, 0.94);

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
        if (
          (spot.state === "active" || spot.state === "extruding") &&
          !(run.mask && spot.masked)
        ) {
          drawActiveSpot(spot);
        }
      });
      drawExtrusions();
      drawMaskOverlay();
      drawPeelFlash();
      drawCareGlow();
      drawWipeTrails();
      drawParticles();
      drawCoachOverlay();
      drawToolCursor();
      drawFloaters();
      ctx.restore();

      const bottomFade = ctx.createLinearGradient(0, dockTop - 36, 0, dockTop);
      bottomFade.addColorStop(0, rgba(t.paper, 0));
      bottomFade.addColorStop(1, rgba(t.paper, 0.55));
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, dockTop - 36, w, 36);

      drawPlayHud(stage, dockTop);
      drawHintBubble(stage, dockTop);
      drawPlayDock(stage, dockTop, dockH);
    }

    function drawDockButton(x, y, width, height, label, enabled, id, onClick, darkText) {
      const t = theme();
      ctx.fillStyle = enabled ? t.dark : rgba(t.card, 0.7);
      ctx.fillRect(x, y, width, height);
      ctx.strokeStyle = enabled ? t.dark : rgba(t.ink, 0.3);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
      text(label, x + width / 2, y + height / 2 + 0.5, 13, enabled ? t.onDark : darkText || t.muted, 600, false, "center", "middle");
      addHit(x, y, width, height, id, label, onClick);
    }

    function drawPlayDock(stage, dockTop, dockH) {
      const t = theme();
      const w = view.w;
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, dockTop, w, dockH);
      ctx.fillStyle = rgba(t.ink, 0.6);
      ctx.fillRect(0, dockTop, w, 1);

      const pad = 14;
      const innerW = w - pad * 2;
      const top = dockTop;

      if (run.phase === 0) {
        const total = run.spots.length;
        const warmed = warmedCount();
        const ratio = total ? warmed / total : 0;
        const ready = ratio >= 0.62;
        text("热敷软化", pad, top + 30, 16.5, t.ink, 600, true);
        text("已软化 " + warmed + " / " + total, w - pad, top + 29, 11, ready ? t.accent : t.muted, 600, false, "right");
        ctx.fillStyle = rgba(t.ink, 0.12);
        ctx.fillRect(pad, top + 43, innerW, 5);
        ctx.fillStyle = ready ? t.accent : t.ink;
        ctx.fillRect(pad, top + 43, innerW * clamp(ratio, 0, 1), 5);
        ctx.fillStyle = t.paper;
        ctx.fillRect(pad + innerW * 0.62 - 2, top + 39, 4, 13);
        ctx.strokeStyle = t.ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(pad + innerW * 0.62 - 1.5, top + 39.5, 3, 12);
        text("用热毛巾在皮肤上来回拖动，至少软化六成", pad, top + 68, 10.5, t.muted);
        drawDockButton(pad, top + 86, innerW, 50, ready ? "进入净肤  →" : "继续热敷 · " + Math.round(ratio * 100) + "%", ready, "phase-warm-next", advanceWarm);
        return;
      }

      if (run.phase === 1 && run.cleanDone) {
        text("净肤完成", pad, top + 34, 18, t.ink, 600, true);
        text(run.clearCount + " / " + run.spots.length + " 已清理", w - pad, top + 33, 11, t.accent, 600, false, "right");
        ctx.fillStyle = rgba(t.ink, 0.16);
        ctx.fillRect(pad, top + 46, innerW, 1);
        text("所有角栓都清掉了。下一步：冷敷镇定 → 爽肤 → 修护。", pad, top + 70, 11, t.muted);
        drawDockButton(pad, top + 94, innerW, 50, "进入修护  →", true, "phase-to-care", advanceToCare);
        return;
      }

      if (run.phase === 1) {
        const total = run.spots.length;
        text("净肤清理", pad, top + 24, 15.5, t.ink, 600, true);
        text(run.clearCount + " / " + total, w - pad, top + 23, 11.5, t.accent, 600, false, "right");
        let guide = "按住黑头，圆环走满再松手";
        if (run.tool === "needle") guide = "轻点白头或红肿痘，开一个小口";
        else if (run.tool === "tweezers") guide = "按住米粒粒或杂毛，向上拔出";
        else if (run.tool === "mask") {
          guide =
            run.maskCooldown > 0 && !run.mask
              ? "导出膜冷却中 · 还需 " + Math.ceil(run.maskCooldown) + " 秒"
              : run.mask
                ? "在膜上来回揉开，等它带走角栓"
                : "点成片黑头贴膜，再在膜上来回揉开";
        } else if (run.tool === "suction") {
          guide = "按住黑头、深层、星屑或油脂粒，慢吸出来";
        } else if (run.tool === "wipe") {
          guide = "擦过油脂粒，湿巾也能带走表面油光";
        }
        text(fitText(guide, innerW, 10, 400, false), pad, top + 40, 10, t.muted);

        const tools = [
          { id: "extractor", sub: "按住加力" },
          { id: "needle", sub: "先开小口" },
          { id: "tweezers", sub: "向上拔" },
          {
            id: "mask",
            sub: run.mask ? "揉开薄膜" : run.maskCooldown > 0 ? Math.ceil(run.maskCooldown) + "s 冷却" : "成片导出"
          },
          { id: "suction", sub: "慢慢吸出" },
          { id: "wipe", sub: "擦掉油脂" }
        ];
        const gap = 5;
        const cols = 3;
        const tileW = (innerW - gap * (cols - 1)) / cols;
        const tileH = 56;
        const gridY = top + 48;
        tools.forEach(function (tool, index) {
          const config = C.TOOL_INFO[tool.id];
          const col = index % cols;
          const row = Math.floor(index / cols);
          const x = pad + col * (tileW + gap);
          const y = gridY + row * (tileH + gap);
          const active = run.tool === tool.id;
          const disabled = tool.id === "mask" && run.maskCooldown > 0 && !run.mask;
          ctx.save();
          if (disabled && !active) ctx.globalAlpha = 0.46;
          ctx.fillStyle = active ? t.dark : rgba(t.card, 0.72);
          ctx.fillRect(x, y, tileW, tileH);
          ctx.strokeStyle = active ? t.dark : rgba(t.ink, disabled ? 0.16 : 0.3);
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, tileW - 1, tileH - 1);
          if (active) {
            ctx.fillStyle = t.accent;
            ctx.fillRect(x, y + tileH - 3, tileW, 3);
          }
          drawIcon(config.icon, x + tileW - 21, y + tileH / 2 - 1, 22, active ? t.onDark : disabled ? t.faint : t.ink, 1.5);
          text(config.name, x + 10, y + 22, 12.2, active ? t.onDark : disabled ? t.faint : t.ink, active ? 600 : 500, false, "left", "middle");
          text(tool.sub, x + 10, y + 38.5, 8.6, active ? rgba(t.onDark, 0.62) : disabled ? t.faint : t.muted, 400, false, "left", "middle");
          ctx.restore();
          addHit(x, y, tileW, tileH, "tool-" + tool.id, config.name, function () {
            switchTool(tool.id);
          });
        });
        return;
      }

      if (run.phase === 2) {
        const names = ["冷敷", "爽肤", "修护"];
        const stepGap = 4;
        const stepW = (innerW - stepGap * 2) / 3;
        const stepY = top + 10;
        const stepH = 34;
        names.forEach(function (label, index) {
          const x = pad + index * (stepW + stepGap);
          const current = index === run.careStep;
          const done = index < run.careStep;
          ctx.fillStyle = current ? t.dark : done ? rgba(t.card, 0.85) : rgba(t.card, 0.35);
          ctx.fillRect(x, stepY, stepW, stepH);
          ctx.strokeStyle = current ? t.dark : rgba(t.ink, done ? 0.4 : 0.18);
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, stepY + 0.5, stepW - 1, stepH - 1);
          const fg = current ? t.onDark : done ? t.ink : t.muted;
          text((index + 1) + " " + label, x + 10, stepY + stepH / 2 + 0.5, 11.5, fg, current || done ? 600 : 500, false, "left", "middle");
          if (done) drawIcon("check", x + stepW - 16, stepY + stepH / 2, 13, t.accent, 2);
          else if (current) {
            text(Math.round(careCoverage(index) * 100) + "%", x + stepW - 9, stepY + stepH / 2 + 0.5, 10, t.onDark, 600, false, "right", "middle");
          }
        });
        addHit(pad, stepY, innerW, stepH, "care-hud-steps", "修护步骤", function () {});

        const coverage = careCoverage(run.careStep);
        const target = careTarget();
        const ready = coverage >= target;
        const titles = ["01 冷敷镇定", "02 爽肤安抚", "03 修护锁水"];
        const guides = [
          "用冷敷棉扫过整片皮肤，先把泛红压下去",
          "换成爽肤棉，来回擦匀",
          "把修护乳轻轻推开，封住水润"
        ];
        const readyLabels = ["下一步：爽肤  →", "下一步：修护  →", "完成护理  →"];
        const busyLabels = ["继续冷敷", "继续擦匀", "继续推开"];
        text(titles[run.careStep], pad, top + 68, 16, t.ink, 600, true);
        text(Math.round(coverage * 100) + "%", w - pad, top + 68, 14, t.accent, 600, true, "right");
        ctx.fillStyle = rgba(t.ink, 0.12);
        ctx.fillRect(pad, top + 78, innerW, 5);
        ctx.fillStyle = run.careStep === 0 ? "#5E9DB0" : run.careStep === 1 ? t.olive : t.accent;
        ctx.fillRect(pad, top + 78, innerW * clamp(coverage, 0, 1), 5);
        ctx.fillStyle = t.paper;
        ctx.fillRect(pad + innerW * target - 2, top + 74, 4, 13);
        ctx.strokeStyle = t.ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(pad + innerW * target - 1.5, top + 74.5, 3, 12);
        text(fitText(guides[run.careStep], innerW, 10, 400, false), pad, top + 102, 10, t.muted);
        const label = ready
          ? readyLabels[run.careStep]
          : busyLabels[run.careStep] + " · 还差 " + Math.max(1, Math.ceil((target - coverage) * 100)) + "%";
        drawDockButton(pad, top + 116, innerW, 50, label, ready, "care-next", advanceCare);
      }
    }

    function drawModalClose(x, y, onClick) {
      const t = theme();
      ctx.fillStyle = rgba(t.paper, 0.94);
      ctx.fillRect(x - 17, y - 17, 34, 34);
      ctx.strokeStyle = rgba(t.ink, 0.45);
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 16.5, y - 16.5, 33, 33);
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
      ctx.shadowColor = "rgba(18,13,10,0.34)";
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
      rrFill(x, y, w, h, radius == null ? 2 : radius, t.paper);
      ctx.restore();
      rrStroke(x, y, w, h, radius == null ? 2 : radius, rgba(t.ink, 0.78), 1);
    }

    function strokeTutorialStrand(points, width, color, alpha, offsetY) {
      if (!points || points.length < 2) return;
      ctx.save();
      ctx.globalAlpha *= alpha == null ? 1 : alpha;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (offsetY) ctx.translate(0, offsetY);
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let index = 1; index < points.length - 1; index += 1) {
        const midX = (points[index].x + points[index + 1].x) / 2;
        const midY = (points[index].y + points[index + 1].y) / 2;
        ctx.quadraticCurveTo(points[index].x, points[index].y, midX, midY);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
      ctx.restore();
    }

    function tutorialStrandPoints(cx, cy, grow, lift, u, span, swayAmp, phase) {
      const points = [];
      const count = 20;
      for (let index = 0; index <= count; index += 1) {
        const s = (index / count) * grow;
        points.push({
          x: cx + Math.sin(s * 3.8 + phase) * swayAmp * s - lift * (0.25 + s * 0.75),
          y: cy - s * span - lift
        });
      }
      return points;
    }

    function drawTutorialCleanDemo(x, y, width, height) {
      const t = theme();
      const u = view.u;
      const pairs = [
        { name: "黑头 / 深层", tool: "挤压按住", icon: "extractor", gesture: "press", tint: "#B37A45", accent: "#F6E3C4" },
        { name: "白头 / 红痘", tool: "微针→挤压", icon: "needle", gesture: "needle", tint: "#D88875", accent: "#FFE8D8" },
        { name: "米粒 / 杂毛", tool: "镊子上提", icon: "tweezers", gesture: "pull", tint: "#7B5A40", accent: "#F8ECDD" },
        { name: "油脂粒", tool: "湿巾/吸管", icon: "wipe", gesture: "swipe", tint: "#D5A23F", accent: "#FFF0C5" }
      ];
      const cycle = 3.2;
      const total = time + 0.9;
      const index = Math.floor(total / cycle) % pairs.length;
      const progress = (total % cycle) / cycle;
      const pair = pairs[index];
      const stripH = 36;
      const mainH = height - stripH;
      const cx = x + width * 0.5;
      const cy = y + mainH * 0.76;
      const rng = seededRandom(7301 + index * 37);

      ctx.fillStyle = "rgba(30,19,13,0.14)";
      ctx.fillRect(x, y, width, mainH);

      const swell = Math.sin(Math.PI * clamp(progress / 0.85, 0, 1));
      const mound = ctx.createRadialGradient(cx, cy, 2 * u, cx, cy, (42 + swell * 6) * u);
      mound.addColorStop(0, "rgba(205,124,94," + (0.34 + swell * 0.16).toFixed(3) + ")");
      mound.addColorStop(0.56, "rgba(186,111,80,0.16)");
      mound.addColorStop(1, "rgba(186,111,80,0)");
      ctx.fillStyle = mound;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3 * u, (46 + swell * 5) * u, (22 + swell * 3) * u, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(58,34,21,0.82)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 10.5 * u, 6.4 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,232,214,0.48)";
      ctx.lineWidth = 1.1 * u;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 1 * u, 12.5 * u, 7.6 * u, -0.1, Math.PI * 1.05, Math.PI * 1.92);
      ctx.stroke();

      const start = pair.gesture === "needle" ? 0.26 : 0.1;
      const grow = clamp((progress - start) / 0.56, 0, 1);
      const detach = clamp((progress - 0.72) / 0.16, 0, 1);
      const lift = detach * (pair.gesture === "pull" ? 20 : 13) * u;
      const span = 74 * u;

      if (grow > 0.05 && pair.gesture !== "swipe") {
        ctx.strokeStyle = "rgba(255,233,214," + (0.34 * Math.min(1, grow * 2)).toFixed(3) + ")";
        ctx.lineWidth = 1 * u;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - (16 + grow * 10) * u, cy + 5 * u);
        ctx.quadraticCurveTo(cx - 7 * u, cy + (3 + grow * 5) * u, cx - 4 * u, cy + 1 * u);
        ctx.moveTo(cx + (16 + grow * 10) * u, cy + 5 * u);
        ctx.quadraticCurveTo(cx + 7 * u, cy + (3 + grow * 5) * u, cx + 4 * u, cy + 1 * u);
        ctx.stroke();
      }

      if (grow > 0.02) {
        [0.7, 0.54].forEach(function (ratio, companionIndex) {
          const companionGrow = clamp(grow / ratio, 0, 1);
          if (companionGrow <= 0.02) return;
          const companion = tutorialStrandPoints(
            cx + (companionIndex === 0 ? 1 : -1) * 5 * u,
            cy,
            companionGrow,
            lift,
            u,
            span * ratio,
            6.5,
            1.4 + companionIndex * 1.3 + index
          );
          strokeTutorialStrand(companion, 7 * u, "rgba(52,31,19,0.24)", 0.8, 1.6 * u);
          strokeTutorialStrand(companion, 4.6 * u, pair.tint, 0.92, 0);
          strokeTutorialStrand(companion, 1.5 * u, pair.accent, 0.68, 0);
        });
        const primary = tutorialStrandPoints(cx, cy, grow, lift, u, span, 12, 0.4 + index);
        strokeTutorialStrand(primary, 10.2 * u, "rgba(48,28,17,0.26)", 0.85, 2 * u);
        strokeTutorialStrand(primary, 7.4 * u, pair.tint, 0.98, 0);
        strokeTutorialStrand(primary, 3.4 * u, pair.accent, 0.92, 0);
        strokeTutorialStrand(primary, 1.4 * u, "rgba(255,253,246,0.92)", 0.85, 0);
        for (let beadIndex = 2; beadIndex < primary.length - 1; beadIndex += 3) {
          const point = primary[beadIndex];
          const beadR = (2.4 + rng() * 1.9) * u;
          ctx.fillStyle = "rgba(255,247,231,0.82)";
          ctx.beginPath();
          ctx.ellipse(
            point.x + (rng() - 0.5) * 4 * u,
            point.y,
            beadR,
            beadR * 0.74,
            rng() * 1.2,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,252,0.9)";
          ctx.beginPath();
          ctx.arc(point.x - beadR * 0.3, point.y - beadR * 0.3, beadR * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (detach > 0.34) {
        const splash = clamp((detach - 0.34) / 0.66, 0, 1);
        for (let dotIndex = 0; dotIndex < 5; dotIndex += 1) {
          const angle = -Math.PI * (0.14 + dotIndex * 0.18);
          const distance = splash * (20 + dotIndex * 4) * u;
          ctx.fillStyle = "rgba(255,242,220," + (0.78 * (1 - splash * 0.45)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(
            cx + Math.cos(angle) * distance,
            cy - 40 * u + Math.sin(angle) * distance,
            (1.6 + (dotIndex % 2)) * u,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      if (pair.gesture === "press" || pair.gesture === "needle") {
        const ring = clamp(progress / 0.72, 0, 1);
        ctx.save();
        ctx.strokeStyle = "rgba(28,19,14,0.32)";
        ctx.lineWidth = 3.4 * u;
        ctx.beginPath();
        ctx.arc(cx, cy + 2 * u, 22 * u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,249,236,0.92)";
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        ctx.arc(cx, cy + 2 * u, 22 * u, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring);
        ctx.stroke();
        ctx.restore();
      }
      if (pair.gesture === "needle" && progress < 0.26) {
        const pulse = progress / 0.26;
        ctx.strokeStyle = "rgba(255,250,240," + (0.85 * (1 - pulse)).toFixed(3) + ")";
        ctx.lineWidth = 2 * u;
        ctx.beginPath();
        ctx.arc(cx, cy, (24 + pulse * 18) * u, 0, Math.PI * 2);
        ctx.stroke();
      }

      const swipe = Math.sin(progress * Math.PI * 2) * 24 * u;
      const toolX = pair.gesture === "swipe" ? cx + swipe : cx;
      const toolY = pair.gesture === "pull" ? cy - lift - 10 * u : cy + 4 * u;
      const toolIcon = pair.gesture === "needle" && progress >= 0.24 ? "extractor" : pair.icon;
      drawCoachGhost(toolX, toolY, 24 * u, toolIcon, 1);
      if (pair.gesture === "swipe") {
        ctx.strokeStyle = "rgba(255,248,232,0.56)";
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 26 * u, 8 * u, 0, Math.PI * 0.08, Math.PI * 0.92);
        ctx.stroke();
      }

      const caption =
        pair.gesture === "needle"
          ? "微针轻点开口，再按住挤压"
          : pair.gesture === "pull"
            ? "按住向上提，连根带出"
            : pair.gesture === "swipe"
              ? "轻轻擦过，或用吸管慢吸"
              : "按住不放，等它整段长出来";
      const capW = Math.min(width - 20, measure(caption, 10, 600, false) + 24);
      const capX = x + (width - capW) / 2;
      const capY = y + 8;
      ctx.fillStyle = "rgba(22,16,12,0.74)";
      ctx.fillRect(capX, capY, capW, 25);
      text(caption, x + width / 2, capY + 13, 10, "#FFFAF1", 600, false, "center", "middle");

      const gap = 4;
      const chipW = (width - 16 - gap * (pairs.length - 1)) / pairs.length;
      const chipY = y + mainH + 4;
      pairs.forEach(function (item, chipIndex) {
        const active = chipIndex === index;
        const chipX = x + 8 + chipIndex * (chipW + gap);
        ctx.fillStyle = active ? "rgba(24,20,17,0.94)" : "rgba(247,243,235,0.92)";
        ctx.fillRect(chipX, chipY, chipW, stripH - 8);
        ctx.strokeStyle = active ? "rgba(255,250,240,0.4)" : "rgba(28,25,22,0.32)";
        ctx.lineWidth = 1;
        ctx.strokeRect(chipX + 0.5, chipY + 0.5, chipW - 1, stripH - 9);
        text(item.name, chipX + chipW / 2, chipY + 10, 8.4, active ? t.onDark : t.ink, 600, false, "center", "middle");
        text(
          fitText(item.tool, chipW - 6, 7.6, 400, false),
          chipX + chipW / 2,
          chipY + 22,
          7.6,
          active ? rgba(t.onDark, 0.72) : t.muted,
          400,
          false,
          "center",
          "middle"
        );
      });
    }

    function drawTutorialCareDemo(x, y, width, height) {
      const t = theme();
      const u = view.u;
      const stages = [
        { label: "01 冷敷", action: "扫满", tool: "cold", color: "#CDEAF3", edge: "#8FC7D8" },
        { label: "02 爽肤", action: "擦匀", tool: "toner", color: "#D4EFE8", edge: "#8FC9BB" },
        { label: "03 修护", action: "推开", tool: "cream", color: "#F4DEC8", edge: "#D3A882" }
      ];
      const gap = 6;
      const tileW = (width - 20 - gap * 2) / 3;
      const tileH = height - 20;
      const bandH = 36;
      const sceneH = tileH - bandH;
      stages.forEach(function (stage, index) {
        const tx = x + 10 + index * (tileW + gap);
        const ty = y + 10;
        const progress = (time * 0.4 + index * 0.33) % 1;
        const active = progress < 0.42;
        ctx.fillStyle = "rgba(247,243,235,0.94)";
        ctx.fillRect(tx, ty, tileW, tileH);
        ctx.strokeStyle = active ? t.ink : "rgba(28,25,22,0.35)";
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeRect(tx + 0.5, ty + 0.5, tileW - 1, tileH - 1);

        ctx.save();
        ctx.beginPath();
        ctx.rect(tx + 1, ty + 1, tileW - 2, sceneH);
        ctx.clip();
        drawSceneImage("nose", tx, ty, tileW, sceneH, 0, 0.5, 0.52, 1.55);
        ctx.fillStyle = "rgba(30,19,13,0.1)";
        ctx.fillRect(tx, ty, tileW, sceneH);

        const film = easeOutCubic(clamp(progress / 0.82, 0, 1));
        ctx.fillStyle = rgba(stage.color, 0.18 * film);
        ctx.fillRect(tx, ty, tileW, sceneH);

        const bandX = tx - tileW * 0.42 + tileW * 1.46 * film;
        ctx.save();
        ctx.translate(bandX, ty + sceneH * 0.5);
        ctx.rotate(0.32);
        const band = ctx.createLinearGradient(-tileW * 0.55, 0, tileW * 0.55, 0);
        band.addColorStop(0, rgba(stage.color, 0));
        band.addColorStop(0.45, rgba(stage.color, 0.62));
        band.addColorStop(0.62, "rgba(255,255,250,0.46)");
        band.addColorStop(1, rgba(stage.color, 0));
        ctx.fillStyle = band;
        ctx.fillRect(-tileW * 0.55, -sceneH, tileW * 1.1, sceneH * 2);
        ctx.restore();

        const rng = seededRandom(9100 + index * 53);
        const markCount = clamp(Math.floor(progress * 7), 0, 6);
        for (let markIndex = 0; markIndex < markCount; markIndex += 1) {
          const mx = tx + 12 + rng() * (tileW - 24);
          const my = ty + 14 + rng() * (sceneH - 28);
          const markAngle = rng() * 1.6;
          if (index === 0) {
            drawCareDew(mx, my, 2.4 * u, 0, 0.84, markAngle);
          } else if (index === 1) {
            drawCareDew(mx, my, 2.7 * u, 1, 0.84, markAngle);
          } else {
            drawCreamDab(mx, my, 3.2 * u, 0.76, markAngle * 0.5);
          }
        }

        const padX = tx + tileW * (0.5 + Math.sin(film * Math.PI * 2.6 + index * 1.2) * 0.24);
        const padY = ty + 15 + easeInOutQuad(progress) * (sceneH - 42);
        ctx.save();
        ctx.translate(padX, padY);
        ctx.rotate(Math.sin(film * Math.PI * 4 + index) * 0.16);
        ctx.fillStyle = "rgba(42,26,18,0.18)";
        ctx.beginPath();
        ctx.ellipse(1.5 * u, 4 * u, 15 * u, 11 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        rrFill(-14 * u, -11 * u, 28 * u, 22 * u, 4 * u, "rgba(255,252,245,0.94)");
        rrStroke(-14 * u, -11 * u, 28 * u, 22 * u, 4 * u, rgba(t.ink, 0.45), 1);
        drawIcon(stage.tool, 0, 0, 16 * u, t.ink, 1.5);
        ctx.restore();

        const finish = clamp((progress - 0.74) / 0.26, 0, 1);
        if (finish > 0.01) {
          const glow = ctx.createRadialGradient(
            tx + tileW * 0.5,
            ty + sceneH * 0.5,
            2,
            tx + tileW * 0.5,
            ty + sceneH * 0.5,
            tileW * 0.72
          );
          glow.addColorStop(0, "rgba(255,250,238," + (0.42 * finish).toFixed(3) + ")");
          glow.addColorStop(1, "rgba(255,250,238,0)");
          ctx.fillStyle = glow;
          ctx.fillRect(tx, ty, tileW, sceneH);
          drawSparkShape(
            tx + tileW * 0.78,
            ty + sceneH * 0.24,
            (4.2 + Math.sin(time * 4 + index) * 1.2) * u,
            "#FFF8E8",
            0.78 * finish
          );
        }
        ctx.restore();

        ctx.fillStyle = rgba(stage.color, 0.92);
        ctx.fillRect(tx + 1, ty + sceneH, tileW - 2, bandH - 1);
        ctx.fillStyle = rgba(stage.edge, 0.7);
        ctx.fillRect(tx + 1, ty + sceneH, tileW - 2, 2);
        text(stage.label, tx + tileW / 2, ty + sceneH + 12, 9.6, t.ink, 600, false, "center", "middle");
        text(stage.action, tx + tileW / 2, ty + sceneH + 26, 8.6, rgba(t.ink, 0.66), 500, false, "center", "middle");
      });
    }

    function drawTutorialDemo(x, y, width, height, step) {
      const u = view.u;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      drawSceneImage("nose", x, y, width, height, 0, 0.5, 0.48, 1.35);
      ctx.fillStyle = "rgba(30,19,13,0.16)";
      ctx.fillRect(x, y, width, height);

      if (step === 0) {
        const cx = x + width * 0.5;
        const cy = y + height * 0.52;
        const orbit = time * 1.35;
        const mx = cx + Math.cos(orbit) * width * 0.2;
        const my = cy + Math.sin(orbit) * height * 0.12;
        ctx.strokeStyle = "rgba(255,250,240,0.72)";
        ctx.lineWidth = 1.3 * u;
        ctx.setLineDash([4 * u, 6 * u]);
        ctx.lineDashOffset = -time * 11 * u;
        ctx.beginPath();
        ctx.ellipse(cx, cy, width * 0.2, height * 0.12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        [
          { dx: -0.16, dy: -0.08 },
          { dx: 0.15, dy: 0.09 },
          { dx: -0.02, dy: 0.02 },
          { dx: 0.24, dy: -0.15 },
          { dx: -0.26, dy: 0.13 },
          { dx: 0.05, dy: -0.19 }
        ].forEach(function (point) {
          const px = cx + point.dx * width;
          const py = cy + point.dy * height;
          const soft = clamp(1 - Math.hypot(px - mx, py - my) / (width * 0.17), 0, 1);
          ctx.fillStyle = soft > 0.3 ? "rgba(255,238,204,0.96)" : "rgba(111,72,47,0.84)";
          ctx.beginPath();
          ctx.arc(px, py, (3.4 + soft * 2.4) * u, 0, Math.PI * 2);
          ctx.fill();
          if (soft > 0.3) {
            ctx.strokeStyle = "rgba(255,246,222," + (soft * 0.82).toFixed(3) + ")";
            ctx.lineWidth = 1.4 * u;
            ctx.beginPath();
            ctx.arc(px, py, (9 + soft * 7) * u, 0, Math.PI * 2);
            ctx.stroke();
            drawSteamCurl(px + 5 * u, py - (13 + soft * 6) * u, u, soft * 0.62);
          }
        });
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(-0.16 + Math.cos(orbit) * 0.12);
        ctx.shadowColor = "rgba(30,18,12,0.36)";
        ctx.shadowBlur = 12 * u;
        ctx.shadowOffsetY = 5 * u;
        const cloth = ctx.createLinearGradient(-42 * u, -26 * u, 42 * u, 26 * u);
        cloth.addColorStop(0, "rgba(255,253,246,0.97)");
        cloth.addColorStop(1, "rgba(226,205,180,0.94)");
        ctx.fillStyle = cloth;
        rrPath(ctx, -42 * u, -25 * u, 84 * u, 50 * u, 4 * u);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(164,128,96,0.42)";
        ctx.lineWidth = 1 * u;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-40 * u, -7 * u);
        ctx.lineTo(40 * u, -7 * u);
        ctx.moveTo(-40 * u, 8 * u);
        ctx.lineTo(40 * u, 8 * u);
        ctx.stroke();
        drawSteamCurl(mx + 5 * u, my - 34 * u, u, 0.62);
        ctx.restore();
        const caption = "按住画圈 · 至少软化六成";
        const capW = measure(caption, 10, 600, false) + 24;
        ctx.fillStyle = "rgba(22,16,12,0.72)";
        ctx.fillRect(x + (width - capW) / 2, y + height - 33, capW, 25);
        text(caption, x + width / 2, y + height - 20.5, 10, "#FFFAF1", 600, false, "center", "middle");
      } else if (step === 1) {
        drawTutorialCleanDemo(x, y, width, height);
      } else {
        drawTutorialCareDemo(x, y, width, height);
      }
      ctx.restore();
    }

    function drawTutorialModal() {
      const t = theme();
      const w = view.w;
      const step = clamp(ui.tutorialStep || 0, 0, 2);
      const sheetH = Math.min(view.h - view.safeTop - 20, view.compact ? 500 : 560);
      const y = view.h - sheetH;
      const pad = 20;
      const innerW = w - pad * 2;

      drawModalScrim();
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, y, w, sheetH);
      ctx.fillStyle = rgba(t.ink, 0.75);
      ctx.fillRect(0, y, w, 1);

      text("怎么玩", pad, y + 38, 25, t.ink, 600, true);
      text((step + 1) + " / 3", w - pad, y + 38, 11.5, t.muted, 600, false, "right");
      const skipW = measure("跳过", 11.5, 500, false);
      text("跳过", w - pad - 34 - skipW, y + 38, 11.5, t.muted, 500, false, "right");
      addHit(w - pad - 40 - skipW, y + 18, skipW + 16, 36, "tutorial-skip", "跳过引导", closeTutorial);

      const demoH = view.compact ? 154 : 176;
      const demoY = y + 56;
      ctx.strokeStyle = rgba(t.ink, 0.55);
      ctx.lineWidth = 1;
      ctx.strokeRect(pad + 0.5, demoY + 0.5, innerW - 1, demoH - 1);
      drawTutorialDemo(pad, demoY, innerW, demoH, step);

      const bodyY = demoY + demoH + 30;
      if (step === 0) {
        text("先热敷，再动手", pad, bodyY, 21, t.ink, 600, true);
        paragraph(
          "按住热毛巾，在角栓周围画圈拖动，直到皮肤泛红、角栓变软。至少软化六成，才能进入净肤。",
          pad,
          bodyY + 18,
          innerW,
          11.5,
          18.5,
          t.muted,
          400,
          false,
          3
        );
      } else if (step === 1) {
        text("按住不放，让它整段出来", pad, bodyY, 21, t.ink, 600, true);
        const rows = [
          ["黑头 / 深层 / 星屑", "挤压器按住不放；成片可贴导出膜；或吸管慢吸"],
          ["白头 / 红肿痘", "微针轻点开口，再换挤压器按住不放"],
          ["米粒粒 / 杂毛", "镊子按住后向上提，会连根拔出整条"],
          ["油脂粒", "湿巾轻轻擦过，或换吸管按住慢吸"]
        ];
        rows.forEach(function (row, index) {
          const ry = bodyY + 26 + index * (view.compact ? 27 : 30);
          ctx.fillStyle = index === 0 ? "#8A5A36" : index === 1 ? "#C74B3E" : index === 2 ? "#4A3A2F" : "#D2A03C";
          ctx.fillRect(pad, ry - 8, 8, 8);
          text(row[0], pad + 16, ry, 11.2, t.ink, 600);
          text(fitText(row[1], innerW - 16, 10, 400, false), pad + 16, ry + 15, 10, t.muted);
        });
      } else {
        text("三步修护，把皮肤养回来", pad, bodyY, 21, t.ink, 600, true);
        const rows = [
          ["01 冷敷棉", "扫满整片皮肤，留下水珠和冷感"],
          ["02 爽肤棉", "换一块新的，来回擦到水膜发亮"],
          ["03 修护乳", "画圈推开，留下乳霜保护膜"]
        ];
        rows.forEach(function (row, index) {
          const ry = bodyY + 30 + index * 34;
          text(row[0], pad, ry, 13, t.ink, 600, true);
          text(fitText(row[1], innerW - 86, 10.5, 400, false), pad + 86, ry, 10.5, t.muted);
          if (index < rows.length - 1) {
            ctx.fillStyle = rgba(t.ink, 0.14);
            ctx.fillRect(pad, ry + 12, innerW, 1);
          }
        });
      }

      const barY = y + sheetH - (view.safeBottom + 68);
      const tips = [
        "跟着画布上的虚线圈画几圈，角栓软化更快。",
        "颗粒和长条会随着按压一点点冒出来，不用点一下就走。",
        "每一步切换都会先铺一遍材料，再跟着手势线扫满。"
      ];
      const tipLabel = "小贴士";
      const tipY = barY - 26;
      text(tipLabel, pad, tipY, 10, t.accent, 600);
      const tipX = pad + measure(tipLabel, 10, 600, false) + 9;
      text(fitText(tips[step], w - pad - tipX, 10, 400, false), tipX, tipY, 10, t.muted);
      const barsW = 36;
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = i === step ? t.ink : i < step ? rgba(t.ink, 0.55) : rgba(t.ink, 0.16);
        ctx.fillRect(pad + i * (barsW + 4), barY, barsW, 3);
      }
      const btnY = barY + 14;
      const btnH = 46;
      if (step === 0) {
        drawDockButton(pad, btnY, innerW, btnH, "下一步", true, "tutorial-next", function () {
          ui.tutorialStep = 1;
          sound("tap");
          stateDirty = true;
        });
      } else {
        const backW = 86;
        ctx.fillStyle = rgba(t.paper, 0.95);
        ctx.fillRect(pad, btnY, backW, btnH);
        ctx.strokeStyle = rgba(t.ink, 0.5);
        ctx.lineWidth = 1;
        ctx.strokeRect(pad + 0.5, btnY + 0.5, backW - 1, btnH - 1);
        text("上一步", pad + backW / 2, btnY + btnH / 2 + 0.5, 12.5, t.ink, 500, false, "center", "middle");
        addHit(pad, btnY, backW, btnH, "tutorial-prev", "上一步", function () {
          ui.tutorialStep = Math.max(0, step - 1);
          sound("back");
          stateDirty = true;
        });
        const nextX = pad + backW + 8;
        if (step === 1) {
          drawDockButton(nextX, btnY, w - pad - nextX, btnH, "下一步", true, "tutorial-next", function () {
            ui.tutorialStep = 2;
            sound("tap");
            stateDirty = true;
          });
        } else {
          drawDockButton(nextX, btnY, w - pad - nextX, btnH, "开始护理", true, "tutorial-close", closeTutorial);
        }
      }
    }

    function closeTutorial() {
      closeModal();
      if (run && run.phase === 0) {
        resetCoach("warm", 6.2);
        showRunHint("软化越多，后面越好按；至少六成才能进入净肤", 3.2);
      } else if (run) {
        showRunHint("跟着画布上的手势线操作，完成后会自动收起", 3.2);
      }
    }

    function drawPauseModal() {
      const t = theme();
      const w = view.w;
      const cardW = Math.min(376, w - 32);
      const cardH = 386;
      const x = (w - cardW) / 2;
      const y = Math.max(40, (view.h - cardH) / 2);
      drawModalScrim();
      drawModalCard(x, y, cardW, cardH);
      drawModalClose(x + cardW - 30, y + 32, closeModal);
      text("暂停", x + 24, y + 50, 25, t.ink, 600, true);
      text("退出后本局进度不保存。", x + 24, y + 72, 11, t.muted);
      const stats = run ? [
        { label: "已用时间", value: formatClock(run.elapsed) },
        { label: "已清理", value: run.clearCount + " / " + run.spots.length },
        { label: "最高连击", value: "x" + run.maxCombo }
      ] : [];
      const colW = (cardW - 48) / 3;
      stats.forEach(function (stat, index) {
        const cx = x + 24 + colW * (index + 0.5);
        text(stat.value, cx, y + 120, 18, t.ink, 600, true, "center", "middle");
        text(stat.label, cx, y + 140, 9.5, t.muted, 400, false, "center", "middle");
        if (index < stats.length - 1) {
          ctx.fillStyle = rgba(t.ink, 0.14);
          ctx.fillRect(x + 24 + colW * (index + 1), y + 102, 1, 44);
        }
      });
      ctx.fillStyle = rgba(t.ink, 0.16);
      ctx.fillRect(x + 24, y + 166, cardW - 48, 1);
      drawDockButton(x + 24, y + 182, cardW - 48, 48, "继续护理", true, "pause-continue", closeModal);
      ctx.fillStyle = rgba(t.card, 0.8);
      ctx.fillRect(x + 24, y + 240, cardW - 48, 42);
      ctx.strokeStyle = rgba(t.ink, 0.35);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 24.5, y + 240.5, cardW - 49, 41);
      text("重新开始这一局", x + cardW / 2, y + 261.5, 12, t.ink, 500, false, "center", "middle");
      addHit(x + 24, y + 240, cardW - 48, 42, "pause-restart", "重新开始这一局", function () {
        const result = run;
        if (!result) return;
        if (result.mode === "case") startCase(result.caseDef.id);
        else if (result.mode === "daily") startDaily();
        else startZen(result.caseDef.scene);
      });
      ctx.fillStyle = rgba(t.ink, 0.03);
      ctx.fillRect(x + 24, y + 292, cardW - 48, 42);
      ctx.strokeStyle = rgba(t.ink, 0.18);
      ctx.strokeRect(x + 24.5, y + 292.5, cardW - 49, 41);
      text("退出，返回首页", x + cardW / 2, y + 313.5, 12, t.muted, 500, false, "center", "middle");
      addHit(x + 24, y + 292, cardW - 48, 42, "pause-exit", "退出，返回首页", function () {
        if (!ui.modal) return;
        ui.modal.exitTo = ui.pauseReturnTo || "home";
        closeModal();
      });
      text("已完成的预约和图鉴不受影响", x + cardW / 2, y + 360, 10, t.faint, 400, false, "center");
    }

    function drawHelpModal() {
      const t = theme();
      const w = view.w;
      const cardW = w - 24;
      const cardH = Math.min(624, view.h - 32);
      const x = 12;
      const y = (view.h - cardH) / 2;
      const tab = ui.helpTab === "spots" ? "spots" : "tools";
      const pad = 20;
      const innerW = cardW - pad * 2;

      drawModalScrim(closeModal);
      drawModalCard(x, y, cardW, cardH);
      drawModalClose(x + cardW - 30, y + 32, closeModal);
      text("玩法说明", x + pad, y + 46, 24, t.ink, 600, true);

      const tabY = y + 64;
      const tabs = [
        { id: "tools", label: "工具与修护" },
        { id: "spots", label: "角栓类型" }
      ];
      let tabX = x + pad;
      tabs.forEach(function (entry) {
        const active = tab === entry.id;
        const tw = measure(entry.label, 12.5, active ? 600 : 500, true);
        text(entry.label, tabX, tabY + 16, 12.5, active ? t.ink : t.muted, active ? 600 : 500, true, "left", "middle");
        if (active) {
          ctx.fillStyle = t.ink;
          ctx.fillRect(tabX, tabY + 28, tw, 2);
        }
        addHit(tabX - 8, tabY, tw + 16, 32, "help-tab-" + entry.id, entry.label, function () {
          ui.helpTab = entry.id;
          sound("tap");
          stateDirty = true;
        });
        tabX += tw + 28;
      });
      ctx.fillStyle = rgba(t.ink, 0.16);
      ctx.fillRect(x, tabY + 31, cardW, 1);

      const listY = tabY + 42;
      const listH = cardH - (listY - y) - 112;
      if (tab === "spots") {
        const rows = [
          { name: "黑头", color: "#8A5A36", desc: "挤压器按住，或用吸管、导出膜" },
          { name: "白头", color: "#E7D2B6", desc: "微针开口 → 挤压器按住" },
          { name: "红肿痘", color: "#C74B3E", desc: "微针开口 → 挤压器，会留红印" },
          { name: "米粒粒", color: "#F3E4D0", desc: "镊子按住，向上拔出" },
          { name: "杂毛", color: "#3E322A", desc: "镊子按住，向上拔出" },
          { name: "油脂粒", color: "#D9B45A", desc: "湿巾擦掉，或吸管慢吸" },
          { name: "深层角栓", color: "#94603A", desc: "挤压器需两轮；也能吸管或贴膜" },
          { name: "星屑角栓", color: "#E3B054", desc: "挤压器、吸管或导出膜均可" }
        ];
        const rowH = Math.min(52, listH / rows.length);
        rows.forEach(function (row, index) {
          const ry = listY + index * rowH;
          ctx.fillStyle = rgba(t.ink, 0.1);
          ctx.fillRect(x + pad, ry, innerW, 1);
          ctx.fillStyle = row.color;
          ctx.fillRect(x + pad, ry + rowH / 2 - 7, 14, 14);
          ctx.strokeStyle = rgba(t.ink, 0.45);
          ctx.lineWidth = 1;
          ctx.strokeRect(x + pad + 0.5, ry + rowH / 2 - 6.5, 13, 13);
          text(row.name, x + pad + 26, ry + rowH / 2, 13, t.ink, 600, true, "left", "middle");
          text(fitText(row.desc, innerW - 108, 10, 400, false), x + cardW - pad, ry + rowH / 2, 10, t.muted, 400, false, "right", "middle");
        });
      } else {
        const rows = [
          { icon: "extractor", name: "挤压器", desc: "黑头、深层、星屑；白头红痘先开口" },
          { icon: "needle", name: "微针", desc: "白头、红肿痘：点一下开个小口" },
          { icon: "tweezers", name: "镊子", desc: "米粒粒、杂毛：按住后向上拔" },
          { icon: "mask", name: "导出膜", desc: "成片黑头、深层：揉开后整片揭下" },
          { icon: "suction", name: "吸管", desc: "黑头、深层、星屑、油脂粒：按住慢吸" },
          { icon: "wipe", name: "湿巾", desc: "擦掉油脂粒，也能减轻泛红" },
          { icon: "cold", name: "冷敷棉", desc: "第 1 步：扫满皮肤，压住泛红" },
          { icon: "toner", name: "爽肤棉", desc: "第 2 步：扫满皮肤，擦匀" },
          { icon: "cream", name: "修护乳", desc: "第 3 步：扫满皮肤，封住水润" }
        ];
        const rowH = Math.min(48, listH / rows.length);
        rows.forEach(function (row, index) {
          const ry = listY + index * rowH;
          ctx.fillStyle = rgba(t.ink, 0.1);
          ctx.fillRect(x + pad, ry, innerW, 1);
          drawIcon(row.icon, x + pad + 11, ry + rowH / 2, 20, t.ink, 1.5);
          text(row.name, x + pad + 32, ry + rowH / 2, 12.5, t.ink, 600, true, "left", "middle");
          text(fitText(row.desc, innerW - 104, 9.6, 400, false), x + cardW - pad, ry + rowH / 2, 9.6, t.muted, 400, false, "right", "middle");
        });
      }

      text("虚构解压玩法，请勿在真实皮肤上模仿。", x + cardW / 2, y + cardH - 82, 10, t.muted, 400, false, "center", "middle");
      drawDockButton(x + pad, y + cardH - 66, innerW, 46, "知道了", true, "help-close", closeModal);
    }

    function drawZenModal(modal) {
      const t = theme();
      const w = view.w;
      const cardH = Math.min(466, view.h - 38);
      const y = view.h - cardH;
      const x = 12;
      const cw = w - 24;
      drawModalScrim(closeModal);
      drawModalCard(x, y, cw, cardH + 28, 2);
      ctx.fillStyle = rgba(t.ink, 0.65);
      ctx.fillRect(x, y, cw, 1);
      drawModalClose(x + cw - 30, y + 34, closeModal);
      text("自由护理", x + 24, y + 52, 25, t.ink, 600, true);
      text("选一片皮肤，不限时、不计星级。", x + 24, y + 74, 11, t.muted);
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
        ctx.fillStyle = t.card;
        ctx.fillRect(tx, ty, tileW, tileH);
        ctx.save();
        ctx.beginPath();
        ctx.rect(tx, ty, tileW, tileH);
        ctx.clip();
        drawSceneImage(key, tx, ty, tileW, tileH - 34, 0, C.SCENES[key].focus[0], C.SCENES[key].focus[1]);
        const veil = ctx.createLinearGradient(0, ty + tileH - 63, 0, ty + tileH);
        veil.addColorStop(0, rgba(t.card, 0));
        veil.addColorStop(1, rgba(t.card, 0.97));
        ctx.fillStyle = veil;
        ctx.fillRect(tx, ty + tileH - 64, tileW, 64);
        ctx.restore();
        ctx.strokeStyle = active ? t.ink : rgba(t.ink, 0.3);
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeRect(tx + 0.5, ty + 0.5, tileW - 1, tileH - 1);
        text(C.SCENES[key].name, tx + 12, ty + tileH - 13, 12.5, t.ink, 600, true);
        text(C.SCENES[key].zenTypes.length + " 颗角栓", tx + tileW - 11, ty + tileH - 12, 9.3, t.muted, 400, false, "right");
        if (active) {
          ctx.fillStyle = t.dark;
          ctx.fillRect(tx + tileW - 26, ty + 8, 18, 18);
          drawIcon("check", tx + tileW - 17, ty + 17, 12, t.onDark, 2);
        }
        addHit(tx, ty, tileW, tileH, "zen-scene-" + key, C.SCENES[key].name, function () {
          ui.modal.scene = key;
          sound("tap");
          stateDirty = true;
        });
      });
      drawDockButton(x + 22, y + cardH - 58, cw - 44, 44, "开始护理", true, "zen-start", function () {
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
      drawModalCard(x, y, cw, cardH + 28, 2);
      ctx.fillStyle = rgba(t.ink, 0.65);
      ctx.fillRect(x, y, cw, 1);
      drawModalClose(x + cw - 30, y + 34, closeModal);
      drawSpecimen(specimen.id, w / 2, y + Math.min(125, cardH * 0.27), 128, !unlocked);
      if (unlocked) {
        text(specimen.name, w / 2, y + constY(cardH, 0.43), 25, t.ink, 600, true, "center");
        const rarityLabel = rarity.name + " · 已收录 ×" + record.count;
        const pw = measure(rarityLabel, 10, 600, false) + 24;
        drawPill(rarityLabel, w / 2 - pw / 2, y + constY(cardH, 0.46), {
          bg: rgba(t.paper, 0.8),
          color: rarity.color,
          size: 10,
          h: 25,
          padX: 12,
          radius: 0,
          border: rgba(rarity.color, 0.55)
        });
        paragraph(specimen.desc, w / 2, y + constY(cardH, 0.58), cw - 64, 12, 19, t.muted, 400, false, 3, "center");
        ctx.fillStyle = rgba(t.card, 0.7);
        ctx.fillRect(x + 22, y + cardH - 124, cw - 44, 50);
        ctx.strokeStyle = rgba(t.ink, 0.25);
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 22.5, y + cardH - 123.5, cw - 45, 49);
        drawIcon("info", x + 42, y + cardH - 99, 17, t.accent);
        text("遇见方式", x + 58, y + cardH - 104, 9.3, t.accent, 600);
        text(specimen.hint, x + 58, y + cardH - 88, 10.5, t.ink, 500);
      } else {
        text("还没遇见", w / 2, y + constY(cardH, 0.43), 22, t.ink, 600, true, "center");
        text("尚未收录", w / 2, y + constY(cardH, 0.49), 11, t.muted, 500, false, "center");
        rrFill(x + 22, y + constY(cardH, 0.56), cw - 44, 72, 0, rgba(t.card, 0.7));
        text("提示", x + 40, y + constY(cardH, 0.56) + 22, 9.5, t.accent, 600);
        paragraph(specimen.hint, x + 40, y + constY(cardH, 0.56) + 31, cw - 80, 11.5, 18, t.ink, 500, false, 2);
      }
      drawDockButton(x + 22, y + cardH - 60, cw - 44, 44, unlocked ? "收好图鉴" : "继续去遇见", true, "specimen-close", closeModal);
    }

    function constY(cardH, ratio) {
      return 78 + (cardH - 78) * ratio;
    }

    function drawAboutModal() {
      const t = theme();
      const w = view.w;
      const cardW = w - 32;
      const cardH = Math.min(372, view.h - 50);
      const x = 16;
      const y = (view.h - cardH) / 2;
      drawModalScrim(closeModal);
      drawModalCard(x, y, cardW, cardH);
      drawModalClose(x + cardW - 30, y + 32, closeModal);
      text("关于", x + 24, y + 50, 25, t.ink, 600, true);
      const intro = "个人版清洁游戏。进度只保存在当前设备，不上传。";
      let cursorY = paragraph(intro, x + 24, y + 72, cardW - 48, 11.5, 19, t.muted, 400, false, 3);
      const facts = [
        ["内容", "16 份预约 · 4 片皮肤 · 18 枚图鉴"],
        ["工具", "6 种净肤工具 · 3 步修护"],
        ["玩法", "预约 · 每日微距 · 自由护理"],
        ["声音", "全部由程序实时合成"]
      ];
      cursorY += 14;
      facts.forEach(function (fact) {
        text(fact[0], x + 24, cursorY + 11, 10.5, t.accent, 600);
        text(fitText(fact[1], cardW - 108, 10.5, 400, false), x + 78, cursorY + 11, 10.5, t.ink, 400);
        cursorY += 30;
      });
      ctx.fillStyle = rgba(t.ink, 0.14);
      ctx.fillRect(x + 24, y + cardH - 94, cardW - 48, 1);
      text("虚构解压玩法，不构成医疗或护肤建议。", x + cardW / 2, y + cardH - 74, 10.2, t.muted, 400, false, "center", "middle");
      drawDockButton(x + 20, y + cardH - 58, cardW - 40, 44, "好的", true, "about-close", closeModal);
    }

    function drawConfirmResetModal() {
      const t = theme();
      const w = view.w;
      const cardW = Math.min(366, w - 36);
      const cardH = 270;
      const x = (w - cardW) / 2;
      const y = (view.h - cardH) / 2;
      drawModalScrim();
      drawModalCard(x, y, cardW, cardH);
      ctx.strokeStyle = rgba(t.ink, 0.5);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + cardW / 2 - 22.5, y + 28.5, 44, 44);
      drawIcon("trash", x + cardW / 2, y + 50, 23, t.ink, 1.65);
      text("重置整本手账？", w / 2, y + 100, 22, t.ink, 600, true, "center");
      paragraph("预约、图鉴、净肤币、升级和设置都会清空，无法恢复。", w / 2, y + 116, cardW - 58, 11.2, 18, t.muted, 400, false, 2, "center");
      drawDockButton(x + 22, y + 170, cardW - 44, 42, "确认重置", true, "reset-confirm", function () {
        resetProgress();
      });
      rrFill(x + 22, y + 220, cardW - 44, 36, 0, rgba(t.ink, 0.03));
      rrStroke(x + 22, y + 220, cardW - 44, 36, 0, rgba(t.ink, 0.2), 1);
      text("再想想", w / 2, y + 237.5, 11.5, t.muted, 500, false, "center", "middle");
      addHit(x + 22, y + 220, cardW - 44, 34, "reset-cancel", "再想想", closeModal);
    }

    function drawPickModal(modal) {
      const t = theme();
      const w = view.w;
      const h = view.h;
      const safeBottom = view.safeBottom;
      const tab = modal.tab || "guest";
      const selected = homeSelectedCase();
      const item = selected.item;
      const selectedIndex = selected.index;

      ctx.fillStyle = "rgba(18,13,11,0.34)";
      ctx.fillRect(0, 0, w, h);

      const sheetY = Math.max(view.safeTop + (view.compact ? 118 : 144), Math.round(h * 0.25));
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, sheetY, w, h - sheetY);
      ctx.fillStyle = rgba(t.ink, 0.55);
      ctx.fillRect(0, sheetY, w, 1);

      const tabY = sheetY + 12;
      const tabs = [
        { id: "guest", label: "客人" },
        { id: "amount", label: "数量" }
      ];
      let tx = 18;
      tabs.forEach(function (entry) {
        const active = tab === entry.id;
        const tw = measure(entry.label, 16, active ? 600 : 500, true);
        text(entry.label, tx, tabY + 20, 16, active ? t.ink : t.muted, active ? 600 : 500, true, "left", "middle");
        if (active) {
          ctx.fillStyle = t.ink;
          ctx.fillRect(0, tabY + 41, tx + tw + 12, 2);
        }
        addHit(tx - 10, tabY, tw + 24, 40, "pick-tab-" + entry.id, entry.label, function () {
          ui.modal.tab = entry.id;
          sound("tap");
          stateDirty = true;
        });
        tx += tw + 30;
      });
      let unlockedCount = 0;
      for (let i = 0; i < C.CASES.length; i += 1) {
        if (caseUnlocked(i)) unlockedCount += 1;
      }
      text("已解锁 " + unlockedCount + " / " + C.CASES.length, w - 18, tabY + 20, 10.5, t.muted, 400, false, "right", "middle");
      ctx.fillStyle = rgba(t.ink, 0.14);
      ctx.fillRect(0, tabY + 43, w, 1);

      const contentTop = tabY + 56;
      const bottomBarH = 68 + safeBottom;
      const bottomBarY = h - bottomBarH;

      if (tab === "amount") {
        const options = [
          { id: "few", label: "少量", sub: "约 65%", desc: "轻松一点" },
          { id: "std", label: "标准", sub: "原定数量", desc: "推荐" },
          { id: "many", label: "加量", sub: "约 150%", desc: "多一点" },
          { id: "max", label: "爆满", sub: "约 200%", desc: "一次清过瘾" }
        ];
        const gap = 10;
        const tileW = (w - 36 - gap) / 2;
        const tileH = view.compact ? 82 : 96;
        options.forEach(function (opt, index) {
          const col = index % 2;
          const row = Math.floor(index / 2);
          const bx = 18 + col * (tileW + gap);
          const by = contentTop + 2 + row * (tileH + gap);
          const active = ui.homeAmount === opt.id;
          ctx.fillStyle = active ? rgba(t.ink, 0.05) : t.card;
          ctx.fillRect(bx, by, tileW, tileH);
          rrStroke(bx, by, tileW, tileH, 0, active ? t.ink : rgba(t.ink, 0.24), active ? 2 : 1);
          const sample = expandTypes(item.types, opt.id).length;
          text(opt.label, bx + 14, by + 25, 19, t.ink, 600, true);
          text(opt.sub, bx + tileW - 14, by + 24, 10.5, t.muted, 400, false, "right");
          text("本局 " + sample + " 颗", bx + 14, by + 52, 12, active ? t.accent : t.muted, active ? 600 : 400);
          text(opt.desc, bx + 14, by + 72, 10, t.faint, 400);
          if (active) {
            drawIcon("check", bx + tileW - 20, by + tileH - 20, 13, t.accent, 1.9);
          }
          addHit(bx, by, tileW, tileH, "pick-amount-" + opt.id, opt.label, function () {
            ui.homeAmount = opt.id;
            sound("tap");
            stateDirty = true;
          });
        });
        const noteY = contentTop + 2 + tileH * 2 + gap + 16;
        text("数量只改变这一局的角栓数量，不影响已解锁预约。", 18, noteY, 11, t.muted, 400);
        text(item.patient + " · " + item.title + " · " + C.SCENES[item.scene].name, 18, noteY + 22, 11.5, t.ink, 500);
      } else {
        const cols = 4;
        const gap = 6;
        const tileW = (w - 36 - gap * (cols - 1)) / cols;
        const tileH = view.compact ? 42 : 46;
        const gridTop = contentTop + 2;
        C.CASES.forEach(function (entry, index) {
          const col = index % cols;
          const row = Math.floor(index / cols);
          const bx = 18 + col * (tileW + gap);
          const by = gridTop + row * (tileH + gap);
          const unlocked = caseUnlocked(index);
          const active = selectedIndex === index;
          const cleared = !!save.profile.cases[entry.id];
          ctx.fillStyle = active ? t.card : unlocked ? rgba(t.card, 0.6) : rgba(t.card, 0.18);
          ctx.fillRect(bx, by, tileW, tileH);
          rrStroke(bx, by, tileW, tileH, 0, active ? t.ink : rgba(t.ink, unlocked ? 0.22 : 0.1), active ? 2 : 1);
          if (active) {
            ctx.fillStyle = t.ink;
            ctx.fillRect(bx, by + tileH - 3, tileW, 3);
          }
          text(entry.no, bx + 6, by + 12, 8.5, active ? t.accent : t.faint, 600, false, "left", "middle");
          text(entry.patient, bx + tileW / 2, by + tileH / 2 + 4, view.compact ? 12.5 : 13.5, active ? t.ink : unlocked ? t.ink : t.faint, active ? 600 : 500, false, "center", "middle");
          if (!unlocked) {
            drawIcon("lock", bx + tileW - 12, by + 12, 11, t.faint, 1.6);
          } else if (cleared) {
            ctx.fillStyle = t.accent;
            ctx.beginPath();
            ctx.arc(bx + tileW - 11, by + 11, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          addHit(bx, by, tileW, tileH, "pick-guest-" + entry.id, entry.patient, function () {
            if (!unlocked) {
              showToast("先完成上一份预约");
              sound("error");
              return;
            }
            ui.homeChoice = entry.id;
            sound("tap");
            stateDirty = true;
          });
        });
        const gridBottom = gridTop + Math.ceil(C.CASES.length / cols) * (tileH + gap);
        const infoTop = gridBottom + 6;
        ctx.fillStyle = rgba(t.ink, 0.14);
        ctx.fillRect(18, infoTop, w - 36, 1);
        text(item.title, 18, infoTop + 26, 19, t.ink, 600, true);
        const meta = C.SCENES[item.scene].name + " · " + expandTypes(item.types, ui.homeAmount).length + " 颗";
        text(meta, w - 18, infoTop + 24, 10.5, t.muted, 400, false, "right", "middle");
        text(item.concern, 18, infoTop + 46, 10.5, t.accent, 500);
        paragraph(item.desc, 18, infoTop + 58, w - 36, 11.2, 17, t.muted, 400, false, 2);
        text("客人按顺序解锁 · 点名字切换预约", 18, infoTop + 102, 10, t.faint, 400);
      }

      ctx.fillStyle = rgba(t.ink, 0.16);
      ctx.fillRect(0, bottomBarY, w, 1);
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, bottomBarY + 1, w, bottomBarH - 1);
      const barY = bottomBarY + 11;
      const barH = 46;
      const backW = 78;
      rrFill(18, barY, backW, barH, 0, t.paper);
      rrStroke(18, barY, backW, barH, 0, rgba(t.ink, 0.45), 1);
      text("返回", 18 + backW / 2, barY + barH / 2 + 0.5, 13, t.ink, 500, false, "center", "middle");
      addHit(18, barY, backW, barH, "pick-back", "返回", function () {
        sound("back");
        closeModal();
      });
      const startX = 18 + backW + 10;
      const startW = w - startX - 18;
      const finalCount = expandTypes(item.types, ui.homeAmount).length;
      ctx.fillStyle = t.dark;
      ctx.fillRect(startX, barY, startW, barH);
      text("开始清洁 · " + finalCount + " 颗", startX + startW / 2, barY + barH / 2 + 0.5, 14, t.onDark, 600, false, "center", "middle");
      addHit(startX, barY, startW, barH, "pick-start", "开始清洁", function () {
        startHomeChoice();
      });
    }

    function drawModal() {
      const modal = ui.modal;
      if (!modal) return;
      if (modal.type === "tutorial") drawTutorialModal();
      else if (modal.type === "pick") drawPickModal(modal);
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
      if (ui.screen === "cases" || ui.screen === "album" || ui.screen === "shop" || ui.screen === "journal") {
        y = view.h - (64 + view.safeBottom) - 46;
      }
      if (ui.screen === "play") y = view.h - (DOCK_H + view.safeBottom) - 70;
      if (ui.screen === "result") y = view.h - view.safeBottom - 166;
      if (ui.modal) y = view.safeTop + 76;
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
        homeChoice: ui.homeChoice,
        homeAmount: ui.homeAmount,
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
        homeChoice: ui.homeChoice,
        homeAmount: ui.homeAmount,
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
          suction: Math.round(run.suction * 100) / 100,
          suctionTarget: run.suctionTarget,
          shake: Math.round(run.shake * 100) / 100,
          peelFlash: run.peelFlash
            ? {
                x: Math.round(run.peelFlash.x * 10) / 10,
                y: Math.round(run.peelFlash.y * 10) / 10,
                count: run.peelFlash.count,
                life: Math.round(run.peelFlash.life * 100) / 100
              }
            : null,
          mask: run.mask ? {
            x: Math.round(run.mask.x * 10) / 10,
            y: Math.round(run.mask.y * 10) / 10,
            r: Math.round(run.mask.r * 10) / 10,
            rub: Math.round(run.mask.rub * 100) / 100,
            ids: run.mask.ids.slice()
          } : null,
          maskCooldown: Math.round(run.maskCooldown * 100) / 100,
          coach: run.coach ? {
            key: run.coach.key,
            age: Math.round(run.coach.age * 100) / 100,
            duration: run.coach.duration,
            done: !!run.coach.done,
            active: !run.coach.done && run.coach.age < run.coach.duration
          } : null,
          careIntro: run.careIntro ? {
            step: run.careIntro.step,
            age: Math.round(run.careIntro.age * 100) / 100,
            duration: run.careIntro.duration
          } : null,
          particleCount: run.particles.length,
          trailCount: run.trail.length,
          care: {
            coverage: Math.round(careCoverage(run.careStep) * 1000) / 1000,
            target: Math.round(careTarget() * 1000) / 1000,
            cold: Math.round(careCoverage(0) * 1000) / 1000,
            toner: Math.round(careCoverage(1) * 1000) / 1000,
            cream: Math.round(careCoverage(2) * 1000) / 1000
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
              removedSource: spot.removedSource || "",
              removedByStrand: !!spot.removedByStrand,
              x: Math.round(spot.x * 10) / 10,
              y: Math.round(spot.y * 10) / 10,
              soft: Math.round(spot.soft * 100) / 100,
              opened: spot.opened,
              layers: spot.layers,
              masked: spot.masked,
              pull: Math.round(spot.pull * 100) / 100,
              hitRadius: Math.round(39 * view.u * 10) / 10
            };
          }),
          extrusions: (run.extrusions || []).map(function (extrusion) {
            return {
              id: extrusion.id,
              spotId: extrusion.spotId,
              type: extrusion.type,
              texture: extrusion.texture,
              source: extrusion.source,
              layerPass: extrusion.layerPass,
              age: Math.round(extrusion.age * 100) / 100,
              growDuration: extrusion.growDuration,
              progress: Math.round(clamp(extrusion.age / extrusion.growDuration, 0, 1) * 100) / 100,
              finalized: extrusion.finalized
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
