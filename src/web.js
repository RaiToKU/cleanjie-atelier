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
  const stage = document.getElementById("app");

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

  function handleState(state) {
    document.documentElement.dataset.theme = state.profile.theme || "ivory";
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
    onState: handleState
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
    const rect = stage.getBoundingClientRect();
    const width = Math.max(280, rect.width);
    const height = Math.max(520, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    const insets = measureSafeInsets();
    const mobile = window.matchMedia("(max-width: 620px)").matches;
    game.resize(
      width,
      height,
      dpr,
      mobile ? insets.top + (insets.top ? 2 : 8) : 8,
      mobile ? insets.bottom + (insets.bottom ? 2 : 8) : 8
    );
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * rect.width,
      y: ((event.clientY - rect.top) / rect.height) * rect.height
    };
  }

  let activePointer = null;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button != null && event.button !== 0) return;
    if (activePointer != null) return;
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
    if (activePointer === event.pointerId) {
      game.pointerMove(point.x, point.y);
      event.preventDefault();
      return;
    }
    if (activePointer == null && event.pointerType === "mouse") {
      game.pointerMove(point.x, point.y);
    }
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
    if (activePointer !== event.pointerId) return;
    activePointer = null;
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
    new ResizeObserver(queueResize).observe(stage);
  }
  window.addEventListener("resize", queueResize);
  window.visualViewport?.addEventListener("resize", queueResize);

  resizeCanvas();
  handleState(game.getPublicState());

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
      '<div style="padding:40px;font-family:sans-serif;color:#F1EEE6;background:#171513;height:100%"><h2>游戏载入遇到一点问题</h2><p>' +
      String(error && error.message ? error.message : error) +
      "</p></div>";
  }
});
