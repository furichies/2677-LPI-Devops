/*
 * Simulador LPI DevOps Tools Engineer 701-200
 * Interfaz, modos, cronómetro, estadísticas y repaso de fallos.
 * Los bancos de preguntas viven en questions-701.js … questions-704.js.
 */
"use strict";

const SECTION_META = {
  "701.1": { exam: "701", title: "Desarrollo de software moderno", weight: 6 },
  "701.2": { exam: "701", title: "Componentes y plataformas estándar", weight: 3 },
  "701.3": { exam: "701", title: "Gestión de código fuente", weight: 6 },
  "701.4": { exam: "701", title: "Integración y entrega continuas", weight: 3 },
  "701.5": { exam: "701", title: "Composición, licencias y código abierto", weight: 2 },
  "702.1": { exam: "702", title: "Gestión de contenedores", weight: 5 },
  "702.2": { exam: "702", title: "Orquestación de contenedores", weight: 3 },
  "702.3": { exam: "702", title: "Creación de imágenes de contenedores", weight: 5 },
  "703.1": { exam: "703", title: "Arquitectura y uso de Kubernetes", weight: 4 },
  "703.2": { exam: "703", title: "Operaciones básicas de Kubernetes", weight: 7 },
  "703.3": { exam: "703", title: "Gestión de paquetes de Kubernetes", weight: 2 },
  "704.1": { exam: "704", title: "Seguridad nativa de la nube", weight: 4 },
  "704.2": { exam: "704", title: "Monitoreo con Prometheus", weight: 6 },
  "704.3": { exam: "704", title: "Gestión y análisis de registros", weight: 2 },
  "704.4": { exam: "704", title: "Seguimiento (tracing)", weight: 2 },
};

function safeBank(name) {
  return typeof window[name] !== "undefined" && Array.isArray(window[name]) ? window[name] : [];
}

const EXAM_BANKS = {
  all: {
    label: "701-200",
    short: "Examen completo",
    full: "LPI DevOps Tools Engineer · Temas 701-704",
    cert: "DevOps 701-200",
    get: () => [...safeBank("questions_701"), ...safeBank("questions_702"), ...safeBank("questions_703"), ...safeBank("questions_704")],
  },
  "701": { label: "701", short: "Tema 701", full: "701 · Ingeniería de software", cert: "DevOps 701", get: () => safeBank("questions_701") },
  "702": { label: "702", short: "Tema 702", full: "702 · Contenedores de aplicaciones", cert: "DevOps 702", get: () => safeBank("questions_702") },
  "703": { label: "703", short: "Tema 703", full: "703 · Kubernetes", cert: "DevOps 703", get: () => safeBank("questions_703") },
  "704": { label: "704", short: "Tema 704", full: "704 · Seguridad y observabilidad", cert: "DevOps 704", get: () => safeBank("questions_704") },
};
const EXAM_ORDER = ["all", "701", "702", "703", "704"];

const STATE_KEY = "devops701_state_v1";
const STATS_KEY = "devops701_stats_v1";
const WRONG_KEY = "devops701_wrong_v1";
const PREF_KEY = "devops701_prefs_v1";
const PASS_SCORE = 70;

const MODE_LABEL = { test: "Examen", reduced: "Reducido", practice: "Práctica", custom: "Personalizado", retry: "Repaso de fallos" };

