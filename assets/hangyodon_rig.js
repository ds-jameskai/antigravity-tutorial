(function () {
  "use strict";

  const STYLE_ID = "hangyodon-rig-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .hgy-stage {
        position: relative;
        width: 100%;
        height: 100%;
        aspect-ratio: 840 / 940;
        user-select: none;
        pointer-events: none;
      }
      .hgy-body-group {
        position: relative;
        width: 100%;
        height: 100%;
        transform-origin: 50% 94%;
        will-change: transform;
      }
      .hgy-layer {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        pointer-events: none;
      }
      .hgy-pupils {
        transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
        will-change: transform;
      }
      .hgy-hand {
        transform-origin: 30.5% 59.6%;
        will-change: transform;
      }
      .hgy-eye-ov,
      .hgy-mouth-ov {
        opacity: 0;
      }
      .hgy-stage[data-blink="half"] .hgy-eyes-half { opacity: 1; }
      .hgy-stage[data-blink="closed"] .hgy-eyes-closed { opacity: 1; }
      .hgy-stage[data-mood="celebrate"] .hgy-eyes-happy { opacity: 1; }
      .hgy-stage[data-mood="celebrate"] .hgy-pupils,
      .hgy-stage[data-mood="celebrate"] .hgy-eyes-half,
      .hgy-stage[data-mood="celebrate"] .hgy-eyes-closed { opacity: 0; }

      .hgy-stage[data-mouth="1"] .hgy-mouth-1 { opacity: 1; }
      .hgy-stage[data-mouth="2"] .hgy-mouth-2 { opacity: 1; }
      .hgy-stage[data-mouth="3"] .hgy-mouth-3 { opacity: 1; }
    `;
    document.head.appendChild(style);
  }

  function createLayer(src, cls) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.draggable = false;
    img.className = "hgy-layer " + cls;
    return img;
  }

  window.createHangyodonRig = function createHangyodonRig(containerEl, assetBase) {
    if (!containerEl) return null;
    injectStyles();

    const base = (assetBase || "../assets").replace(/\/+$/, "") + "/rig/";
    containerEl.innerHTML = "";

    const stage = document.createElement("div");
    stage.className = "hgy-stage";
    stage.dataset.mood = "idle";
    stage.dataset.blink = "open";
    stage.dataset.mouth = "0";

    const bodyGroup = document.createElement("div");
    bodyGroup.className = "hgy-body-group";

    const bodyImg = createLayer(base + "body.png", "hgy-body");
    const pupilsImg = createLayer(base + "pupils.png", "hgy-pupils");
    const halfImg = createLayer(base + "eyes_half.png", "hgy-eye-ov hgy-eyes-half");
    const closedImg = createLayer(base + "eyes_closed.png", "hgy-eye-ov hgy-eyes-closed");
    const happyImg = createLayer(base + "eyes_happy.png", "hgy-eye-ov hgy-eyes-happy");
    const mouth1Img = createLayer(base + "mouth_1.png", "hgy-mouth-ov hgy-mouth-1");
    const mouth2Img = createLayer(base + "mouth_2.png", "hgy-mouth-ov hgy-mouth-2");
    const mouth3Img = createLayer(base + "mouth_3.png", "hgy-mouth-ov hgy-mouth-3");
    const handImg = createLayer(base + "hand_wave.png", "hgy-hand");

    bodyGroup.append(
      bodyImg,
      pupilsImg,
      halfImg,
      closedImg,
      happyImg,
      mouth1Img,
      mouth2Img,
      mouth3Img,
      handImg
    );
    stage.appendChild(bodyGroup);
    containerEl.appendChild(stage);

    let mood = "idle";
    let talking = false;
    let activeAudio = null;
    let activeCurve = "";
    let speechStartMs = 0;

    // Continuous smooth motion state
    let startTime = performance.now();
    let smoothEnergy = 0;
    let curWaveAmp = 0;
    let rafId = 0;

    // Blink & gaze timers
    let blinkTimers = [];
    let nextBlinkTimeout = 0;
    let nextGazeTimeout = 0;

    function clearBlinkTimers() {
      blinkTimers.forEach((id) => clearTimeout(id));
      blinkTimers = [];
      if (nextBlinkTimeout) clearTimeout(nextBlinkTimeout);
    }

    function scheduleBlink() {
      clearTimeout(nextBlinkTimeout);
      const delay = 2500 + Math.random() * 2300;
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

    function scheduleGaze() {
      clearTimeout(nextGazeTimeout);
      const delay = talking ? 1600 + Math.random() * 1400 : 2400 + Math.random() * 2200;
      nextGazeTimeout = setTimeout(() => {
        if (mood === "celebrate") {
          pupilsImg.style.transform = "translate(0px, 0px)";
        } else if (talking) {
          // Gently glance between viewer and Antigravity UI on the right
          const r = Math.random();
          if (r < 0.45) pupilsImg.style.transform = "translate(3.2px, -1px)";
          else if (r < 0.72) pupilsImg.style.transform = "translate(1.8px, 0.5px)";
          else pupilsImg.style.transform = "translate(0px, 0px)";
        } else {
          const r = Math.random();
          if (r < 0.28) pupilsImg.style.transform = "translate(2.5px, -0.5px)";
          else if (r < 0.48) pupilsImg.style.transform = "translate(-1.8px, 0px)";
          else pupilsImg.style.transform = "translate(0px, 0px)";
        }
        scheduleGaze();
      }, delay);
    }

    function computeMouthFrame(now) {
      if (!talking) return 0;
      if (activeAudio && activeCurve) {
        const t = Math.max(0, activeAudio.currentTime || 0);
        const idx = Math.floor(t * 20);
        if (idx < activeCurve.length) {
          return parseInt(activeCurve[idx], 10) || 0;
        }
        return 0;
      }
      // Subtle fallback syllable cadence if curve is absent
      const dt = (now - speechStartMs) / 1000;
      const env = Math.sin(dt * 11.5) * 0.5 + Math.sin(dt * 19.3) * 0.35 + 0.45;
      if (env < 0.25) return 0;
      if (env < 0.55) return 1;
      if (env < 0.88) return 2;
      return 3;
    }

    function tick(now) {
      const t = (now - startTime) / 1000;
      const mouthIdx = computeMouthFrame(now);
      const mStr = String(mouthIdx);
      if (stage.dataset.mouth !== mStr) {
        stage.dataset.mouth = mStr;
      }

      // Smooth speech energy (0..1) drives tiny organic head nod/lift rather than rigid squash
      const targetEnergy = talking ? mouthIdx / 3 : 0;
      smoothEnergy += (targetEnergy - smoothEnergy) * 0.16;

      // Calm organic breathing
      const breathPhase = (t * Math.PI * 2) / 3.8;
      const breathY = Math.sin(breathPhase) * -1.4;
      const breathRot = Math.sin(breathPhase * 0.5) * 0.65;
      const breathSy = 1 + Math.sin(breathPhase) * 0.012;
      const breathSx = 1 - Math.sin(breathPhase) * 0.006;

      // Voice-driven soft nod & lift
      const nodLift = -smoothEnergy * 2.2;
      const nodTilt = smoothEnergy * Math.sin(t * 6.4) * 1.15;

      // Gentle happy sway when celebrating
      const celebRot = mood === "celebrate" ? Math.sin(t * 4.2) * 2.0 : 0;
      const celebLift = mood === "celebrate" ? -Math.abs(Math.sin(t * 4.2)) * 2.4 : 0;

      const totalY = (breathY + nodLift + celebLift).toFixed(2);
      const totalRot = (breathRot + nodTilt + celebRot).toFixed(2);
      bodyGroup.style.transform = `translateY(${totalY}px) rotate(${totalRot}deg) scale(${breathSx.toFixed(4)}, ${breathSy.toFixed(4)})`;

      // Independent hand wave (kept within -4.5deg..+8.5deg so wrist joint remains seamless)
      const targetWave = mood === "waving" || mood === "celebrate" ? 1 : 0;
      curWaveAmp += (targetWave - curWaveAmp) * 0.08;
      const waveAngle =
        curWaveAmp * (1.8 + Math.sin(t * 5.4) * 6.2) +
        (1 - curWaveAmp) * (Math.sin(t * 1.65) * 1.4 + smoothEnergy * 1.6);
      handImg.style.transform = `rotate(${waveAngle.toFixed(2)}deg)`;

      rafId = requestAnimationFrame(tick);
    }

    scheduleBlink();
    scheduleGaze();
    rafId = requestAnimationFrame(tick);

    return {
      setMood(nextMood) {
        mood = nextMood || "idle";
        stage.dataset.mood = mood;
        if (mood === "celebrate") {
          pupilsImg.style.transform = "translate(0px, 0px)";
        }
      },
      attachAudio(audioEl, clipKey) {
        activeAudio = audioEl || null;
        const map = window.LIPSYNC_DATA || {};
        activeCurve = clipKey && map[clipKey] ? map[clipKey] : "";
        talking = true;
        speechStartMs = performance.now();
        pupilsImg.style.transform = "translate(2.5px, -0.8px)";
      },
      detachAudio() {
        talking = false;
        activeAudio = null;
        activeCurve = "";
        stage.dataset.mouth = "0";
        pupilsImg.style.transform = "translate(0px, 0px)";
      },
      destroy() {
        cancelAnimationFrame(rafId);
        clearBlinkTimers();
        clearTimeout(nextGazeTimeout);
      },
    };
  };
})();
