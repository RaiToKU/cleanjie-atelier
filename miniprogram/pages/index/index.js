const synthModule = require("../../shared/synth-audio.js");
const core = require("../../shared/game-core.js");

function readWindowInfo() {
  try {
    if (typeof wx.getWindowInfo === "function") return wx.getWindowInfo();
    return wx.getSystemInfoSync();
  } catch (error) {
    return {
      windowWidth: 375,
      windowHeight: 667,
      screenHeight: 667,
      pixelRatio: 2,
      statusBarHeight: 20,
      safeArea: { top: 20, bottom: 667 }
    };
  }
}

function createSafeAudio() {
  const synth = synthModule.createSynth(function () {
    if (typeof wx.createWebAudioContext === "function") return wx.createWebAudioContext();
    return null;
  });
  return {
    unlock: function () {
      try {
        synth.unlock();
      } catch (error) {
        return;
      }
    },
    play: function (name, energy) {
      try {
        synth.play(name, energy);
      } catch (error) {
        return;
      }
    },
    setMuted: function (value) {
      try {
        synth.setMuted(value);
      } catch (error) {
        return;
      }
    }
  };
}

Page({
  data: {
    ready: false,
    error: ""
  },

  onLoad: function () {
    this._visible = true;
  },

  onReady: function () {
    this.initGame();
  },

  onShow: function () {
    this._visible = true;
    if (this._game && !this._running) {
      this.resizeCanvas();
      this.startLoop();
    }
  },

  onHide: function () {
    this._visible = false;
    this.stopLoop();
    if (this._game) this._game.pointerCancel();
  },

  onUnload: function () {
    this._visible = false;
    this.stopLoop();
  },

  onResize: function (event) {
    if (!this._game) return;
    const size = event && event.size ? event.size : readWindowInfo();
    this.resizeCanvas(size.windowWidth, size.windowHeight);
  },

  retryInit: function () {
    this.stopLoop();
    this._game = null;
    this._canvas = null;
    this.setData({ ready: false, error: "" }, () => {
      this.initGame();
    });
  },

  initGame: function () {
    const query = wx.createSelectorQuery().in(this);
    query
      .select("#gameCanvas")
      .fields({ node: true, size: true, rect: true })
      .exec((result) => {
        const target = result && result[0];
        if (!target || !target.node) {
          this.fail("没有找到 Canvas 2D 画布，请确认基础库版本不低于 2.9.0");
          return;
        }

        try {
          this._canvas = target.node;
          this._context = this._canvas.getContext("2d");
          this._touchId = null;
          this._touchStart = null;
          this._rect = {
            left: target.left || 0,
            top: target.top || 0,
            width: target.width || 375,
            height: target.height || 667
          };

          const audio = createSafeAudio();
          const page = this;
          const storage = {
            get: function (key) {
              try {
                return wx.getStorageSync(key) || null;
              } catch (error) {
                return null;
              }
            },
            set: function (key, value) {
              try {
                wx.setStorageSync(key, JSON.stringify(value));
              } catch (error) {
                return;
              }
            }
          };

          this._game = core.createGame({
            canvas: this._canvas,
            ctx: this._context,
            imageFactory: function () {
              return page._canvas.createImage();
            },
            assetBase: "/assets/",
            storage: storage,
            audio: audio,
            haptics: function (kind) {
              if (typeof wx.vibrateShort !== "function") return;
              const type = kind === "medium" || kind === "heavy" ? "medium" : "light";
              try {
                wx.vibrateShort({ type: type, fail: function () {} });
              } catch (error) {
                return;
              }
            },
            onState: function (state) {
              page._publicState = state;
            }
          });

          this.resizeCanvas(target.width, target.height);
          this._game.render();
          this.setData({ ready: true, error: "" });
          if (this._visible !== false) this.startLoop();
        } catch (error) {
          this.fail(error && error.message ? error.message : String(error));
        }
      });
  },

  resizeCanvas: function (width, height) {
    if (!this._canvas || !this._game) return;
    const info = readWindowInfo();
    const cssWidth = Math.max(280, width || info.windowWidth || 375);
    const cssHeight = Math.max(520, height || info.windowHeight || 667);
    const dpr = Math.min(2.5, Math.max(1, info.pixelRatio || 2));
    this._canvas.width = Math.round(cssWidth * dpr);
    this._canvas.height = Math.round(cssHeight * dpr);

    const safeArea = info.safeArea || {};
    const topInset = Math.max(0, safeArea.top != null ? safeArea.top : info.statusBarHeight || 0);
    const screenHeight = info.screenHeight || info.windowHeight || cssHeight;
    const bottomInset = safeArea.bottom != null ? Math.max(0, screenHeight - safeArea.bottom) : 0;
    this._rect = { left: 0, top: 0, width: cssWidth, height: cssHeight };
    this._game.resize(
      cssWidth,
      cssHeight,
      dpr,
      Math.max(8, topInset + 8),
      Math.max(8, bottomInset + 8)
    );
  },

  startLoop: function () {
    if (!this._canvas || !this._game || this._running) return;
    this._running = true;
    this._lastFrame = Date.now();
    const request =
      typeof this._canvas.requestAnimationFrame === "function"
        ? this._canvas.requestAnimationFrame.bind(this._canvas)
        : function (callback) {
            return setTimeout(function () {
              callback(Date.now());
            }, 16);
          };
    const cancel =
      typeof this._canvas.cancelAnimationFrame === "function"
        ? this._canvas.cancelAnimationFrame.bind(this._canvas)
        : clearTimeout;
    this._cancelFrame = cancel;

    const loop = () => {
      if (!this._running) return;
      const now = Date.now();
      const delta = Math.min(0.05, Math.max(0.001, (now - this._lastFrame) / 1000));
      this._lastFrame = now;
      try {
        this._game.tick(delta);
        this._game.render();
      } catch (error) {
        this.fail(error && error.message ? error.message : String(error));
        return;
      }
      this._frameId = request(loop);
    };
    this._frameId = request(loop);
  },

  stopLoop: function () {
    this._running = false;
    if (this._frameId != null && typeof this._cancelFrame === "function") {
      try {
        this._cancelFrame(this._frameId);
      } catch (error) {
        this._cancelFrame = clearTimeout;
      }
    }
    this._frameId = null;
  },

  pointFromTouch: function (touch) {
    const rect = this._rect || { left: 0, top: 0 };
    const clientX = touch.clientX != null ? touch.clientX : touch.x;
    const clientY = touch.clientY != null ? touch.clientY : touch.y;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  },

  findTouch: function (event, identifier) {
    const primary = (event.touches && event.touches[0]) || (event.changedTouches && event.changedTouches[0]);
    if (!event.touches || identifier == null) return primary || null;
    for (let index = 0; index < event.touches.length; index += 1) {
      if (event.touches[index].identifier === identifier) return event.touches[index];
    }
    return null;
  },

  onTouchStart: function (event) {
    if (!this._game || this._touchId != null) return;
    const touch = (event.changedTouches && event.changedTouches[0]) || (event.touches && event.touches[0]);
    if (!touch) return;
    this._touchId = touch.identifier;
    const point = this.pointFromTouch(touch);
    this._touchStart = point;
    this._game.pointerDown(point.x, point.y);
  },

  onTouchMove: function (event) {
    if (!this._game || this._touchId == null) return;
    const touch = this.findTouch(event, this._touchId);
    if (!touch) return;
    const point = this.pointFromTouch(touch);
    this._game.pointerMove(point.x, point.y);
  },

  onTouchEnd: function (event) {
    if (!this._game || this._touchId == null) return;
    const changed = event.changedTouches || [];
    let touch = null;
    for (let index = 0; index < changed.length; index += 1) {
      if (changed[index].identifier === this._touchId) {
        touch = changed[index];
        break;
      }
    }
    this._touchId = null;
    if (!touch) {
      this._game.pointerCancel();
      return;
    }
    const point = this.pointFromTouch(touch);
    this._game.pointerUp(point.x, point.y);
  },

  onTouchCancel: function () {
    this._touchId = null;
    if (this._game) this._game.pointerCancel();
  },

  fail: function (message) {
    this.stopLoop();
    this.setData({ ready: false, error: message || "未知错误" });
  }
});
