import contentUrl from "../shared/cleaning-content.js?url";
import synthUrl from "../shared/synth-audio.js?url";
import coreUrl from "../shared/game-core.js?url";

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-cleanjie="' + src + '"]');
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.dataset.cleanjie = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error("无法载入脚本：" + src));
    document.head.appendChild(script);
  });
}

async function boot() {
  await loadScript(contentUrl);
  await loadScript(synthUrl);
  await loadScript(coreUrl);

  const params = new URLSearchParams(window.location.search);
  const fresh = params.has("fresh");
  const manual = params.has("manual");
  const canvas = document.getElementById("gameCanvas");
  const phoneScreen = canvas.parentElement;
  const app = document.getElementById("app");

  if (fresh) {
    try {
      window.localStorage.removeItem("cleanjie-atelier-profile-v1");
    } catch (error) {
      void error;
    }
  }

  const audio = window.CleaningSynth.createSynth(() => {
    const Context = window.AudioContext || window.webkitAudioContext;
    return Context ? new Context() : null;
  });

  function vibrate(kind) {
    if (typeof navigator.vibrate !== "function") return;
    const pattern = kind === "medium" ? [14] : kind === "heavy" ? [20] : [8];
    try {
      navigator.vibrate(pattern);
    } catch (error) {
      void error;
    }
  }

  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        void error;
      }
    }
  };

  const ui = {
    navButtons: Array.from(document.querySelectorAll("[data-nav]")),
    deskSound: document.getElementById("deskSound"),
    deskSoundLabel: document.getElementById("deskSoundLabel"),
    deskHelp: document.getElementById("deskHelp"),
    deskStart: document.getElementById("deskStart"),
    deskStartLabel: document.getElementById("deskStartLabel"),
    deskDaily: document.getElementById("deskDaily"),
    brandHome: document.getElementById("brandHome")
  };

  let latestState = null;

  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = String(value);
  }

  function updateDesk(state) {
    latestState = state;
    const profile = state.profile;
    const featured = state.featured;
    document.documentElement.dataset.theme = profile.theme || "ivory";

    ui.navButtons.forEach((button) => {
      const target = button.dataset.nav;
      const active = target === state.screen || (state.screen === "result" && target === "home");
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });

    ui.deskSound.classList.toggle("is-muted", !profile.settings.sound);
    ui.deskSoundLabel.textContent = profile.settings.sound ? "声音 · 开" : "声音 · 关";

    setText("profileLevel", "Lv." + String(profile.level).padStart(2, "0"));
    setText("profileTitle", profile.levelTitle);
    setText("profileSubtitle", profile.name + " · 连续到访 " + profile.streak + " 天");
    const xpPercent = Math.round((profile.levelCurrent / profile.levelNeed) * 100);
    const xpFill = document.getElementById("xpFill");
    if (xpFill) xpFill.style.width = xpPercent + "%";
    setText("statCases", profile.completedCases + "/" + profile.casesTotal);
    setText("statSpots", profile.totalSpots);
    setText("statCombo", "x" + profile.bestCombo);
    setText("statAlbum", profile.albumCount + "/" + profile.specimensTotal);
    setText("railCases", profile.completedCases + "/" + profile.casesTotal);
    setText("railSpots", profile.totalSpots);
    setText("railCombo", "x" + profile.bestCombo);

    setText("featureLabel", featured.label + " · " + featured.no);
    setText("featureGroup", featured.group);
    setText("featurePatient", featured.patient + " 的预约");
    setText("featureTitle", featured.title);
    setText("featureDesc", featured.desc);
    setText("featureScene", featured.sceneName);
    setText("featureCount", featured.count + " 颗 · 约 " + featured.minutes + " 分钟");
    setText("featureReward", featured.completed ? "最佳 " + featured.bestScore : "首次 +" + featured.reward);

    if (state.screen === "play") {
      ui.deskStartLabel.textContent = "正在护理";
    } else if (featured.completed) {
      ui.deskStartLabel.textContent = "再次护理";
    } else {
      ui.deskStartLabel.textContent = "开始护理";
    }
    ui.deskDaily.textContent = state.daily.done ? "今日微距 · 已完成" : "今日微距";

    const specimen = state.latestSpecimen;
    const orb = document.getElementById("specimenOrb");
    if (specimen) {
      setText("specimenName", specimen.name);
      setText("specimenRarity", specimen.rarityName + " · 已收录 ×" + specimen.count);
      setText("specimenDesc", specimen.desc);
      orb.dataset.tier = "found";
    } else {
      setText("specimenName", "第一位小住客还在路上");
      setText("specimenRarity", "完成护理即可遇见");
      setText("specimenDesc", "每局优先掉落尚未收录的图鉴，重复遇见会累加收藏次数。");
      orb.dataset.tier = "muted";
    }
  }

  const game = window.CleaningAtelier.createGame({
    canvas,
    imageFactory: () => new Image(),
    assetBase: "./assets/",
    storage,
    audio,
    haptics: vibrate,
    fresh,
    manualTime: manual,
    onState: updateDesk
  });

  window.cleanGame = game;
  window.render_game_to_text = () => JSON.stringify(game.getTextState());
  window.advanceTime = (ms) => game.advanceTime(ms);

  function measureSafeInsets() {
    const topProbe = document.createElement("div");
    const bottomProbe = document.createElement("div");
    topProbe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;top:0;height:env(safe-area-inset-top);";
    bottomProbe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;bottom:0;height:env(safe-area-inset-bottom);";
    document.body.appendChild(topProbe);
    document.body.appendChild(bottomProbe);
    const inset = {
      top: topProbe.getBoundingClientRect().height,
      bottom: bottomProbe.getBoundingClientRect().height
    };
    topProbe.remove();
    bottomProbe.remove();
    return inset;
  }

  function resizeCanvas() {
    const rect = phoneScreen.getBoundingClientRect();
    const width = Math.max(280, rect.width);
    const height = Math.max(520, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    const insets = measureSafeInsets();
    const mobile = window.matchMedia("(max-width: 990px)").matches;
    game.resize(width, height, dpr, mobile ? insets.top + (insets.top ? 2 : 10) : 8, mobile ? insets.bottom + (insets.bottom ? 2 : 10) : 8);
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * (rect.width || 1),
      y: ((event.clientY - rect.top) / rect.height) * (rect.height || 1)
    };
  }

  let activePointer = null;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button != null && event.button !== 0) return;
    activePointer = event.pointerId;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (error) {
      void error;
    }
    const point = pointFromEvent(event);
    game.pointerDown(point.x, point.y);
    event.preventDefault();
  });
  canvas.addEventListener("pointermove", (event) => {
    const point = pointFromEvent(event);
    game.pointerMove(point.x, point.y);
    if (activePointer === event.pointerId) event.preventDefault();
  });
  canvas.addEventListener("pointerup", (event) => {
    if (activePointer !== event.pointerId) return;
    activePointer = null;
    const point = pointFromEvent(event);
    game.pointerUp(point.x, point.y);
    try {
      canvas.releasePointerCapture(event.pointerId);
    } catch (error) {
      void error;
    }
    event.preventDefault();
  });
  canvas.addEventListener("pointercancel", (event) => {
    if (activePointer === event.pointerId) activePointer = null;
    game.pointerCancel();
  });
  canvas.addEventListener("lostpointercapture", () => {
    if (activePointer != null) {
      activePointer = null;
      game.pointerCancel();
    }
  });
  canvas.addEventListener(
    "wheel",
    (event) => {
      game.wheel(event.deltaY * 0.75);
      event.preventDefault();
    },
    { passive: false }
  );
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  canvas.addEventListener("dragstart", (event) => event.preventDefault());

  ui.navButtons.forEach((button) => {
    button.addEventListener("click", () => game.navigate(button.dataset.nav));
  });
  ui.deskSound.addEventListener("click", () => game.toggleSetting("sound"));
  ui.deskHelp.addEventListener("click", () => game.openModal("help"));
  ui.deskStart.addEventListener("click", () => game.startFeatured());
  ui.deskDaily.addEventListener("click", () => game.startDaily());
  ui.brandHome.addEventListener("click", (event) => {
    event.preventDefault();
    game.navigate("home");
  });

  let resizeQueued = false;
  function queueResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    window.requestAnimationFrame(() => {
      resizeQueued = false;
      resizeCanvas();
    });
  }

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(queueResize).observe(phoneScreen);
  }
  window.addEventListener("resize", queueResize);
  window.visualViewport?.addEventListener("resize", queueResize);

  resizeCanvas();
  updateDesk(game.getPublicState());

  let last = performance.now();
  let firstFrame = true;
  function frame(now) {
    const delta = firstFrame ? 0.016 : Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    firstFrame = false;
    if (!manual && !game.isManualTime()) game.tick(delta);
    game.render();
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);

  document.addEventListener("visibilitychange", () => {
    last = performance.now();
    firstFrame = true;
    if (document.hidden) game.pointerCancel();
  });
}

boot().catch((error) => {
  console.error(error);
  const app = document.getElementById("app");
  if (app) {
    app.innerHTML =
      '<div style="padding:40px;font-family:sans-serif;color:#2e2823"><h2>游戏载入遇到一点问题</h2><p>' +
      String(error && error.message ? error.message : error) +
      "</p></div>";
  }
});