/* ---------- utilidades ---------- */

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code class="bg-slate-100 border border-slate-200 rounded px-1 py-0.5 text-[.88em]">$1</code>')
    .replace(/\n/g, "<br>");
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalizeText(s) {
  return String(s == null ? "" : s)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^["'`]+|["'`]+$/g, "");
}

function textAnswers(q) {
  if (Array.isArray(q.answer_text)) return q.answer_text;
  if (Array.isArray(q.answers)) return q.answers;
  return q.answer_text == null ? [] : [q.answer_text];
}

function isCorrect(q, ans) {
  if (!q) return false;
  if (q.type === "text") {
    if (ans == null || String(ans).trim() === "") return false;
    return textAnswers(q).some((a) => normalizeText(a) === normalizeText(ans));
  }
  if (q.type === "multiple") {
    if (!Array.isArray(ans)) return false;
    const a = [...ans].map(Number).sort((x, y) => x - y);
    const b = [...q.correct].map(Number).sort((x, y) => x - y);
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }
  return Number(ans) === Number(q.correct);
}

function isBlank(q, ans) {
  if (ans == null) return true;
  if (q.type === "text") return String(ans).trim() === "";
  if (q.type === "multiple") return !Array.isArray(ans) || ans.length === 0;
  return ans === "";
}

function correctLabel(q) {
  if (q.type === "text") {
    const a = textAnswers(q);
    return a.length ? a.join(" / ") : "—";
  }
  const idx = q.type === "multiple" ? q.correct : [q.correct];
  return idx
    .slice()
    .sort((x, y) => x - y)
    .map((i) => `${String.fromCharCode(65 + Number(i))}) ${q.options[i]}`)
    .join(" · ");
}

function userLabel(q, ans) {
  if (isBlank(q, ans)) return "Sin responder";
  if (q.type === "text") return String(ans);
  const idx = q.type === "multiple" ? ans : [ans];
  return idx
    .slice()
    .sort((x, y) => x - y)
    .map((i) => `${String.fromCharCode(65 + Number(i))}) ${q.options[i]}`)
    .join(" · ");
}

function sectionName(topic) {
  const m = SECTION_META[topic];
  return m ? `${topic} · ${m.title}` : topic || "General";
}

function formatClock(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

function formatDuration(seconds) {
  if (!isFinite(seconds) || seconds <= 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m} min ${s} s` : `${s} s`;
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn("No se pudo guardar en localStorage", e);
  }
}

/* ---------- reparto ponderado ---------- */

function weightedCounts(n, entries) {
  const totalWeight = entries.reduce((a, e) => a + e.weight, 0) || 1;
  const quotas = entries.map((e) => ({ ...e, exact: (n * e.weight) / totalWeight }));
  const counts = quotas.map((e) => Math.min(e.size, Math.floor(e.exact)));
  let assigned = counts.reduce((a, b) => a + b, 0);
  const order = quotas
    .map((e, i) => ({ i, frac: e.exact - Math.floor(e.exact) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  let guard = 0;
  while (assigned < n && guard++ < 500) {
    let progressed = false;
    for (const o of order) {
      if (assigned >= n) break;
      if (counts[o.i] < quotas[o.i].size) {
        counts[o.i]++;
        assigned++;
        progressed = true;
      }
    }
    if (!progressed) break;
  }
  return counts;
}

function sampleWeighted(pool, n) {
  if (n >= pool.length) return shuffle(pool);
  const groups = {};
  pool.forEach((q) => {
    const key = q.topic && SECTION_META[q.topic] ? q.topic : "otros";
    (groups[key] = groups[key] || []).push(q);
  });
  const entries = Object.keys(groups).map((key) => ({
    key,
    weight: SECTION_META[key] ? SECTION_META[key].weight : 1,
    size: groups[key].length,
  }));
  const counts = weightedCounts(n, entries);
  const picked = [];
  entries.forEach((e, i) => {
    picked.push(...shuffle(groups[e.key]).slice(0, counts[i]));
  });
  // relleno de seguridad si el reparto se quedó corto
  if (picked.length < n) {
    const used = new Set(picked.map((q) => q.id));
    picked.push(...shuffle(pool.filter((q) => !used.has(q.id))).slice(0, n - picked.length));
  }
  return shuffle(picked).slice(0, n);
}

/* ---------- aplicación ---------- */

class TestApplication {
  constructor() {
    this.selectedExam = "all";
    this.questions = [];
    this.current = 0;
    this.answers = [];
    this.marked = [];
    this.mode = "test";
    this.started = false;
    this.completed = false;
    this.results = null;
    this.deadline = null;
    this.startedAt = null;
    this.timerEnabled = true;
    this.tickHandle = null;
    this.reviewFilterWrong = false;
    this.lastSavedAt = 0;

    this.cacheElements();
    this.loadPrefs();
    this.renderExamSelector();
    this.renderWeightBars();
    this.bindEvents();
    this.applyExam(this.selectedExam, false);
    this.updateTotals();
    this.refreshWrongCount();
    this.checkSavedState();
  }

  cacheElements() {
    this.homeView = document.getElementById("homeView");
    this.testInterface = document.getElementById("testInterface");
    this.resultsInterface = document.getElementById("resultsInterface");
    this.reviewInterface = document.getElementById("reviewInterface");
    this.timerToggle = document.getElementById("timerToggle");
    this.timerBox = document.getElementById("timerBox");
    this.timerText = document.getElementById("timerText");
    this.examBadge = document.getElementById("examBadge");
    this.testModeBadge = document.getElementById("testModeBadge");
    this.currentSpan = document.getElementById("currentQuestion");
    this.totalSpan = document.getElementById("totalQuestions");
    this.answeredSpan = document.getElementById("answeredCount");
    this.progressBar = document.getElementById("progressBar");
    this.questionSection = document.getElementById("questionSection");
    this.questionType = document.getElementById("questionType");
    this.questionText = document.getElementById("questionText");
    this.optionsContainer = document.getElementById("optionsContainer");
    this.explanation = document.getElementById("explanation");
    this.prevBtn = document.getElementById("prevBtn");
    this.nextBtn = document.getElementById("nextBtn");
    this.markBtn = document.getElementById("markBtn");
    this.palettePanel = document.getElementById("palettePanel");
    this.paletteGrid = document.getElementById("paletteGrid");
    this.resumeBanner = document.getElementById("resumeBanner");
    this.resumeDetail = document.getElementById("resumeDetail");
    this.resultsTitle = document.getElementById("resultsTitle");
    this.resultsSubtitle = document.getElementById("resultsSubtitle");
    this.scoreRing = document.getElementById("scoreRing");
    this.finalScore = document.getElementById("finalScore");
    this.correctSpan = document.getElementById("correctAnswers");
    this.incorrectSpan = document.getElementById("incorrectAnswers");
    this.blankSpan = document.getElementById("blankAnswers");
    this.verdict = document.getElementById("verdict");
    this.timeSpent = document.getElementById("timeSpent");
    this.sectionBreakdown = document.getElementById("sectionBreakdown");
    this.reviewContainer = document.getElementById("reviewContainer");
  }

  loadPrefs() {
    const prefs = loadJSON(PREF_KEY, {});
    this.timerEnabled = prefs.timerEnabled !== false;
    if (prefs.lastExam && EXAM_BANKS[prefs.lastExam]) this.selectedExam = prefs.lastExam;
    this.timerToggle.checked = this.timerEnabled;
  }

  savePrefs() {
    saveJSON(PREF_KEY, { timerEnabled: this.timerEnabled, lastExam: this.selectedExam });
  }

  pool() {
    return EXAM_BANKS[this.selectedExam].get();
  }

  updateTotals() {
    const total = EXAM_BANKS.all.get().length;
    const el = document.getElementById("totalQuestionsText");
    if (el) el.textContent = total;
    const card = document.getElementById("totalQuestionsCard");
    if (card) card.textContent = Math.min(60, this.pool().length) || 60;
  }

  renderExamSelector() {
    const box = document.getElementById("examSelector");
    box.innerHTML = "";
    EXAM_ORDER.forEach((key) => {
      const cfg = EXAM_BANKS[key];
      const n = cfg.get().length;
      const b = document.createElement("button");
      b.type = "button";
      b.className =
        "exam-pill text-left border-2 border-slate-200 bg-white rounded-xl p-3.5" +
        (key === this.selectedExam ? " active" : "");
      b.dataset.exam = key;
      b.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-base">${esc(cfg.label)}</span><span class="exam-count text-[11px] font-bold bg-slate-100 text-slate-600 rounded px-2 py-0.5">${n}</span></div>
        <div class="text-[13px] font-semibold mt-0.5">${esc(cfg.short)}</div>
        <div class="exam-sub text-[11px] text-slate-500 leading-tight mt-0.5">${key === "all" ? "Todos los temas" : esc(cfg.full.split("·")[1] || "")}</div>`;
      b.addEventListener("click", () => this.applyExam(key, true));
      box.appendChild(b);
    });
  }

  renderWeightBars() {
    const box = document.getElementById("weightBars");
    if (!box) return;
    box.innerHTML = "";
    ["701", "702", "703", "704"].forEach((exam) => {
      const rows = Object.entries(SECTION_META).filter(([, m]) => m.exam === exam);
      const total = rows.reduce((a, [, m]) => a + m.weight, 0);
      const wrap = document.createElement("div");
      wrap.innerHTML = `<div class="flex justify-between text-[11px] text-slate-400 mb-1"><span class="font-semibold text-slate-300">Tema ${exam}</span><span>${total} preguntas</span></div>
        <div class="flex gap-1 h-3 rounded overflow-hidden bg-slate-800">${rows
          .map(([code, m]) => `<div title="${esc(code + " · " + m.title)}: ${m.weight}" style="flex:${m.weight}" class="bg-gradient-to-r from-cyan-500 to-violet-500"></div>`)
          .join("")}</div>`;
      box.appendChild(wrap);
    });
  }

  applyExam(key, reset) {
    this.selectedExam = key;
    document.querySelectorAll(".exam-pill").forEach((el) => el.classList.toggle("active", el.dataset.exam === key));
    const cfg = EXAM_BANKS[key];
    const n = cfg.get().length;
    const fullN = key === "all" ? 60 : n;
    document.getElementById("totalQuestionsCard").textContent = fullN;
    document.getElementById("durationCard").textContent = "90 min";
    document.getElementById("certCard").textContent = cfg.cert;
    document.getElementById("examHint").textContent =
      key === "all"
        ? `Banco completo: ${n} preguntas. El simulacro de 60 respeta los pesos oficiales (701: 20 · 702: 13 · 703: 13 · 704: 14).`
        : `Tema ${key}: ${n} preguntas en el banco. El examen completo de este tema usa las ${n}.`;
    document.getElementById("modeHint").textContent =
      key === "all"
        ? "Simulacro completo de 60 preguntas con cronómetro de 90 minutos."
        : `Simulacro del tema ${key}: ${n} preguntas · ${Math.round(n * 1.5)} min.`;
    document.getElementById("fullModeDesc").textContent = `${fullN} preguntas · ${Math.round(fullN * 1.5)} min`;
    this.updateTotals();
    this.savePrefs();
    if (reset) {
      if (this.started) this.saveState(true);
      this.goHome();
      this.refreshWrongCount();
    }
  }

  bindEvents() {
    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        if (mode === "custom") this.showCustomModal();
        else this.startTest(mode);
      });
    });

    this.timerToggle.addEventListener("change", (e) => {
      this.timerEnabled = e.target.checked;
      this.savePrefs();
    });

    this.prevBtn.addEventListener("click", () => this.navigate(-1));
    this.nextBtn.addEventListener("click", () => {
      if (this.current >= this.questions.length - 1) this.finishTest(false);
      else this.navigate(1);
    });
    this.markBtn.addEventListener("click", () => this.toggleMark());
    document.getElementById("paletteToggle").addEventListener("click", () => this.togglePalette());
    document.getElementById("abortBtn").addEventListener("click", () => this.abortTest());
    document.querySelectorAll("[data-nav='home']").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        if (this.started) this.saveState(true);
        this.goHome();
      })
    );

    document.getElementById("reviewAnswers").addEventListener("click", () => this.showReview(false));
    document.getElementById("reviewOnlyWrong").addEventListener("click", () => this.showReview(true));
    document.getElementById("backToResults").addEventListener("click", () => this.showResults());
    document.getElementById("restartTest").addEventListener("click", () => this.goHome());
    document.getElementById("retryWrongResults").addEventListener("click", () => this.startRetry());
    document.getElementById("retryBtn").addEventListener("click", () => this.startRetry());
    document.getElementById("resumeBtn").addEventListener("click", () => this.resumeSaved());
    document.getElementById("discardBtn").addEventListener("click", () => this.discardSaved());

    document.addEventListener("keydown", (e) => this.onKey(e));
  }

  onKey(e) {
    if (!this.started || this.testInterface.classList.contains("hidden")) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      if (e.key === "Enter" && e.target.id === "textAnswer") {
        e.preventDefault();
        if (this.mode === "practice") this.applyPracticeFeedback();
        else this.navigate(1);
      }
      return;
    }
    if (e.key === "ArrowRight") { e.preventDefault(); if (this.current < this.questions.length - 1) this.navigate(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); if (this.current > 0) this.navigate(-1); }
    else if (e.key.toLowerCase() === "m") { e.preventDefault(); this.toggleMark(); }
    else if (/^[1-9]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      const q = this.questions[this.current];
      if (q && q.options && idx < q.options.length) {
        e.preventDefault();
        if (q.type === "multiple") this.toggleMulti(idx);
        else this.selectSingle(idx);
      }
    }
  }

  /* ----- ciclo de vida del test ----- */

  startTest(mode, customCount) {
    const pool = this.pool();
    if (!pool.length) {
      alert("No se ha cargado el banco de preguntas. Comprueba que los ficheros questions-*.js existen.");
      return;
    }
    this.mode = mode;
    const fullN = this.selectedExam === "all" ? 60 : pool.length;
    let n;
    if (mode === "test") n = fullN;
    else if (mode === "reduced") n = Math.min(30, pool.length);
    else if (mode === "practice") n = Math.min(20, pool.length);
    else if (mode === "custom") n = Math.min(Math.max(1, customCount || 20), pool.length);
    else n = Math.min(20, pool.length);

    this.questions = mode === "test" && this.selectedExam !== "all" ? shuffle(pool) : sampleWeighted(pool, n);
    if (!this.questions.length) this.questions = shuffle(pool).slice(0, n);
    this.answers = new Array(this.questions.length).fill(null);
    this.marked = [];
    this.current = 0;
    this.started = true;
    this.completed = false;
    this.results = null;
    this.reviewFilterWrong = false;
    this.startedAt = Date.now();
    const timerOn = this.timerEnabled && mode !== "practice";
    this.deadline = timerOn ? this.startedAt + this.questions.length * 90 * 1000 : null;
    this.showOnly("test");
    this.startTimer();
    this.renderTestHeader();
    this.loadQuestion();
    this.saveState(true);
  }

  startRetry() {
    const wrong = loadJSON(WRONG_KEY, {});
    const ids = Object.keys(wrong).map(Number);
    const all = EXAM_BANKS.all.get();
    const pool = all.filter((q) => ids.includes(Number(q.id)));
    if (!pool.length) {
      alert("Todavía no hay fallos guardados. Completa un test y los fallos aparecerán aquí.");
      return;
    }
    this.mode = "retry";
    this.questions = shuffle(pool).slice(0, 60);
    this.answers = new Array(this.questions.length).fill(null);
    this.marked = [];
    this.current = 0;
    this.started = true;
    this.completed = false;
    this.results = null;
    this.reviewFilterWrong = false;
    this.startedAt = Date.now();
    this.deadline = this.timerEnabled ? this.startedAt + this.questions.length * 90 * 1000 : null;
    this.showOnly("test");
    this.startTimer();
    this.renderTestHeader();
    this.loadQuestion();
    this.saveState(true);
  }

  showOnly(view) {
    const map = { home: "homeView", test: "testInterface", results: "resultsInterface", review: "reviewInterface" };
    Object.values(map).forEach((id) => document.getElementById(id).classList.add("hidden"));
    document.getElementById(map[view]).classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  goHome() {
    this.started = false;
    this.completed = false;
    this.stopTimer();
    this.showOnly("home");
    this.updateTotals();
    this.refreshWrongCount();
    this.checkSavedState();
  }

  abortTest() {
    if (!confirm("¿Salir del test? El progreso se guarda y podrás continuarlo después.")) return;
    this.saveState(true);
    this.started = false;
    this.stopTimer();
    this.showOnly("home");
    this.checkSavedState();
  }

  renderTestHeader() {
    const cfg = EXAM_BANKS[this.selectedExam];
    this.examBadge.textContent = this.mode === "retry" ? "REPASO" : cfg.label;
    this.testModeBadge.textContent = MODE_LABEL[this.mode] || "Test";
    this.totalSpan.textContent = this.questions.length;
    this.timerBox.classList.toggle("hidden", !this.deadline);
    this.timerBox.classList.toggle("inline-flex", !!this.deadline);
    this.updateProgress();
    this.renderPalette();
  }

  loadQuestion() {
    const q = this.questions[this.current];
    if (!q) return;
    const sec = SECTION_META[q.topic];
    this.questionSection.textContent = sec ? `${q.topic} · ${sec.title}` : q.topic || "General";
    this.questionType.textContent =
      q.type === "multiple" ? `Selección múltiple · elige ${q.correct.length}` : q.type === "text" ? "Respuesta escrita" : "Respuesta única";
    this.currentSpan.textContent = this.current + 1;
    this.questionText.innerHTML = fmt(q.question);
    this.optionsContainer.innerHTML = "";
    this.hideExplanation();

    if (q.type === "text") {
      const wrap = document.createElement("div");
      wrap.innerHTML = `<input id="textAnswer" type="text" autocomplete="off" spellcheck="false" placeholder="Escribe el comando, fichero o valor…" class="w-full px-4 py-3 border-2 border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-600 focus:border-cyan-600 text-lg" value="${esc(this.answers[this.current] || "")}">
        ${this.mode === "practice" ? '<button id="checkTextBtn" class="mt-3 bg-cyan-700 text-white px-5 py-2 rounded-lg font-semibold hover:bg-cyan-800">Comprobar</button>' : '<p class="text-xs text-slate-500 mt-2">Se corrige al finalizar. No distingue mayúsculas ni espacios sobrantes.</p>'}`;
      this.optionsContainer.appendChild(wrap);
      const input = wrap.querySelector("#textAnswer");
      input.addEventListener("input", (e) => {
        this.answers[this.current] = e.target.value;
        this.updateProgress();
        this.renderPalette();
        this.saveState();
      });
      const chk = wrap.querySelector("#checkTextBtn");
      if (chk) chk.addEventListener("click", () => this.applyPracticeFeedback());
      setTimeout(() => input.focus(), 60);
    } else {
      const current = this.answers[this.current];
      (q.options || []).forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const selected = q.type === "multiple" ? Array.isArray(current) && current.includes(idx) : current === idx;
        btn.className = "option-button w-full text-left p-3.5 sm:p-4 rounded-xl border-2 border-slate-200 bg-white flex items-start gap-3" + (selected ? " selected" : "");
        btn.innerHTML = `<span class="option-key">${String.fromCharCode(65 + idx)}</span><span class="pt-0.5">${fmt(opt)}</span>`;
        btn.addEventListener("click", () => (q.type === "multiple" ? this.toggleMulti(idx) : this.selectSingle(idx)));
        this.optionsContainer.appendChild(btn);
      });
      if (this.mode === "practice") {
        const check = document.createElement("button");
        check.type = "button";
        check.id = "checkMultiBtn";
        check.className = "mt-4 bg-cyan-700 text-white px-5 py-2 rounded-lg font-semibold hover:bg-cyan-800";
        check.textContent = "Comprobar selección";
        check.addEventListener("click", () => this.applyPracticeFeedback());
        this.optionsContainer.appendChild(check);
      }
    }

    this.prevBtn.disabled = this.current === 0;
    const last = this.current === this.questions.length - 1;
    this.nextBtn.innerHTML = last ? "Finalizar ✓" : "Siguiente →";
    this.updateMarkButton();
    this.updateProgress();
    this.renderPalette();
  }

  selectSingle(idx) {
    this.answers[this.current] = idx;
    const buttons = this.optionsContainer.querySelectorAll(".option-button");
    buttons.forEach((b, i) => b.classList.toggle("selected", i === idx));
    this.updateProgress();
    this.renderPalette();
    this.saveState();
    if (this.mode === "practice") this.applyPracticeFeedback();
  }

  toggleMulti(idx) {
    let cur = this.answers[this.current];
    if (!Array.isArray(cur)) cur = [];
    cur = cur.includes(idx) ? cur.filter((x) => x !== idx) : [...cur, idx];
    this.answers[this.current] = cur;
    const buttons = this.optionsContainer.querySelectorAll(".option-button");
    buttons.forEach((b, i) => {
      b.classList.toggle("selected", cur.includes(i));
      b.classList.remove("correct", "incorrect");
    });
    this.updateProgress();
    this.renderPalette();
    this.saveState();
    if (this.mode === "practice") this.hideExplanation();
  }

  applyPracticeFeedback(silent) {
    const q = this.questions[this.current];
    const ans = this.answers[this.current];
    if (q.type === "multiple" && (!Array.isArray(ans) || ans.length !== q.correct.length)) {
      const n = Array.isArray(ans) ? ans.length : 0;
      this.explanation.className = "mt-6 p-4 rounded-xl border bg-amber-50 border-amber-200";
      this.explanation.innerHTML = `<p class="font-bold text-amber-800 mb-1">Selección incompleta</p>
        <p class="text-sm text-slate-700">Has marcado ${n} de ${q.correct.length} opciones. Marca exactamente ${q.correct.length} y vuelve a comprobar.</p>`;
      this.explanation.classList.remove("hidden");
      return;
    }
    if (q.type === "text") {
      const input = document.getElementById("textAnswer");
      if (input) {
        const ok = isCorrect(q, ans);
        input.style.borderColor = ok ? "#059669" : "#dc2626";
        input.style.background = ok ? "#ecfdf5" : "#fef2f2";
      }
    } else {
      const buttons = this.optionsContainer.querySelectorAll(".option-button");
      buttons.forEach((b, idx) => {
        b.classList.remove("correct", "incorrect");
        const good = q.type === "multiple" ? q.correct.includes(idx) : idx === q.correct;
        const chosen = q.type === "multiple" ? Array.isArray(ans) && ans.includes(idx) : ans === idx;
        if (good) b.classList.add("correct");
        else if (chosen) b.classList.add("incorrect");
      });
    }
    this.showExplanation(q, isCorrect(q, ans), silent);
  }

  showExplanation(q, ok, silent) {
    this.explanation.className =
      "mt-6 p-4 rounded-xl border " + (ok ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200");
    this.explanation.innerHTML = `<p class="font-bold ${ok ? "text-emerald-800" : "text-rose-800"} mb-1">${ok ? "✓ Correcto" : "✗ Respuesta incorrecta"}</p>
      <p class="text-sm text-slate-700 mb-1"><strong>Correcta:</strong> ${fmt(correctLabel(q))}</p>
      <p class="text-sm text-slate-700">${fmt(q.explanation || "")}</p>`;
    this.explanation.classList.remove("hidden");
    if (!silent) this.explanation.classList.add("fade-in");
  }

  hideExplanation() {
    this.explanation.classList.add("hidden");
    this.explanation.innerHTML = "";
  }

  navigate(delta) {
    const next = this.current + delta;
    if (next < 0 || next >= this.questions.length) return;
    this.current = next;
    this.loadQuestion();
    this.saveState();
    this.updateProgress();
  }

  jumpTo(i) {
    if (i < 0 || i >= this.questions.length) return;
    this.current = i;
    this.loadQuestion();
  }

  toggleMark() {
    const i = this.marked.indexOf(this.current);
    if (i >= 0) this.marked.splice(i, 1);
    else this.marked.push(this.current);
    this.updateMarkButton();
    this.renderPalette();
    this.saveState();
  }

  updateMarkButton() {
    const marked = this.marked.includes(this.current);
    this.markBtn.innerHTML = marked ? "⚑ Desmarcar" : "⚑ Marcar";
    this.markBtn.classList.toggle("bg-amber-500", marked);
    this.markBtn.classList.toggle("text-white", marked);
    this.markBtn.classList.toggle("bg-amber-50", !marked);
    this.markBtn.classList.toggle("text-amber-800", !marked);
  }

  updateProgress() {
    const total = Math.max(1, this.questions.length);
    const answered = this.questions.filter((q, i) => !isBlank(q, this.answers[i])).length;
    this.answeredSpan.textContent = answered;
    const word = document.getElementById("answeredWord");
    if (word) word.textContent = answered === 1 ? "respondida" : "respondidas";
    this.progressBar.style.width = `${((this.current + 1) / total) * 100}%`;
    this.currentSpan.textContent = this.current + 1;
    this.totalSpan.textContent = this.questions.length;
  }

  togglePalette() {
    this.palettePanel.classList.toggle("hidden");
    this.renderPalette();
  }

  renderPalette() {
    if (!this.paletteGrid || this.palettePanel.classList.contains("hidden")) return;
    this.paletteGrid.innerHTML = "";
    this.questions.forEach((q, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = i + 1;
      b.className = "palette-btn h-9 rounded-md border border-slate-300 bg-white text-xs font-bold text-slate-600";
      if (!isBlank(q, this.answers[i])) b.classList.add("answered");
      if (this.marked.includes(i)) b.classList.add("marked");
      if (i === this.current) b.classList.add("current");
      b.addEventListener("click", () => this.jumpTo(i));
      this.paletteGrid.appendChild(b);
    });
  }

  /* ----- cronómetro ----- */

  startTimer() {
    this.stopTimer();
    if (!this.deadline) {
      this.timerBox.classList.add("hidden");
      return;
    }
    this.timerBox.classList.remove("hidden");
    this.tick();
    this.tickHandle = setInterval(() => this.tick(), 1000);
  }

  stopTimer() {
    if (this.tickHandle) clearInterval(this.tickHandle);
    this.tickHandle = null;
  }

  tick() {
    if (!this.deadline || !this.started) return;
    const remaining = this.deadline - Date.now();
    this.timerText.textContent = formatClock(remaining);
    this.timerText.classList.toggle("text-rose-600", remaining <= 5 * 60 * 1000);
    if (remaining <= 0) {
      this.stopTimer();
      this.finishTest(true);
    }
  }

  /* ----- finalización y resultados ----- */

  finishTest(auto) {
    if (!this.started || this.completed) return;
    if (!auto) {
      const blanks = this.questions.filter((q, i) => isBlank(q, this.answers[i])).length;
      if (blanks > 0 && !confirm(`Quedan ${blanks} preguntas sin responder. ¿Finalizar de todas formas?`)) return;
    }
    this.completed = true;
    this.started = false;
    this.stopTimer();
    this.calculateResults();
    this.recordStats();
    this.updateWrongStore();
    this.clearState();
    this.showResults();
    if (auto) setTimeout(() => alert("El tiempo ha terminado. El test se ha enviado automáticamente."), 120);
  }

  calculateResults() {
    let correct = 0;
    let blank = 0;
    const bySection = {};
    this.questions.forEach((q, i) => {
      const ans = this.answers[i];
      const key = q.topic || "otros";
      bySection[key] = bySection[key] || { correct: 0, total: 0 };
      bySection[key].total++;
      if (isBlank(q, ans)) blank++;
      else if (isCorrect(q, ans)) {
        correct++;
        bySection[key].correct++;
      }
    });
    const total = this.questions.length;
    const answered = total - blank;
    const score = total ? Math.round((correct / total) * 100) : 0;
    const elapsed = this.deadline
      ? Math.max(0, Math.round((this.questions.length * 90 * 1000 - (this.deadline - Date.now())) / 1000))
      : Math.round((Date.now() - this.startedAt) / 1000);
    this.results = { correct, incorrect: answered - correct, blank, total, answered, score, bySection, elapsed };
  }

  recordStats() {
    const stats = loadJSON(STATS_KEY, {
      bestScore: 0,
      testsCompleted: 0,
      totalQuestions: 0,
      totalCorrect: 0,
      streak: 0,
      lastTestDate: null,
      sectionPerformance: {},
      history: [],
    });
    const r = this.results;
    stats.testsCompleted++;
    stats.totalQuestions += r.total;
    stats.totalCorrect += r.correct;
    stats.bestScore = Math.max(stats.bestScore, r.score);
    stats.streak = r.score >= PASS_SCORE ? (stats.streak || 0) + 1 : 0;
    stats.lastTestDate = new Date().toISOString();
    Object.entries(r.bySection).forEach(([topic, d]) => {
      stats.sectionPerformance[topic] = stats.sectionPerformance[topic] || { correct: 0, total: 0 };
      stats.sectionPerformance[topic].correct += d.correct;
      stats.sectionPerformance[topic].total += d.total;
    });
    stats.history.unshift({
      date: stats.lastTestDate,
      score: r.score,
      mode: this.mode,
      exam: this.selectedExam,
      correct: r.correct,
      total: r.total,
      seconds: r.elapsed,
    });
    stats.history = stats.history.slice(0, 50);
    saveJSON(STATS_KEY, stats);
  }

  updateWrongStore() {
    const store = loadJSON(WRONG_KEY, {});
    this.questions.forEach((q, i) => {
      const id = String(q.id);
      if (isBlank(q, this.answers[i])) return;
      if (isCorrect(q, this.answers[i])) delete store[id];
      else store[id] = (store[id] || 0) + 1;
    });
    saveJSON(WRONG_KEY, store);
    this.refreshWrongCount();
  }

  refreshWrongCount() {
    const store = loadJSON(WRONG_KEY, {});
    const n = Object.keys(store).length;
    const el = document.getElementById("wrongCount");
    if (el) el.textContent = n;
    const btn = document.getElementById("retryBtn");
    if (btn) btn.disabled = n === 0;
    const rb = document.getElementById("retryWrongResults");
    if (rb) rb.disabled = n === 0;
  }

  showResults() {
    if (!this.results) return;
    this.showOnly("results");
    const r = this.results;
    const cfg = EXAM_BANKS[this.selectedExam];
    this.resultsTitle.textContent = r.score >= PASS_SCORE ? "¡Apto!" : "Sigue practicando";
    this.resultsSubtitle.textContent =
      this.mode === "retry"
        ? `Repaso de fallos · ${r.total} preguntas`
        : `${cfg.full} · Modo ${MODE_LABEL[this.mode]} · ${r.total} preguntas`;
    this.finalScore.textContent = `${r.score}%`;
    this.correctSpan.textContent = r.correct;
    this.incorrectSpan.textContent = r.incorrect;
    this.blankSpan.textContent = r.blank;
    const color = r.score >= PASS_SCORE ? "#059669" : r.score >= 50 ? "#d97706" : "#dc2626";
    this.scoreRing.style.setProperty("--pct", r.score);
    this.scoreRing.style.setProperty("--ring-color", color);
    this.finalScore.style.color = color;

    let verdictClass = "bg-emerald-50 border border-emerald-200 text-emerald-900";
    let verdictText = `<strong>Apto (≥ ${PASS_SCORE} %).</strong> Nivel suficiente para presentarte con garantías. Repasa igualmente las secciones más flojas.`;
    if (r.score < PASS_SCORE && r.score >= 50) {
      verdictClass = "bg-amber-50 border border-amber-200 text-amber-900";
      verdictText = `<strong>Cerca del corte.</strong> Necesitas al menos ${PASS_SCORE} %. Refuerza las secciones con peor porcentaje antes de repetir.`;
    } else if (r.score < 50) {
      verdictClass = "bg-rose-50 border border-rose-200 text-rose-900";
      verdictText = `<strong>Aún insuficiente.</strong> Vuelve al material de las secciones débiles y usa el modo práctica antes del siguiente simulacro.`;
    }
    this.verdict.className = `rounded-xl p-4 text-sm ${verdictClass}`;
    this.verdict.innerHTML = verdictText;
    this.timeSpent.textContent = `Tiempo empleado: ${formatDuration(r.elapsed)} · ${r.answered} respondidas · ${r.blank} en blanco`;

    this.sectionBreakdown.innerHTML = "";
    Object.entries(r.bySection)
      .sort((a, b) => a[0].localeCompare(b[0], "es", { numeric: true }))
      .forEach(([topic, d]) => {
        const pct = d.total ? Math.round((d.correct / d.total) * 100) : 0;
        const barColor = pct >= PASS_SCORE ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-rose-500";
        const row = document.createElement("div");
        row.innerHTML = `<div class="flex justify-between text-xs mb-1"><span class="font-semibold text-slate-700">${esc(sectionName(topic))}</span><span class="text-slate-500">${d.correct}/${d.total} · ${pct}%</span></div>
          <div class="h-2 bg-slate-200 rounded-full overflow-hidden"><div class="h-2 ${barColor} rounded-full" style="width:${pct}%"></div></div>`;
        this.sectionBreakdown.appendChild(row);
      });
  }

  showReview(onlyWrong) {
    this.reviewFilterWrong = !!onlyWrong;
    this.showOnly("review");
    this.reviewContainer.innerHTML = "";
    let shown = 0;
    this.questions.forEach((q, i) => {
      const ok = isCorrect(q, this.answers[i]);
      if (onlyWrong && ok) return;
      shown++;
      const ans = this.answers[i];
      const card = document.createElement("div");
      card.className = `p-5 rounded-xl border-l-4 bg-slate-50 ${ok ? "border-emerald-500" : "border-rose-500"}`;
      card.innerHTML = `<div class="flex flex-wrap items-center gap-2 mb-2">
          <span class="text-xs font-bold text-slate-500">Pregunta ${i + 1}</span>
          <span class="text-[11px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 rounded-full px-2 py-0.5">${esc(q.topic || "")}</span>
          <span class="text-[11px] text-slate-500">${q.type === "multiple" ? "múltiple" : q.type === "text" ? "escrita" : "única"}</span>
          <span class="ml-auto text-lg">${ok ? "✅" : "❌"}</span>
        </div>
        <p class="font-semibold text-slate-900 mb-3">${fmt(q.question)}</p>
        <p class="text-xs text-slate-500 mb-0.5">Tu respuesta</p>
        <p class="text-sm font-medium ${ok ? "text-emerald-700" : "text-rose-700"} mb-2">${fmt(userLabel(q, ans))}</p>
        ${ok ? "" : `<p class="text-xs text-slate-500 mb-0.5">Respuesta correcta</p><p class="text-sm font-medium text-emerald-700 mb-2">${fmt(correctLabel(q))}</p>`}
        <p class="text-sm text-slate-700 bg-white border border-slate-200 rounded-lg p-3 mt-2">${fmt(q.explanation || "")}</p>`;
      this.reviewContainer.appendChild(card);
    });
    if (!shown) this.reviewContainer.innerHTML = '<p class="text-slate-500">No hay preguntas que mostrar con este filtro.</p>';
  }

  /* ----- persistencia ----- */

  saveState(force) {
    if (!this.started || this.completed) return;
    const now = Date.now();
    if (!force && now - this.lastSavedAt < 500) return;
    this.lastSavedAt = now;
    saveJSON(STATE_KEY, {
      started: this.started,
      completed: this.completed,
      mode: this.mode,
      selectedExam: this.selectedExam,
      current: this.current,
      answers: this.answers,
      marked: this.marked,
      questions: this.questions,
      deadline: this.deadline,
      startedAt: this.startedAt,
      timestamp: now,
    });
  }

  clearState() {
    try {
      localStorage.removeItem(STATE_KEY);
    } catch (e) {}
    this.resumeBanner.classList.add("hidden");
  }

  checkSavedState() {
    const state = loadJSON(STATE_KEY, null);
    if (!state || !state.started || state.completed || !Array.isArray(state.questions) || !state.questions.length) {
      this.resumeBanner.classList.add("hidden");
      return;
    }
    const when = new Date(state.timestamp || Date.now());
    const pending = state.questions.filter((q, i) => !isBlank(q, state.answers ? state.answers[i] : null)).length;
    this.resumeDetail.textContent = `${state.mode === "retry" ? "Repaso" : (EXAM_BANKS[state.selectedExam] ? EXAM_BANKS[state.selectedExam].short : "Test")} · ${pending}/${state.questions.length} respondidas · ${when.toLocaleString("es-ES")}`;
    this.resumeBanner.classList.remove("hidden");
  }

  resumeSaved() {
    const state = loadJSON(STATE_KEY, null);
    if (!state || !state.questions) return;
    if (EXAM_BANKS[state.selectedExam]) this.selectedExam = state.selectedExam;
    this.mode = state.mode || "test";
    this.questions = state.questions;
    this.answers = Array.isArray(state.answers) ? state.answers : new Array(this.questions.length).fill(null);
    this.marked = Array.isArray(state.marked) ? state.marked : [];
    this.current = state.current || 0;
    this.startedAt = state.startedAt || Date.now();
    this.deadline = state.deadline || null;
    this.started = true;
    this.completed = false;
    this.results = null;
    this.showOnly("test");
    this.renderTestHeader();
    this.startTimer();
    this.loadQuestion();
    this.resumeBanner.classList.add("hidden");
    if (this.deadline && this.deadline <= Date.now()) this.finishTest(true);
  }

  discardSaved() {
    if (confirm("¿Descartar el test guardado? Se perderán las respuestas.")) {
      this.clearState();
      this.checkSavedState();
    }
  }

  /* ----- modal personalizado ----- */

  showCustomModal() {
    const max = this.pool().length;
    const modal = document.createElement("div");
    modal.id = "customModal";
    modal.className = "fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4";
    modal.innerHTML = `<div class="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md fade-in">
      <div class="flex justify-between items-center mb-4"><h2 class="text-xl font-bold">🎛️ Test personalizado</h2><button id="closeCustom" class="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button></div>
      <p class="text-sm text-slate-500 mb-4">Alcance: <strong>${esc(EXAM_BANKS[this.selectedExam].full)}</strong> · máximo ${max} preguntas.</p>
      <label class="block text-sm font-semibold mb-2">Número de preguntas: <span id="customValue" class="text-cyan-700">30</span></label>
      <input id="customRange" type="range" min="1" max="${max}" value="${Math.min(30, max)}" class="w-full accent-cyan-700">
      <div class="flex gap-2 mt-3">
        <input id="customNumber" type="number" min="1" max="${max}" value="${Math.min(30, max)}" class="w-24 px-3 py-2 border-2 border-slate-300 rounded-lg text-center font-bold">
        <span class="self-center text-sm text-slate-500">de ${max}</span>
      </div>
      <p class="text-xs text-slate-500 mt-3">Tiempo orientativo: 1,5 min por pregunta. El cronómetro se activa según la casilla de la pantalla principal.</p>
      <div class="flex gap-3 mt-6">
        <button id="startCustom" class="flex-1 bg-gradient-to-r from-cyan-700 to-violet-700 text-white py-3 rounded-xl font-bold">Comenzar</button>
        <button id="cancelCustom" class="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold">Cancelar</button>
      </div>
    </div>`;
    document.getElementById("modalRoot").appendChild(modal);
    const range = modal.querySelector("#customRange");
    const number = modal.querySelector("#customNumber");
    const value = modal.querySelector("#customValue");
    const sync = (v) => {
      const n = Math.min(Math.max(parseInt(v, 10) || 1, 1), max);
      range.value = n;
      number.value = n;
      value.textContent = n;
      return n;
    };
    range.addEventListener("input", (e) => sync(e.target.value));
    number.addEventListener("input", (e) => sync(e.target.value));
    const close = () => modal.remove();
    modal.querySelector("#closeCustom").addEventListener("click", close);
    modal.querySelector("#cancelCustom").addEventListener("click", close);
    modal.querySelector("#startCustom").addEventListener("click", () => {
      const n = sync(number.value);
      close();
      this.startTest("custom", n);
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.testApp = new TestApplication();
});
