(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CleaningSynth = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function createSynth(contextFactory) {
    let audio = null;
    let master = null;
    let muted = false;

    function ensure() {
      if (!contextFactory) return null;
      if (!audio) {
        try {
          audio = contextFactory();
          master = audio.createGain();
          master.gain.value = 0.42;
          master.connect(audio.destination);
        } catch (error) {
          audio = null;
        }
      }
      if (audio && audio.state === "suspended" && typeof audio.resume === "function") {
        try {
          const resumed = audio.resume();
          if (resumed && typeof resumed.catch === "function") {
            resumed.catch(function () {});
          }
        } catch (error) {
          return audio;
        }
      }
      return audio;
    }

    function tone(start, duration, from, to, type, volume) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.018, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    function noise(start, duration, volume, highpass) {
      if (typeof audio.createBuffer !== "function" || typeof audio.createBufferSource !== "function") return;
      const length = Math.floor(audio.sampleRate * duration);
      const buffer = audio.createBuffer(1, length, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      filter.type = "highpass";
      filter.frequency.value = highpass || 900;
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.buffer = buffer;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(start);
    }

    function play(name, energy) {
      if (muted) return;
      const ctx = ensure();
      if (!ctx) return;
      const now = ctx.currentTime + 0.005;
      const power = Math.max(0.45, Math.min(1.5, energy || 1));

      if (name === "tap") {
        tone(now, 0.055, 520, 420, "sine", 0.055);
      } else if (name === "back") {
        tone(now, 0.075, 380, 300, "sine", 0.045);
      } else if (name === "error") {
        tone(now, 0.13, 190, 135, "triangle", 0.05);
      } else if (name === "tick") {
        tone(now, 0.045, 920, 720, "sine", 0.03);
        tone(now + 0.025, 0.08, 1440, 1180, "sine", 0.018);
      } else if (name === "steam") {
        noise(now, 0.22, 0.022, 2100);
        tone(now, 0.18, 240, 310, "sine", 0.018);
      } else if (name === "squish") {
        tone(now, 0.11, 260, 170, "sine", 0.034);
        noise(now, 0.08, 0.016, 550);
      } else if (name === "stretch") {
        tone(now, 0.34, 118, 205, "sine", 0.028 * power);
        tone(now + 0.06, 0.28, 168, 242, "triangle", 0.016 * power);
        noise(now + 0.05, 0.24, 0.011 * power, 380);
      } else if (name === "pop") {
        tone(now, 0.09, 230 - power * 20, 72, "sine", 0.1 * power);
        tone(now + 0.015, 0.045, 760, 440, "triangle", 0.035);
        noise(now, 0.045, 0.026, 800);
      } else if (name === "pimple") {
        tone(now, 0.14, 176, 58, "sine", 0.086 * power);
        tone(now + 0.02, 0.06, 540, 260, "triangle", 0.03);
        noise(now, 0.06, 0.02, 560);
      } else if (name === "pluck") {
        tone(now, 0.075, 430, 250, "triangle", 0.034 * power);
        tone(now + 0.02, 0.06, 1080, 720, "sine", 0.018);
      } else if (name === "wipe") {
        noise(now, 0.14, 0.015 * power, 1500);
        tone(now, 0.1, 310, 270, "sine", 0.018);
      } else if (name === "suction") {
        tone(now, 0.22, 92, 132, "sine", 0.02 * power);
        noise(now, 0.16, 0.008, 320);
      } else if (name === "cold") {
        noise(now, 0.24, 0.012, 2400);
        tone(now, 0.2, 680, 910, "sine", 0.02);
      } else if (name === "peel") {
        noise(now, 0.18, 0.035, 650);
        tone(now, 0.16, 420, 680, "sine", 0.032);
      } else if (name === "water") {
        tone(now, 0.13, 660, 840, "sine", 0.025);
        tone(now + 0.05, 0.16, 880, 1040, "sine", 0.018);
      } else if (name === "combo") {
        tone(now, 0.09, 740, 760, "sine", 0.04);
        tone(now + 0.055, 0.16, 1110, 1120, "sine", 0.03);
      } else if (name === "sparkle") {
        tone(now, 0.16, 1040, 1320, "sine", 0.04);
        tone(now + 0.07, 0.2, 1560, 1840, "sine", 0.026);
      } else if (name === "success") {
        [440, 554.37, 659.25, 880].forEach(function (freq, index) {
          tone(now + index * 0.075, 0.42, freq, freq, "sine", 0.047);
        });
      } else if (name === "reward") {
        [659.25, 783.99, 987.77].forEach(function (freq, index) {
          tone(now + index * 0.06, 0.3, freq, freq, "sine", 0.042);
        });
      }
    }

    return {
      play: play,
      unlock: ensure,
      setMuted: function (value) {
        muted = !!value;
      }
    };
  }

  return { createSynth: createSynth };
});
