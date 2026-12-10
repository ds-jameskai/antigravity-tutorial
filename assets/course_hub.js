(function () {
  "use strict";

  const STORAGE_KEY = "hangyodon_ai_academy_v1";

  const COURSE_STAGES = [
    {
      id: "stage1",
      badge: "第一站",
      name: "破冰新手島",
      emoji: "🏝️",
      tagline: "先看懂畫面、玩起來覺得超酷！",
      accent: "#2c9c97",
      bg: "linear-gradient(135deg, #e8faf9 0%, #f7fffe 100%)",
    },
    {
      id: "stage2",
      badge: "第二站",
      name: "課業實戰灣",
      emoji: "📚",
      tagline: "解決日常的筆記、錯題與考前練習",
      accent: "#f0627d",
      bg: "linear-gradient(135deg, #fff1f4 0%, #fffaf7 100%)",
    },
    {
      id: "stage3",
      badge: "第三站",
      name: "超能力珊瑚礁",
      emoji: "⚡",
      tagline: "讓 AI 記住你的習慣，還能串聯日曆跟簡報！",
      accent: "#d97706",
      bg: "linear-gradient(135deg, #fffbeb 0%, #fffdf7 100%)",
    },
    {
      id: "stage4",
      badge: "第四站",
      name: "大師星空海",
      emoji: "🌟",
      tagline: "影分身分工＋自動化小秘書＋AI 安全守則",
      accent: "#2563eb",
      bg: "linear-gradient(135deg, #eff6ff 0%, #f8fbff 100%)",
    },
  ];

  const COURSE_EPISODES = [
    {
      id: "ep01",
      num: 1,
      code: "EP01",
      stage: "stage1",
      icon: "🎁",
      title: "開箱你的 AI 讀書基地",
      shortTitle: "開箱 Antigravity 介面",
      duration: "5 分鐘",
      summary: "分清楚「網頁 AI」跟「Mac 上的 Antigravity」差別，5 分鐘摸熟知識工作版 5 大位置！",
      output: "打開真實 App 找出 5 個關鍵位置，並送出你的第一句自我介紹",
      challengeCount: 3,
      href: "EP01_開箱Antigravity介面/ep01_動畫預覽.html",
    },
    {
      id: "ep02",
      num: 2,
      code: "EP02",
      stage: "stage1",
      icon: "🎒",
      title: "10 秒整理亂七八糟的書包資料夾",
      shortTitle: "10 秒整理書包",
      duration: "8 分鐘",
      summary: "從複製練習檔、建立專案或點＋加入資料夾，到看懂審閱視窗與對照標準答案，手把手帶你 10 秒收好 8 個雜亂檔案！",
      output: "國／英／數／生物／地理資料夾分類完成 ＋ 書包總目錄.md",
      challengeCount: 4,
      href: "EP02_10秒整理書包資料夾/ep02_動畫預覽.html",
    },
    {
      id: "ep03",
      num: 3,
      code: "EP03",
      stage: "stage1",
      icon: "🎮",
      title: "把英文單字變成「會發音的闖關遊戲」",
      shortTitle: "英文發音小遊戲",
      duration: "9 分鐘",
      summary: "學會「角色＋任務＋格式」魔法公式做出發音遊戲，並學會怎麼用瀏覽器打開 .html（別被右邊原始碼嚇到）！",
      output: "馬卡龍風 Unit 1 英文聽寫翻牌網頁小遊戲（附完整範例成品）",
      challengeCount: 4,
      href: "EP03_英文單字發音遊戲/ep03_動畫預覽.html",
    },
    {
      id: "ep04",
      num: 4,
      code: "EP04",
      stage: "stage2",
      icon: "📸",
      title: "專案與資料夾分類、看懂 .md、考卷課文錄音大整理",
      shortTitle: "數位書包與素材整理",
      duration: "9 分鐘",
      summary: "學會「1 學期 1 專案＋00_收件匣」分法、用閱讀器看漂亮 .md，把考卷、畫線課文與上課重點錄音一鍵歸檔！",
      output: "4 合 1 放學收件匣（筆記圖、課文、75 分考卷、地理錄音 MP3）全數轉成 .md",
      challengeCount: 4,
      href: "EP04_專案與md拍照筆記/ep04_動畫預覽.html",
    },
    {
      id: "ep05",
      num: 5,
      code: "EP05",
      stage: "stage2",
      icon: "🩺",
      title: "段考救星：AI 家教模式與專屬錯題本",
      shortTitle: "AI 家教與錯題本",
      duration: "8 分鐘",
      summary: "請 AI 當家教「先給提示不暴雷」，截圖數學方程式錯題，想通後自動收進錯題本！",
      output: "專屬《數學/錯題本.md》，記錄卡關原因與解法關鍵",
      challengeCount: 4,
      href: "EP05_AI家教與錯題本/ep05_動畫預覽.html",
    },
    {
      id: "ep06",
      num: 6,
      code: "EP06",
      stage: "stage2",
      icon: "📝",
      title: "專屬出題機：不超綱小考、變形題與素養題",
      shortTitle: "AI 不超綱出題機",
      duration: "8 分鐘",
      summary: "照課本範圍出題、錯題換數字再練一次，還能叫 AI 先用 Python 驗算才不會出錯題！",
      output: "考前 10 題客製化練功卷 ＋ 變形題即時批改",
      challengeCount: 4,
      href: "EP06_專屬出題機與驗算/ep06_動畫預覽.html",
    },
    {
      id: "ep07",
      num: 7,
      code: "EP07",
      stage: "stage3",
      icon: "🧠",
      title: "調教最懂你的家教：GEMINI.md 與 Skill",
      shortTitle: "GEMINI.md 與技能卡",
      duration: "8 分鐘",
      summary: "貼上常駐家教備忘錄 GEMINI.md，再用 /learn 存下「段考複習」Skill 技能卡，講白話就會自動感應啟動！",
      output: "個人專屬 GEMINI.md ＋ 自動感應觸發的段考複習 Skill",
      challengeCount: 4,
      href: "EP07_GEMINI設定與第一個Skill/ep07_動畫預覽.html",
    },
    {
      id: "ep08",
      num: 8,
      code: "EP08",
      stage: "stage3",
      icon: "📅",
      title: "幫 AI 裝「外掛」：建行事曆 ＋ 整理 Gmail",
      shortTitle: "串聯行事曆與 Gmail",
      duration: "7 分鐘",
      summary: "拍下學校發的段考日程表，讓 AI 直接幫你把考試時間和提醒排進 Google 行事曆！",
      output: "段考日程表一秒進 Google Calendar ＋ 老師通知信摘要",
      challengeCount: 4,
      href: "EP08_外掛接行事曆與Gmail/ep08_動畫預覽.html",
    },
    {
      id: "ep09",
      num: 9,
      code: "EP09",
      stage: "stage3",
      icon: "🎨",
      title: "報告與簡報美學：HTML 美化簡報 ＋ Word 範本",
      shortTitle: "高顏值簡報與範本",
      duration: "8 分鐘",
      summary: "先做漂亮 HTML 簡報在瀏覽器按 ⌘P 存 PDF，再把報告資料自動套進真實 Word 空白學習單範本（.docx）！",
      output: "5 頁台灣地理高質感簡報 ＋ 自動填好的真實 Word 學習單",
      challengeCount: 4,
      href: "EP09_高顏值簡報與範本套用/ep09_動畫預覽.html",
    },
    {
      id: "ep10",
      num: 10,
      code: "EP10",
      stage: "stage4",
      icon: "🐟",
      title: "影分身之術：子代理與背景任務複習三科",
      shortTitle: "子代理並行複習",
      duration: "7 分鐘",
      summary: "段考週同時派出 3 隻小魚分身去整理國文、英文、生物筆記，最後合體成總衝刺包！",
      output: "多代理同時分工完成的《三科段考總衝刺包.md》",
      challengeCount: 4,
      href: "EP10_影分身子代理複習三科/ep10_動畫預覽.html",
    },
    {
      id: "ep11",
      num: 11,
      code: "EP11",
      stage: "stage4",
      icon: "🛡️",
      title: "自動複習秘書 ＋ 聰明用 AI 的 4 個安全守則",
      shortTitle: "自動化與 AI 安全守則",
      duration: "7 分鐘",
      summary: "設定每週五自動整理本週錯題，並學會防幻覺、當教練不當槍手與保護隱私的 4 大守則！",
      output: "週五自動複習排程 ＋ 畢業頒獎「AI 小老師結業證書」",
      challengeCount: 4,
      href: "EP11_自動化秘書與AI安全守則/ep11_動畫預覽.html",
    },
    {
      id: "ep12",
      num: 12,
      code: "EP12",
      stage: "stage4",
      icon: "🎬",
      title: "終極實戰：搜題・組卷・抽考・圖解・週日排程",
      shortTitle: "搜題組卷圖解排程",
      duration: "10 分鐘",
      summary: "全套真實操作實拍：上網搜七年級重點 → 拆三件套 → 隨機抽考 → 不會就圖解教 → 每週日 09:00 自動每科出 5 題！",
      output: "四科搜題學習庫（教學/試題/詳解）＋ 互動圖解 HTML ＋ 週日 5 題排程",
      challengeCount: 5,
      href: "EP12_終極實戰_搜題組卷圖解排程/ep12_動畫預覽.html",
    },
  ];

  function defaultState() {
    return {
      voice: "yunxi",
      lastEp: "ep01",
      checks: {},
      watched: {},
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed || {});
    } catch (_) {
      return defaultState();
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {
      // Ignore storage failures under restricted browser modes
    }
  }

  const CourseProgress = {
    getVoice() {
      return loadState().voice || "yunxi";
    },
    setVoice(voiceId) {
      const st = loadState();
      st.voice = voiceId || "yunxi";
      saveState(st);
    },
    getLastEp() {
      return loadState().lastEp || "ep01";
    },
    setLastEp(epId) {
      const st = loadState();
      st.lastEp = epId;
      saveState(st);
    },
    getChecks(epId, count = 3) {
      const st = loadState();
      const arr = Array.isArray(st.checks[epId]) ? st.checks[epId] : [];
      return Array.from({ length: count }, (_, i) => !!arr[i]);
    },
    setCheck(epId, idx, done, count = 3) {
      const st = loadState();
      const arr = Array.isArray(st.checks[epId]) ? st.checks[epId].slice(0, count) : [];
      while (arr.length < count) arr.push(false);
      arr[idx] = !!done;
      st.checks[epId] = arr;
      saveState(st);
      return arr;
    },
    toggleCheck(epId, idx, count = 3) {
      const cur = this.getChecks(epId, count);
      return this.setCheck(epId, idx, !cur[idx], count);
    },
    markWatched(epId) {
      const st = loadState();
      st.watched[epId] = true;
      saveState(st);
    },
    isWatched(epId) {
      return !!loadState().watched[epId];
    },
    getEpStatus(epId) {
      const ep = COURSE_EPISODES.find((e) => e.id === epId);
      if (!ep || !ep.href) return "locked";
      const checks = this.getChecks(epId, ep.challengeCount);
      const doneCnt = checks.filter(Boolean).length;
      if (doneCnt >= ep.challengeCount) return "done";
      if (doneCnt > 0 || this.isWatched(epId)) return "in_progress";
      return "ready";
    },
    getSummary() {
      const openEps = COURSE_EPISODES.filter((e) => !!e.href);
      let completedEps = 0;
      let checkedChallenges = 0;
      let totalOpenChallenges = 0;
      let nextEp = openEps[0] || COURSE_EPISODES[0];

      for (const ep of openEps) {
        const checks = this.getChecks(ep.id, ep.challengeCount);
        const cnt = checks.filter(Boolean).length;
        checkedChallenges += cnt;
        totalOpenChallenges += ep.challengeCount;
        if (cnt >= ep.challengeCount) {
          completedEps++;
        } else if (nextEp === openEps[0] && completedEps > 0) {
          nextEp = ep;
        }
      }
      const firstUnfinished = openEps.find(
        (ep) => this.getEpStatus(ep.id) !== "done"
      );
      if (firstUnfinished) nextEp = firstUnfinished;
      else if (openEps.length) nextEp = openEps[openEps.length - 1];

      return {
        completedEps,
        openCount: openEps.length,
        totalCount: COURSE_EPISODES.length,
        checkedChallenges,
        totalOpenChallenges,
        nextEp,
      };
    },
    reset(keepVoice = true) {
      const voice = this.getVoice();
      const st = defaultState();
      if (keepVoice) st.voice = voice;
      saveState(st);
    },
  };

  function injectEpisodeStyles() {
    if (document.getElementById("course-hub-ep-styles")) return;
    const style = document.createElement("style");
    style.id = "course-hub-ep-styles";
    style.textContent = `
      .ep-nav-btn {
        display: inline-flex; align-items: center; gap: 0.28cqw;
        background: #eef9f8; color: #1d6f6b; border: 1.5px solid #b8ece9;
        padding: 0.14cqw 0.56cqw; border-radius: 999px;
        font-size: 0.88cqw; font-weight: 800; text-decoration: none;
        transition: transform 0.14s, background 0.14s;
      }
      .ep-nav-btn:hover { background: #2c9c97; color: #fff; border-color: #2c9c97; transform: translateY(-1px); }
      .ep-nav-sep { width: 1.5px; height: 1.1cqw; background: #d5eceb; margin: 0 0.1cqw; }

      .ctrl-nav-link {
        display: inline-flex; align-items: center; gap: 0.2cqw;
        background: rgba(255,255,255,0.12); color: #fff; text-decoration: none;
        padding: 0.3cqw 0.56cqw; border-radius: 999px;
        font-size: 0.82cqw; font-weight: 700; white-space: nowrap;
        transition: background 0.15s;
      }
      .ctrl-nav-link:hover { background: rgba(255,255,255,0.24); }
      .ctrl-nav-link.map-link { background: rgba(44, 156, 151, 0.38); }
      .ctrl-nav-link.map-link:hover { background: rgba(44, 156, 151, 0.6); }
      .ctrl-sep {
        width: 1px; height: 1.05cqw; background: rgba(255,255,255,0.28);
        margin: 0 0.08cqw; flex-shrink: 0;
      }

      .chal-head-row {
        display: flex; align-items: center; justify-content: space-between; gap: 0.8cqw; flex-wrap: wrap;
      }
      .chal-prog-pill {
        display: inline-flex; align-items: center; gap: 0.35cqw;
        background: #fef3c7; color: #92400e; border: 1.5px solid #fcd34d;
        padding: 0.24cqw 0.75cqw; border-radius: 999px; font-size: 0.92cqw; font-weight: 800;
        transition: all 0.25s ease;
      }
      .chal-prog-pill.all-done {
        background: #dcfce7; color: #166534; border-color: #4ade80;
        box-shadow: 0 4px 12px rgba(34, 197, 94, 0.2);
      }

      .ep-cta-row {
        grid-column: 1 / -1;
        width: 100%;
        display: flex; flex-wrap: nowrap; justify-content: space-between;
        gap: 0.8cqw; margin-top: 0.2cqw; align-items: center;
      }
      .ep-cta-btn {
        display: inline-flex; align-items: center; gap: 0.45cqw;
        padding: 0.58cqw 1.2cqw; border-radius: 999px; font-size: 1.02cqw; font-weight: 800;
        text-decoration: none; cursor: pointer; border: none; white-space: nowrap;
        transition: transform 0.15s, box-shadow 0.15s;
      }
      .ep-cta-btn:hover { transform: translateY(-2px); }
      .ep-cta-btn.primary {
        background: #f0627d; color: #fff;
        box-shadow: 0 8px 20px rgba(240, 98, 125, 0.32);
      }
      .ep-cta-btn.secondary {
        background: #ffffff; color: #1d6f6b; border: 2px solid #b8ece9;
      }
      .ep-cta-btn.muted {
        background: #f1f5f9; color: #64748b; border: 1.5px dashed #cbd5e1; cursor: default;
      }
      .ep-cta-btn.muted:hover { transform: none; }

      .badge-toast {
        position: absolute; top: 8.8%; left: 50%; transform: translateX(-50%) translateY(-16px) scale(0.92);
        z-index: 70; background: linear-gradient(135deg, #fffbeb, #fef3c7);
        border: 2.5px solid #fbbf24; color: #92400e;
        padding: 0.65cqw 1.4cqw; border-radius: 999px;
        font-size: 1.12cqw; font-weight: 900;
        box-shadow: 0 14px 32px rgba(217, 119, 6, 0.28);
        opacity: 0; pointer-events: none;
        transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        white-space: nowrap;
      }
      .badge-toast.show {
        opacity: 1; transform: translateX(-50%) translateY(0) scale(1);
      }
    `;
    document.head.appendChild(style);
  }

  function showToast(msg) {
    const shell = document.querySelector(".stage-shell") || document.body;
    let toast = shell.querySelector(".badge-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "badge-toast";
      shell.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => toast.classList.remove("show"), 3600);
  }

  function initEpisodeCourseBar(epId, rig) {
    injectEpisodeStyles();
    const epIdx = COURSE_EPISODES.findIndex((e) => e.id === epId);
    const ep = (epIdx >= 0 ? COURSE_EPISODES[epIdx] : null) || { code: epId.toUpperCase(), challengeCount: 3 };
    CourseProgress.setLastEp(epId);

    // 0. Prepend course navigation (學習地圖 | ◀ 上一集 | 下一集 ▶) into top-right #controls
    const controls = document.getElementById("controls");
    if (controls && !controls.querySelector(".ctrl-nav-link")) {
      const frag = document.createDocumentFragment();
      const makeSep = () => {
        const s = document.createElement("span");
        s.className = "ctrl-sep";
        return s;
      };
      const makeLink = (href, text, extraCls) => {
        const a = document.createElement("a");
        a.className = extraCls ? `ctrl-nav-link ${extraCls}` : "ctrl-nav-link";
        a.href = href;
        a.textContent = text;
        return a;
      };
      if (epIdx > 0) {
        const prevEp = COURSE_EPISODES[epIdx - 1];
        frag.appendChild(makeLink(`../${prevEp.href}`, `◀ ${prevEp.code}`));
      }
      frag.appendChild(makeLink("../index.html", "🗺️ 新手學習地圖", "map-link"));
      if (epIdx >= 0 && epIdx < COURSE_EPISODES.length - 1) {
        const nextEp = COURSE_EPISODES[epIdx + 1];
        frag.appendChild(makeLink(`../${nextEp.href}`, `${nextEp.code} ▶`));
      }
      frag.appendChild(makeSep());
      controls.insertBefore(frag, controls.firstChild);
    }

    // 1. Sync voice selector with saved preference
    const voiceSelect = document.getElementById("voiceSelect");
    if (voiceSelect) {
      const savedVoice = CourseProgress.getVoice();
      if ([...voiceSelect.options].some((o) => o.value === savedVoice)) {
        voiceSelect.value = savedVoice;
      }
      voiceSelect.addEventListener("change", () => {
        if (voiceSelect.value !== "mute") {
          CourseProgress.setVoice(voiceSelect.value);
        }
      });
    }

    // 2. Bind persistent challenge checkboxes inside .challenge-card
    const card = document.querySelector(".challenge-card");
    if (card) {
      const heading = card.querySelector("h3");
      let progPill = card.querySelector(".chal-prog-pill");
      if (heading && !progPill) {
        const row = document.createElement("div");
        row.className = "chal-head-row";
        heading.parentNode.insertBefore(row, heading);
        row.appendChild(heading);
        progPill = document.createElement("span");
        progPill.className = "chal-prog-pill";
        row.appendChild(progPill);
      }

      const items = [...card.querySelectorAll(".chk-item")];
      const count = items.length || ep.challengeCount;

      const syncUI = (celebrateIfJustCompleted, prevDone) => {
        const arr = CourseProgress.getChecks(epId, count);
        let doneCount = 0;
        items.forEach((el, idx) => {
          const isDone = !!arr[idx];
          if (isDone) doneCount++;
          el.classList.toggle("done", isDone);
        });
        const allDone = doneCount >= count && count > 0;
        if (progPill) {
          progPill.classList.toggle("all-done", allDone);
          progPill.textContent = allDone
            ? `🏆 ${ep.code} 挑戰全破 (${doneCount}/${count})`
            : `挑戰進度 ${doneCount} / ${count}`;
        }
        if (celebrateIfJustCompleted && !prevDone && allDone) {
          if (rig && typeof rig.setMood === "function") rig.setMood("celebrate");
          showToast(`🎉 太棒了！你已獲得 ${ep.code} 破關徽章，進度已自動存檔！`);
        }
      };

      items.forEach((el, idx) => {
        el.removeAttribute("onclick");
        el.addEventListener("click", () => {
          const before = CourseProgress.getChecks(epId, count).filter(Boolean).length >= count;
          CourseProgress.toggleCheck(epId, idx, count);
          syncUI(true, before);
        });
      });

      syncUI(false, false);
    }

    return {
      markWatched() {
        CourseProgress.markWatched(epId);
      },
    };
  }

  window.COURSE_STAGES = COURSE_STAGES;
  window.COURSE_EPISODES = COURSE_EPISODES;
  window.CourseProgress = CourseProgress;
  window.initEpisodeCourseBar = initEpisodeCourseBar;
})();
