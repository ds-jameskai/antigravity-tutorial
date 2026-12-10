(function () {
  "use strict";

  window.initEpisodePlayer = function initEpisodePlayer(cfg) {
    const epId = cfg.epId;
    const SCENES = cfg.scenes || [];
    const onResetScene = cfg.onResetScene || function () {};
    const onAfterHook = cfg.onReady || function () {};

    let curScene = 0;
    let playing = false;
    let timers = [];
    let runToken = 0;
    let activeAudio = null;

    const $ = (id) => document.getElementById(id);
    const sceneEls = [...document.querySelectorAll(".scene")];
    const stageHost = $("hangyodonStage") || $("mascotStage");
    const rigBase = cfg.assetsBase || "../../assets";
    const rig =
      cfg.mascot === "hellokitty" && window.createHelloKittyRig
        ? window.createHelloKittyRig(stageHost, rigBase)
        : window.createHangyodonRig(stageHost, rigBase);
    const courseBar = window.initEpisodeCourseBar
      ? window.initEpisodeCourseBar(epId, rig)
      : null;

    // 氣泡背景
    (function makeBubbles() {
      const box = $("bubbles");
      if (!box) return;
      for (let i = 0; i < 14; i++) {
        const b = document.createElement("div");
        b.className = "bubble";
        const size = 1.1 + (i % 5) * 0.65;
        b.style.cssText = `width:${size}cqw;height:${size}cqw;left:${(i * 6.9 + 3) % 95}%;animation-duration:${7 + (i % 6) * 2}s;animation-delay:${-(i * 1.1)}s;`;
        box.appendChild(b);
      }
    })();

    const dotsBox = $("dots");
    SCENES.forEach((_, idx) => {
      const b = document.createElement("button");
      b.className = "s-dot" + (idx === 0 ? " active" : "");
      b.textContent = idx + 1;
      b.onclick = () => goScene(idx, playing, true);
      dotsBox.appendChild(b);
    });

    function stopAudio() {
      $("mascotDock").classList.remove("talking");
      if (rig) rig.detachAudio();
      if (activeAudio) {
        activeAudio.onplay = null;
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.src = "";
        activeAudio = null;
      }
    }

    function clearRun() {
      runToken++;
      timers.forEach((t) => clearTimeout(t));
      timers = [];
      stopAudio();
    }

    function later(fn, ms) {
      const id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    }

    function spot(winSel, elSel, spotId, callId, label, posCss) {
      const win = document.querySelector(winSel), el = document.querySelector(elSel);
      const sp = $(spotId.replace(/^#/, "")), callout = $(callId.replace(/^#/, ""));
      if (!win || !el || !sp) return;
      const wr = win.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      sp.style.left = ((er.left - wr.left) / wr.width * 100 - 0.6) + "%";
      sp.style.top = ((er.top - wr.top) / wr.height * 100 - 1.2) + "%";
      sp.style.width = (er.width / wr.width * 100 + 1.2) + "%";
      sp.style.height = (er.height / wr.height * 100 + 2.4) + "%";
      sp.classList.add("show");
      if (callout) {
        callout.textContent = label;
        callout.setAttribute("style", posCss);
        callout.classList.add("show");
      }
    }

    function runBeat(sceneIdx, beatIdx, token, autoContinue, allowSound) {
      if (token !== runToken) return;
      const sc = SCENES[sceneIdx];
      const beat = sc.beats[beatIdx];
      if (!beat) return;

      $("subtitleBar").textContent = beat.text;
      if (beat.fn) beat.fn({ token, later, spot, rig, $, getCurScene: () => curScene });

      const advance = () => {
        if (token !== runToken) return;
        if (beatIdx + 1 < sc.beats.length) {
          runBeat(sceneIdx, beatIdx + 1, token, autoContinue, allowSound);
        } else if (autoContinue && playing) {
          if (sceneIdx + 1 < SCENES.length) {
            later(() => goScene(sceneIdx + 1, true, allowSound), 400);
          } else {
            togglePlay(false);
          }
        }
      };

      const voiceId = $("voiceSelect").value;
      if (allowSound && voiceId !== "mute") {
        stopAudio();
        const audio = new Audio(`audio/${voiceId}/s${sceneIdx}_b${beatIdx}.mp3`);
        activeAudio = audio;
        let done = false;
        const finishOnce = (pauseMs) => {
          if (done || token !== runToken) return;
          done = true;
          stopAudio();
          if (autoContinue || beatIdx + 1 < sc.beats.length) {
            later(advance, pauseMs);
          }
        };
        audio.onplay = () => {
          if (token === runToken) {
            $("mascotDock").classList.add("talking");
            if (rig) rig.attachAudio(audio, `${voiceId}/s${sceneIdx}_b${beatIdx}`);
          }
        };
        audio.onended = () => finishOnce(beatIdx + 1 < sc.beats.length ? 550 : 850);
        audio.onerror = () => {
          if (token !== runToken) return;
          $("mascotDock").classList.remove("talking");
          if (rig) rig.detachAudio();
          if (autoContinue || beatIdx + 1 < sc.beats.length) later(advance, beat.ms || 4800);
        };
        audio.play().catch(() => {
          if (token !== runToken) return;
          $("mascotDock").classList.remove("talking");
          if (rig) rig.detachAudio();
          $("mascotTip").textContent = "🔊 瀏覽器暫時靜音，點畫面任意處立刻開啟語音！";
          unlockAudioOnce();
          if (autoContinue || beatIdx + 1 < sc.beats.length) later(advance, beat.ms || 4800);
        });
      } else {
        if (autoContinue || beatIdx + 1 < sc.beats.length) {
          later(advance, beat.ms || 4800);
        }
      }
    }

    function goScene(idx, autoContinue = false, allowSound = true) {
      clearRun();
      curScene = (idx + SCENES.length) % SCENES.length;
      sceneEls.forEach((s, i) => {
        const active = i === curScene;
        s.classList.toggle("active", active);
        s.querySelectorAll("video").forEach((v) => {
          if (active) { v.currentTime = 0; v.play().catch(() => {}); }
          else { v.pause(); }
        });
      });
      [...dotsBox.children].forEach((d, i) => d.classList.toggle("active", i === curScene));
      onResetScene(curScene, { $, rig, clearRun });

      const sc = SCENES[curScene];
      const dock = $("mascotDock");
      dock.classList.toggle("waving", !!sc.waving);
      dock.classList.toggle("celebrate", !!sc.celebrate);
      if (rig) rig.setMood(sc.celebrate ? "celebrate" : sc.waving ? "waving" : "idle");
      $("mascotTip").textContent = sc.tip;
      if (courseBar && curScene === SCENES.length - 1) courseBar.markWatched();

      runBeat(curScene, 0, runToken, autoContinue, allowSound);
    }

    function togglePlay(force) {
      playing = typeof force === "boolean" ? force : !playing;
      $("btnPlay").textContent = playing ? "⏸ 暫停播放" : "▶ 自動播放";
      $("btnPlay").classList.toggle("on", playing);
      if (playing) goScene(curScene, true, true);
      else clearRun();
    }

    // 共用複製按鈕（支援一顆或多顆 data-copy-target）
    function copyText(txt, btn, origLabel) {
      const done = () => {
        btn.textContent = "✅ 已複製！去 Antigravity 按 ⌘V 貼上";
        setTimeout(() => { btn.textContent = origLabel; }, 2500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(() => fallbackCopy(txt, done));
      } else {
        fallbackCopy(txt, done);
      }
    }
    function fallbackCopy(txt, cb) {
      const ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      document.body.removeChild(ta);
      cb();
    }

    const copyBtn = $("btnCopyPrompt");
    if (copyBtn && $("promptText")) {
      const orig = copyBtn.textContent;
      copyBtn.onclick = () => copyText($("promptText").textContent.trim(), copyBtn, orig);
    }
    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      const target = $(btn.dataset.copyTarget);
      if (!target) return;
      const orig = btn.textContent;
      btn.onclick = () => copyText(target.textContent.trim(), btn, orig);
    });

    const ansBtn = $("btnToggleAns");
    if (ansBtn && $("ansDrawer")) {
      ansBtn.onclick = () => {
        const open = $("ansDrawer").classList.toggle("open");
        ansBtn.textContent = open ? "🙈 先收起標準答案" : "🔍 點我看「標準答案」對照";
      };
    }

    let unlockAttached = false;
    function unlockAudioOnce() {
      if (unlockAttached) return;
      unlockAttached = true;
      const cleanup = () => {
        document.removeEventListener("pointerdown", onUnlock, true);
        document.removeEventListener("keydown", onUnlock, true);
        unlockAttached = false;
      };
      const onUnlock = (e) => {
        cleanup();
        if (e && e.target && e.target.closest && e.target.closest("#btnPlay, #voiceSelect, .s-dot, .ctrl-nav-link")) return;
        if (e && e.type === "keydown" && (e.code === "Space" || e.code === "ArrowLeft" || e.code === "ArrowRight")) return;
        if (playing) goScene(curScene, true, true);
      };
      document.addEventListener("pointerdown", onUnlock, true);
      document.addEventListener("keydown", onUnlock, true);
    }

    if ($("btnPrev")) $("btnPrev").onclick = () => goScene(curScene - 1, playing, true);
    if ($("btnNext")) $("btnNext").onclick = () => goScene(curScene + 1, playing, true);
    $("btnPlay").onclick = () => togglePlay();
    $("voiceSelect").onchange = () => {
      if ($("voiceSelect").value === "mute") stopAudio();
      else goScene(curScene, playing, true);
    };

    const toggleHud = () => {
      const hidden = $("controls").classList.toggle("hidden");
      const btn = $("hudToggle");
      btn.classList.toggle("is-hidden", hidden);
      btn.textContent = hidden ? "⚙" : "✕";
      btn.title = hidden ? "顯示控制列 (H)" : "隱藏控制列 (H)";
    };
    $("hudToggle").onclick = toggleHud;

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") { e.preventDefault(); togglePlay(); }
      else if (e.code === "ArrowRight") goScene(curScene + 1, playing, true);
      else if (e.code === "ArrowLeft") goScene(curScene - 1, playing, true);
      else if (e.key === "h" || e.key === "H") toggleHud();
    });

    onAfterHook({ $, rig, later, spot, goScene, getRunToken: () => runToken, getCurScene: () => curScene });
    togglePlay(true);
  };
})();
