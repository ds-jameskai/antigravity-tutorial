(function () {
  "use strict";

  const STORAGE_KEY = "hellokitty_ai_academy_v1";

  const COURSE_STAGES = [
    {
      id: "stage1",
      badge: "第一階段",
      name: "架構思維與上下文工程",
      emoji: "🧭",
      tagline: "建立模型調度、配額控管與專案記憶邊界的高效基礎",
      accent: "#e11d48",
      bg: "linear-gradient(135deg, #fff1f2 0%, #ffffff 100%)",
    },
    {
      id: "stage2",
      badge: "第二階段",
      name: "職場資料管線與高品質輸出",
      emoji: "📊",
      tagline: "非結構化萃取、地端 Diff 稽核、BI 看板與公版精準套版",
      accent: "#2563eb",
      bg: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
    },
    {
      id: "stage3",
      badge: "第三階段",
      name: "客製化大腦與跨系統串聯",
      emoji: "⚡",
      tagline: "分層 GEMINI.md 預算控制、/learn Skill 開發與 MCP 安全整合",
      accent: "#d97706",
      bg: "linear-gradient(135deg, #fffbeb 0%, #ffffff 100%)",
    },
    {
      id: "stage4",
      badge: "第四階段",
      name: "多代理編排與生產級治理",
      emoji: "🛡️",
      tagline: "Spec-Driven 開發、多子代理並行驗收與企業級資安護欄",
      accent: "#0f766e",
      bg: "linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%)",
    },
  ];

  const COURSE_EPISODES = [
    {
      id: "ep01",
      num: 1,
      code: "EP01",
      stage: "stage1",
      icon: "🎛️",
      title: "模型階層調度、雙池配額策略與本機權限邊界",
      shortTitle: "模型分層與權限治理",
      duration: "7 分鐘",
      summary:
        "實戰調度 Hydrogen / Carbon / Neon / Orchestrator / Claude 五大主力模型、看懂 5hr 與每週雙池配額，並精準拿捏「請求審閱 / Auto / Turbo」安全邊界。",
      output: "個人工作區模型與權限決策矩陣（範本_模型與權限決策矩陣.md）",
      challengeCount: 4,
      href: "EP01_模型分層與權限治理/ep01_動畫預覽.html",
    },
    {
      id: "ep02",
      num: 2,
      code: "EP02",
      stage: "stage1",
      icon: "🧠",
      title: "專案架構與 Context Engineering：讓 AI 一次讀懂業務脈絡",
      shortTitle: "Context 工程與架構",
      duration: "8 分鐘",
      summary:
        "將專案資料夾設計成高信噪比的長期記憶邊界，建立 00_Inbox → Specs → Data → Outputs 目錄與索引，避開上下文污染與爆 Token 陷阱。",
      output: "跨部門混亂專案重構與上下文總索引",
      challengeCount: 4,
      href: "EP02_Context工程與專案架構/ep02_動畫預覽.html",
    },
    {
      id: "ep03",
      num: 3,
      code: "EP03",
      stage: "stage2",
      icon: "🎙️",
      title: "非結構化情報萃取管線：會議錄音、PDF 合約與截圖白板",
      shortTitle: "非結構化情報萃取",
      duration: "9 分鐘",
      summary:
        "設計帶明確 Schema 與「禁止腦補」約束的萃取指令，把錄音檔、截圖與多頁文件整理為含決議、Owner 與 Deadline 的行動追蹤檔。",
      output: "4 合 1 會議素材包轉換為標準 PM 週報與行動清單",
      challengeCount: 4,
      href: "EP03_非結構化情報萃取/ep03_動畫預覽.html",
    },
    {
      id: "ep04",
      num: 4,
      code: "EP04",
      stage: "stage2",
      icon: "📈",
      title: "Excel / Sheets 資料處理、API 地端 Diff 與互動 BI 儀表板",
      shortTitle: "資料 Diff 與 BI 看板",
      duration: "10 分鐘",
      summary:
        "掌握為何雲端 API 須透過「地端快照＋Diff 演算法」精準抓出欄位異動，並將清理後的數據產出成可篩選匯出的單檔互動 BI 看板。",
      output: "跨期報表欄位 Diff 稽核報告 ＋ 單檔互動式業績看板 HTML",
      challengeCount: 4,
      href: "EP04_資料Diff與BI儀表板/ep04_動畫預覽.html",
    },
    {
      id: "ep05",
      num: 5,
      code: "EP05",
      stage: "stage2",
      icon: "🎨",
      title: "顧問級 HTML 簡報轉 PDF 與企業公版 Word / PPT 精準套版",
      shortTitle: "HTML 簡報與公版套版",
      duration: "9 分鐘",
      summary:
        "落實「講稿 MD → 高視覺層級 HTML 簡報 → PDF」流程，並示範用 Python 腳本保留公司正式 Word/PPT 頁首頁尾與框線自動填值。",
      output: "6 頁提案 HTML 簡報 ＋ 自動套版正式 .docx 結案報告",
      challengeCount: 4,
      href: "EP05_HTML簡報與公版套版/ep05_動畫預覽.html",
    },
    {
      id: "ep06",
      num: 6,
      code: "EP06",
      stage: "stage3",
      icon: "📜",
      title: "規則分層實戰：GEMINI.md 全域守則 vs 專案契約與預算管理",
      shortTitle: "GEMINI.md 規則分層",
      duration: "8 分鐘",
      summary:
        "搞懂目錄向上繼承與自動去重、單檔 24 KB 與 20,000 tokens 預算邊界，寫出精簡高命中率的團隊常駐契約。",
      output: "精煉可複用的團隊專案 GEMINI.md 契約範本",
      challengeCount: 4,
      href: "EP06_GEMINI規則分層與預算/ep06_動畫預覽.html",
    },
    {
      id: "ep07",
      num: 7,
      code: "EP07",
      stage: "stage3",
      icon: "⚡",
      title: "把重複工作封裝成可攜技能：/learn 與標準化 SKILL.md 開發",
      shortTitle: "SKILL.md 技能開發",
      duration: "9 分鐘",
      summary:
        "實作 Progressive Disclosure 架構（SKILL.md ＋ references/ ＋ scripts/），精雕 description 觸發條件並用 /learn 沉澱可跨專案復用技能。",
      output: "週報與會議紀錄標準化可攜 Skill 套件",
      challengeCount: 4,
      href: "EP07_SKILL技能封裝與learn/ep07_動畫預覽.html",
    },
    {
      id: "ep08",
      num: 8,
      code: "EP08",
      stage: "stage3",
      icon: "🧩",
      title: "外掛 Plugins 與 MCP 串接：打通 Gmail、Google Calendar 與 Drive",
      shortTitle: "Plugins 與 MCP 串接",
      duration: "9 分鐘",
      summary:
        "建立「先讀摘要 → 檢查日曆衝突 → 草稿預覽（Draft First）→ 人工核准再執行」的跨系統高安全性串接流。",
      output: "會議邀約衝突盤點與 Gmail 回覆草稿自動生成流",
      challengeCount: 4,
      href: "EP08_Plugins與MCP安全串接/ep08_動畫預覽.html",
    },
    {
      id: "ep09",
      num: 9,
      code: "EP09",
      stage: "stage4",
      icon: "🧬",
      title: "Spec-Driven 開發微工具與多子代理（Subagents）並行分工",
      shortTitle: "Spec 與多子代理協作",
      duration: "10 分鐘",
      summary:
        "以先定 Spec 再實作避免返工，並拆解複雜研究與驗證任務派發給多路獨立子代理並行執行、交叉比對不污染主對話。",
      output: "3 路子代理並行分析三份部門報告與綜合異常簡報",
      challengeCount: 4,
      href: "EP09_Spec驅動與多子代理協作/ep09_動畫預覽.html",
    },
    {
      id: "ep10",
      num: 10,
      code: "EP10",
      stage: "stage4",
      icon: "🔐",
      title: "自動化排程（/schedule）、生產機只讀護欄與資安稽核",
      shortTitle: "排程治理與只讀安全",
      duration: "9 分鐘",
      summary:
        "掌握本機排程管理、SSH / K8s / 正式資料庫強制 Read-Only 原則、憑證隔離防洩漏，以及區分「實測證據 vs AI 推測」驗收標準。",
      output: "每日晨間資訊彙整自動化 ＋ 生產環境資安檢查表",
      challengeCount: 4,
      href: "EP10_排程治理與企業資安稽核/ep10_動畫預覽.html",
    },
  ];

  function defaultState() {
    return {
      voice: "hsiaochen",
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
      // Ignore storage failures
    }
  }

  const CourseProgress = {
    getVoice() {
      return loadState().voice || "hsiaochen";
    },
    setVoice(voiceId) {
      const st = loadState();
      st.voice = voiceId || "hsiaochen";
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
    getChecks(epId, count = 4) {
      const st = loadState();
      const arr = Array.isArray(st.checks[epId]) ? st.checks[epId] : [];
      return Array.from({ length: count }, (_, i) => !!arr[i]);
    },
    setCheck(epId, idx, done, count = 4) {
      const st = loadState();
      const arr = Array.isArray(st.checks[epId]) ? st.checks[epId].slice(0, count) : [];
      while (arr.length < count) arr.push(false);
      arr[idx] = !!done;
      st.checks[epId] = arr;
      saveState(st);
      return arr;
    },
    toggleCheck(epId, idx, count = 4) {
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
        if (cnt >= ep.challengeCount) completedEps++;
      }
      const firstUnfinished = openEps.find((ep) => this.getEpStatus(ep.id) !== "done");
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
    if (document.getElementById("course-hub-adv-styles")) return;
    const style = document.createElement("style");
    style.id = "course-hub-adv-styles";
    style.textContent = `
      .ctrl-nav-link {
        display: inline-flex; align-items: center; gap: 0.2cqw;
        background: rgba(255,255,255,0.12); color: #fff; text-decoration: none;
        padding: 0.3cqw 0.56cqw; border-radius: 999px;
        font-size: 0.82cqw; font-weight: 700; white-space: nowrap;
        transition: background 0.15s;
      }
      .ctrl-nav-link:hover { background: rgba(255,255,255,0.24); }
      .ctrl-nav-link.map-link { background: rgba(225, 29, 72, 0.55); }
      .ctrl-nav-link.map-link:hover { background: rgba(225, 29, 72, 0.8); }
      .ctrl-sep {
        width: 1px; height: 1.05cqw; background: rgba(255,255,255,0.28);
        margin: 0 0.08cqw; flex-shrink: 0;
      }
      .chal-head-row {
        display: flex; align-items: center; justify-content: space-between; gap: 0.8cqw; flex-wrap: wrap;
      }
      .chal-prog-pill {
        display: inline-flex; align-items: center; gap: 0.35cqw;
        background: #fff1f2; color: #9f1239; border: 1.5px solid #fda4af;
        padding: 0.24cqw 0.75cqw; border-radius: 999px; font-size: 0.92cqw; font-weight: 800;
        transition: all 0.25s ease;
      }
      .chal-prog-pill.all-done {
        background: #dcfce7; color: #166534; border-color: #4ade80;
        box-shadow: 0 4px 12px rgba(34, 197, 94, 0.2);
      }
      .ep-cta-row {
        grid-column: 1 / -1; width: 100%;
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
      .ep-cta-btn.primary { background: #e11d48; color: #fff; box-shadow: 0 8px 20px rgba(225, 29, 72, 0.28); }
      .ep-cta-btn.secondary { background: #ffffff; color: #9f1239; border: 2px solid #fecdd3; }
      .ep-cta-btn.muted { background: #f1f5f9; color: #64748b; border: 1.5px dashed #cbd5e1; cursor: default; }
      .ep-cta-btn.muted:hover { transform: none; }
      .badge-toast {
        position: absolute; top: 8.8%; left: 50%; transform: translateX(-50%) translateY(-16px) scale(0.92);
        z-index: 70; background: linear-gradient(135deg, #fff1f2, #ffe4e6);
        border: 2.5px solid #fb7185; color: #9f1239;
        padding: 0.65cqw 1.4cqw; border-radius: 999px;
        font-size: 1.12cqw; font-weight: 900;
        box-shadow: 0 14px 32px rgba(225, 29, 72, 0.24);
        opacity: 0; pointer-events: none;
        transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        white-space: nowrap;
      }
      .badge-toast.show { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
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
    const ep = (epIdx >= 0 ? COURSE_EPISODES[epIdx] : null) || { code: epId.toUpperCase(), challengeCount: 4 };
    CourseProgress.setLastEp(epId);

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
      if (epIdx > 0 && COURSE_EPISODES[epIdx - 1].href) {
        const prevEp = COURSE_EPISODES[epIdx - 1];
        frag.appendChild(makeLink(`../${prevEp.href}`, `◀ ${prevEp.code}`));
      }
      frag.appendChild(makeLink("../index.html", "🗺️ 進階學習地圖", "map-link"));
      if (epIdx >= 0 && epIdx < COURSE_EPISODES.length - 1 && COURSE_EPISODES[epIdx + 1].href) {
        const nextEp = COURSE_EPISODES[epIdx + 1];
        frag.appendChild(makeLink(`../${nextEp.href}`, `${nextEp.code} ▶`));
      }
      frag.appendChild(makeSep());
      controls.insertBefore(frag, controls.firstChild);
    }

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
            ? `🎀 ${ep.code} 實戰達標 (${doneCount}/${count})`
            : `實戰檢核 ${doneCount} / ${count}`;
        }
        if (celebrateIfJustCompleted && !prevDone && allDone) {
          if (rig && typeof rig.setMood === "function") rig.setMood("celebrate");
          showToast(`🎀 太棒了！你已完成進階版 ${ep.code} 全部實戰檢核！`);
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
