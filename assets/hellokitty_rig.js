(function () {
  "use strict";

  const STYLE_ID = "hellokitty-rig-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .hk-stage {
        position: relative;
        width: 100%;
        height: 100%;
        aspect-ratio: 840 / 940;
        user-select: none;
        pointer-events: none;
      }
      .hk-body-group {
        position: relative;
        width: 100%;
        height: 100%;
        transform-origin: 50% 94%;
        will-change: transform;
      }
      .hk-layer {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        pointer-events: none;
      }
      .hk-hand {
        transform-origin: 67.5% 63.5%;
        will-change: transform;
      }
      .hk-eye-ov {
        opacity: 0;
      }
      .hk-blush {
        opacity: 0;
        transition: opacity 0.22s ease;
      }
      .hk-stage[data-blink="half"] .hk-eyes-half { opacity: 1; }
      .hk-stage[data-blink="closed"] .hk-eyes-closed { opacity: 1; }
      .hk-stage[data-mood="celebrate"] .hk-eyes-happy { opacity: 1; }
      .hk-stage[data-mood="celebrate"] .hk-eyes-half,
      .hk-stage[data-mood="celebrate"] .hk-eyes-closed { opacity: 0; }
      .hk-stage[data-mood="celebrate"] .hk-blush { opacity: 0.92; }
    `;
    document.head.appendChild(style);
  }

  function createLayer(src, cls) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.draggable = false;
    img.className = "hk-layer " + cls;
    return img;
  }

  window.createHelloKittyRig = function createHelloKittyRig(containerEl, assetBase) {
    if (!containerEl) return null;
    injectStyles();

    const base = (assetBase || "../assets").replace(/\/+$/, "") + "/kitty_rig/";
    containerEl.innerHTML = "";

    const stage = document.createElement("div");
    stage.className = "hk-stage";
    stage.dataset.mood = "idle";
    stage.dataset.blink = "open";

    const bodyGroup = document.createElement("div");
    bodyGroup.className = "hk-body-group";

    const bodyImg = createLayer(base + "body.png", "hk-body");
    const halfImg = createLayer(base + "eyes_half.png", "hk-eye-ov hk-eyes-half");
    const closedImg = createLayer(base + "eyes_closed.png", "hk-eye-ov hk-eyes-closed");
    const happyImg = createLayer(base + "eyes_happy.png", "hk-eye-ov hk-eyes-happy");
    const blushImg = createLayer(base + "blush.png", "hk-blush");
    const handImg = createLayer(base + "hand_wave.png", "hk-hand");

    bodyGroup.append(
      bodyImg,
      blushImg,
      halfImg,
      closedImg,
      happyImg,
      handImg
    );
    stage.appendChild(bodyGroup);
    containerEl.appendChild(stage);

    let mood = "idle";
    let talking = false;
    let activeAudio = null;
    let activeCurve = "";
    let speechStartMs = 0;

    let startTime = performance.now();
    let smoothEnergy = 0;
    let curWaveAmp = 0;
    let rafId = 0;

    let blinkTimers = [];
    let nextBlinkTimeout = 0;

    function clearBlinkTimers() {
      blinkTimers.forEach((id) => clearTimeout(id));
      blinkTimers = [];
      if (nextBlinkTimeout) clearTimeout(nextBlinkTimeout);
    }

    function scheduleBlink() {
      clearTimeout(nextBlinkTimeout);
      const delay = 2600 + Math.random() * 2300;
      nextBlinkTimeout = setTimeout(() => {
        if (mood === "celebrate") {
          scheduleBlink();
          return;
        }
        const doDouble = Math.random() < 0.22;
        const seq = [
          [0, "half"],
          [45, "closed"],
          [130, "half"],
          [175, "open"],
        ];
        if (doDouble) {
          seq.push(
            [270, "half"],
            [315, "closed"],
            [390, "half"],
            [435, "open"]
          );
        }
        seq.forEach(([ms, state]) => {
          blinkTimers.push(
            setTimeout(() => {
              stage.dataset.blink = state;
            }, ms)
          );
        });
        blinkTimers.push(setTimeout(scheduleBlink, doDouble ? 520 : 260));
      }, delay);
    }

    function computeSpeechEnergy(now) {
      if (!talking) return 0;
      if (activeAudio && activeCurve) {
        const t = Math.max(0, activeAudio.currentTime || 0);
        const idx = Math.floor(t * 20);
        if (idx < activeCurve.length) {
          return (parseInt(activeCurve[idx], 10) || 0) / 3;
        }
        return 0;
      }
      const dt = (now - speechStartMs) / 1000;
      const env = Math.sin(dt * 11.2) * 0.45 + Math.sin(dt * 18.7) * 0.3 + 0.4;
      return Math.max(0, Math.min(1, env));
    }

    function tick(now) {
      const t = (now - startTime) / 1000;
      const targetEnergy = computeSpeechEnergy(now);
      smoothEnergy += (targetEnergy - smoothEnergy) * 0.16;

      // Hello Kitty stays authentically mouthless: show rhythmic nod + warm rosy blush while speaking
      if (mood !== "celebrate") {
        blushImg.style.opacity = talking ? (0.35 + smoothEnergy * 0.5).toFixed(2) : "0";
      } else {
        blushImg.style.opacity = "";
      }

      // Gentle breathing
      const breathPhase = (t * Math.PI * 2) / 4.0;
      const breathY = Math.sin(breathPhase) * -1.3;
      const breathRot = Math.sin(breathPhase * 0.5) * 0.55;
      const breathSy = 1 + Math.sin(breathPhase) * 0.011;
      const breathSx = 1 - Math.sin(breathPhase) * 0.005;

      // Expressive speech nod & tilt
      const nodLift = -smoothEnergy * 2.5;
      const nodTilt = smoothEnergy * Math.sin(t * 6.2) * 1.45;

      // Joyful bounce on celebrate
      const celebRot = mood === "celebrate" ? Math.sin(t * 4.2) * 2.1 : 0;
      const celebLift = mood === "celebrate" ? -Math.abs(Math.sin(t * 4.2)) * 2.5 : 0;

      const totalY = (breathY + nodLift + celebLift).toFixed(2);
      const totalRot = (breathRot + nodTilt + celebRot).toFixed(2);
      bodyGroup.style.transform = `translateY(${totalY}px) rotate(${totalRot}deg) scale(${breathSx.toFixed(4)}, ${breathSy.toFixed(4)})`;

      // Smooth shoulder-pivoted arm wave kept cleanly within -4.0deg..+4.8deg
      const targetWave = mood === "waving" || mood === "celebrate" ? 1 : 0;
      curWaveAmp += (targetWave - curWaveAmp) * 0.08;
      const waveAngle =
        curWaveAmp * (0.4 + Math.sin(t * 5.2) * 4.2) +
        (1 - curWaveAmp) * (Math.sin(t * 1.7) * 1.3 + smoothEnergy * 1.9);
      handImg.style.transform = `rotate(${waveAngle.toFixed(2)}deg)`;

      rafId = requestAnimationFrame(tick);
    }

    scheduleBlink();
    rafId = requestAnimationFrame(tick);

    return {
      setMood(nextMood) {
        mood = nextMood || "idle";
        stage.dataset.mood = mood;
      },
      attachAudio(audioEl, clipKey) {
        activeAudio = audioEl || null;
        const map = window.LIPSYNC_DATA || {};
        activeCurve = clipKey && map[clipKey] ? map[clipKey] : "";
        talking = true;
        speechStartMs = performance.now();
      },
      detachAudio() {
        talking = false;
        activeAudio = null;
        activeCurve = "";
      },
      destroy() {
        cancelAnimationFrame(rafId);
        clearBlinkTimers();
      },
    };
  };
})();
