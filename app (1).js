// C# негіздері — платформаның негізгі скрипті
// Режимдер: Firebase бапталса — Google арқылы кіру + серверде сақтау;
// бапталмаса — демо режим (прогресс тек осы браузерде).

const STORAGE_KEY = "csharp_course_progress_v1";
const FB_BASE = "https://www.gstatic.com/firebasejs/10.12.2/";
const CONFIGURED = !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey.indexOf("PASTE") !== 0);

const lessonListEl = document.getElementById("lessonList");
const contentEl = document.getElementById("content");
const sidebarEl = document.getElementById("sidebar");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const adminBtn = document.getElementById("adminBtn");
const loginScreen = document.getElementById("loginScreen");
const loginText = document.getElementById("loginText");
const loginBtn = document.getElementById("loginBtn");
const loginError = document.getElementById("loginError");
const bannerEl = document.getElementById("banner");

let user = null;        // { uid, name, email, photo } немесе null
let progress = {};      // { lessonId: { done, best } }
let isAdmin = false;
let currentId = 1;
let view = "lesson";    // "lesson" | "admin"

/* ================= Деректер қоймасы ================= */
function demoStore() {
  return {
    async init(onUser) { onUser({ demo: true, name: "Демо" }); },
    async signIn() {},
    async signOut() {},
    async load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    },
    async save(u, p) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
    },
    async listAll() { return []; }
  };
}

function firebaseStore() {
  let auth, db, fb = {};
  return {
    async init(onUser) {
      const mods = await Promise.all([
        import(FB_BASE + "firebase-app.js"),
        import(FB_BASE + "firebase-auth.js"),
        import(FB_BASE + "firebase-firestore.js")
      ]);
      const appM = mods[0], authM = mods[1], fsM = mods[2];
      fb = Object.assign({}, authM, fsM);
      const app = appM.initializeApp(FIREBASE_CONFIG);
      auth = authM.getAuth(app);
      db = fsM.getFirestore(app);
      authM.onAuthStateChanged(auth, function (u) {
        onUser(u ? {
          uid: u.uid,
          name: u.displayName || u.email,
          email: u.email,
          photo: u.photoURL || ""
        } : null);
      });
    },
    async signIn() {
      await fb.signInWithPopup(auth, new fb.GoogleAuthProvider());
    },
    async signOut() { await fb.signOut(auth); },
    async load(u) {
      const snap = await fb.getDoc(fb.doc(db, "users", u.uid));
      return snap.exists() ? (snap.data().progress || {}) : {};
    },
    async save(u, p) {
      await fb.setDoc(fb.doc(db, "users", u.uid), {
        name: u.name,
        email: u.email,
        photo: u.photo || "",
        progress: p,
        updatedAt: fb.serverTimestamp()
      });
    },
    async listAll() {
      const snap = await fb.getDocs(fb.collection(db, "users"));
      return snap.docs.map(function (d) { return d.data(); });
    }
  };
}

const Store = CONFIGURED ? firebaseStore() : demoStore();

/* ================= Көмекші функциялар ================= */
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function isDone(id) { return progress[id] && progress[id].done === true; }

async function persist() {
  try {
    await Store.save(user, progress);
    return true;
  } catch (e) {
    return false;
  }
}

/* ================= Сайдбар және прогресс ================= */
function renderSidebar() {
  lessonListEl.innerHTML = "";
  LESSONS.forEach(function (lesson) {
    const btn = el("button", "lesson-item");
    if (view === "lesson" && lesson.id === currentId) btn.classList.add("active");
    if (isDone(lesson.id)) btn.classList.add("done");

    const num = el("span", "lesson-num", isDone(lesson.id) ? "✓" : String(lesson.id));
    btn.append(num, el("span", null, lesson.title));
    btn.addEventListener("click", function () {
      openLesson(lesson.id);
      sidebarEl.classList.remove("open");
    });
    lessonListEl.appendChild(btn);
  });

  const gb = el("button", "lesson-item");
  if (view === "gen") gb.classList.add("active");
  gb.append(el("span", "lesson-num", "⚡"), el("span", null, "Код генераторы"));
  gb.addEventListener("click", function () { openGen(); sidebarEl.classList.remove("open"); });
  lessonListEl.appendChild(gb);

  const fb = el("button", "lesson-item");
  if (view === "final") fb.classList.add("active");
  if (isDone("final")) fb.classList.add("done");
  fb.append(el("span", "lesson-num", isDone("final") ? "✓" : "РК"), el("span", null, "Қорытынды тест"));
  fb.addEventListener("click", function () { openFinal(); sidebarEl.classList.remove("open"); });
  lessonListEl.appendChild(fb);

  if (allLessonsDone() && isDone("final")) {
    const cb = el("button", "lesson-item");
    if (view === "cert") cb.classList.add("active");
    cb.append(el("span", "lesson-num", "★"), el("span", null, "Сертификат"));
    cb.addEventListener("click", function () { openCertificate(); sidebarEl.classList.remove("open"); });
    lessonListEl.appendChild(cb);
  }
  adminBtn.hidden = !isAdmin;
  adminBtn.classList.toggle("active", view === "admin");
  updateProgressBar();
}

function updateProgressBar() {
  const done = LESSONS.filter(function (l) { return isDone(l.id); }).length;
  progressFill.style.width = (done / LESSONS.length * 100) + "%";
  progressText.textContent = done + " / " + LESSONS.length;
}

/* ================= Сабақ беті ================= */
function openLesson(id) {
  stopFinalTimer();
  view = "lesson";
  currentId = id;
  const lesson = LESSONS.find(function (l) { return l.id === id; });
  contentEl.innerHTML = "";

  const intro = el("p", "intro");
  intro.innerHTML = lesson.intro;
  contentEl.append(el("div", "lesson-kicker", id + "-сабақ"), el("h1", null, lesson.title), intro);

  contentEl.appendChild(makeVideo(id));

  lesson.sections.forEach(function (sec) {
    contentEl.appendChild(el("h2", null, sec.h));
    const p = el("div");
    p.innerHTML = sec.p;
    contentEl.appendChild(p);
    if (sec.code) contentEl.appendChild(makeCodeBox(sec.code));
  });

  contentEl.appendChild(makeQuiz(lesson));
  contentEl.appendChild(makeNav(id));

  renderSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
  try { history.replaceState(null, "", "#lesson-" + id); } catch (e) {}
}

function makeVideo(id) {
  const v = (typeof VIDEOS !== "undefined" && VIDEOS[id]) || null;
  const box = el("section", "video-box");
  box.appendChild(el("h2", null, "Бейне сабақ"));
  if (!v) return box;
  if (v.id) {
    const wrap = el("div", "video-frame");
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.id);
    f.title = "Бейне сабақ";
    f.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.loading = "lazy";
    wrap.appendChild(f);
    box.appendChild(wrap);
  }
  const a = el("a", "btn secondary video-link", v.id ? "▶ YouTube-та ашу" : "▶ YouTube-тан осы тақырып бойынша бейне іздеу");
  a.href = v.id
    ? "https://www.youtube.com/watch?v=" + encodeURIComponent(v.id)
    : "https://www.youtube.com/results?search_query=" + encodeURIComponent(v.query);
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  box.appendChild(a);
  return box;
}

function makeCodeBox(code) {
  const box = el("div", "codebox");
  const pre = document.createElement("pre");
  pre.textContent = code;
  const btn = el("button", "copy-btn", "Көшіру");
  btn.addEventListener("click", function () { copyText(code, btn); });
  box.append(btn, pre);
  return box;
}

function copyText(text, btn) {
  const done = function () {
    btn.textContent = "Көшірілді ✓";
    setTimeout(function () { btn.textContent = "Көшіру"; }, 1500);
  };
  function fallback() {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    document.body.removeChild(ta);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, fallback);
  } else {
    fallback();
  }
}

/* ================= Тест ================= */
function makeQuiz(lesson) {
  const box = el("section", "quiz");
  box.appendChild(el("h2", null, "Білімді тексеру"));

  const quiz = generateQuiz(lesson);
  box._quiz = quiz;
  quiz.forEach(function (item, qi) {
    const q = el("div", "question");
    q.appendChild(el("div", "question-text", (qi + 1) + ". " + item.q));
    item.options.forEach(function (opt, oi) {
      const label = el("label", "option");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "q" + qi;
      input.value = oi;
      label.append(input, el("span", null, opt));
      q.appendChild(label);
    });
    q.appendChild(el("div", "explain"));
    box.appendChild(q);
  });

  const actions = el("div", "quiz-actions");
  const checkBtn = el("button", "btn", "Тексеру");
  const retryBtn = el("button", "btn secondary", "Қайта шешу");
  retryBtn.style.display = "none";
  const result = el("span", "result");
  actions.append(checkBtn, retryBtn, result);
  box.appendChild(actions);

  checkBtn.addEventListener("click", function () {
    checkQuiz(lesson, box, result, checkBtn, retryBtn);
  });
  retryBtn.addEventListener("click", function () {
    openLesson(lesson.id);
    const quizEl = document.querySelector(".quiz");
    if (quizEl) quizEl.scrollIntoView({ behavior: "smooth" });
  });
  return box;
}

async function checkQuiz(lesson, box, resultEl, checkBtn, retryBtn) {
  const questions = box.querySelectorAll(".question");
  const quiz = box._quiz;
  let correct = 0;
  let answered = 0;

  quiz.forEach(function (item, qi) {
    const qEl = questions[qi];
    const options = qEl.querySelectorAll(".option");
    const chosen = qEl.querySelector("input:checked");
    options.forEach(function (o) { o.classList.remove("correct", "wrong"); });
    if (!chosen) return;
    answered++;
    const chosenIdx = Number(chosen.value);
    options[item.answer].classList.add("correct");
    if (chosenIdx === item.answer) {
      correct++;
    } else {
      options[chosenIdx].classList.add("wrong");
    }
    qEl.querySelector(".explain").textContent = item.explain;
  });

  if (answered < quiz.length) {
    resultEl.className = "result fail";
    resultEl.textContent = "Барлық сұраққа жауап беріңіз.";
    return;
  }

  const total = quiz.length;
  const passed = correct >= Math.ceil(total * PASS_RATIO);
  resultEl.className = "result " + (passed ? "pass" : "fail");
  resultEl.textContent = "Нәтиже: " + correct + " / " + total +
    (passed ? " — сабақ өтілді!" : " — қайталап көріңіз.");

  const prev = progress[lesson.id] || {};
  progress[lesson.id] = {
    done: prev.done === true || passed,
    best: Math.max(prev.best || 0, correct)
  };
  renderSidebar();
  checkBtn.style.display = "none";
  retryBtn.style.display = "inline-block";

  const ok = await persist();
  if (!ok) {
    resultEl.textContent += " (Серверге сақтау сәтсіз болды, интернетті тексеріңіз.)";
  }
}

function makeNav(id) {
  const row = el("div", "nav-row");
  const prev = el("button", "btn secondary", "← Алдыңғы сабақ");
  const next = el("button", "btn", "Келесі сабақ →");
  if (id > 1) prev.addEventListener("click", function () { openLesson(id - 1); });
  else prev.style.visibility = "hidden";
  if (id < LESSONS.length) next.addEventListener("click", function () { openLesson(id + 1); });
  else next.style.visibility = "hidden";
  row.append(prev, next);
  return row;
}

/* ================= Админ беті ================= */
async function openAdmin() {
  stopFinalTimer();
  view = "admin";
  renderSidebar();
  contentEl.innerHTML = "";
  contentEl.append(el("div", "lesson-kicker", "Админ"), el("h1", null, "Студенттер нәтижесі"));
  const status = el("p", "intro", "Жүктелуде...");
  contentEl.appendChild(status);
  try {
    const rows = await Store.listAll();
    status.remove();
    renderAdminTable(rows);
  } catch (e) {
    status.textContent = "Деректі оқу мүмкін болмады. Firestore ережелерін (firestore.rules) және админ email-ін тексеріңіз.";
  }
  window.scrollTo({ top: 0 });
}

function rowStats(r) {
  const p = r.progress || {};
  const done = LESSONS.filter(function (l) { return p[l.id] && p[l.id].done; }).length;
  const score = LESSONS.reduce(function (s, l) { return s + ((p[l.id] && p[l.id].best) || 0); }, 0);
  let last = "";
  if (r.updatedAt && typeof r.updatedAt.toDate === "function") {
    last = r.updatedAt.toDate().toLocaleString("kk-KZ");
  }
  return { done: done, score: score, last: last };
}

function renderAdminTable(rows) {
  rows = rows.slice().sort(function (a, b) { return rowStats(b).done - rowStats(a).done; });

  const bar = el("div", "admin-bar");
  bar.appendChild(el("span", "admin-count", "Студент саны: " + rows.length));
  const refresh = el("button", "btn secondary", "Жаңарту");
  refresh.addEventListener("click", openAdmin);
  const csv = el("button", "btn", "CSV жүктеу");
  csv.addEventListener("click", function () { downloadCsv(rows); });
  bar.append(refresh, csv);
  contentEl.appendChild(bar);

  const wrap = el("div", "table-wrap");
  const table = el("table", "admin-table");
  const head = el("tr");
  ["#", "Аты", "Email", "Өтілді"].forEach(function (h) { head.appendChild(el("th", null, h)); });
  LESSONS.forEach(function (l) { head.appendChild(el("th", null, "С" + l.id)); });
  head.appendChild(el("th", null, "РК"));
  head.appendChild(el("th", null, "Код"));
  head.appendChild(el("th", null, "Ұпай"));
  head.appendChild(el("th", null, "Соңғы әрекет"));
  table.appendChild(head);

  rows.forEach(function (r, i) {
    const st = rowStats(r);
    const p = r.progress || {};
    const tr = el("tr");
    tr.appendChild(el("td", null, String(i + 1)));
    tr.appendChild(el("td", null, r.name || ""));
    tr.appendChild(el("td", null, r.email || ""));
    tr.appendChild(el("td", st.done === LESSONS.length ? "ok-cell" : null, st.done + " / " + LESSONS.length));
    LESSONS.forEach(function (l) {
      const cell = p[l.id];
      const td = el("td", cell && cell.done ? "ok-cell" : "", cell ? cell.best + "/" + QUIZ_SIZE : "–");
      tr.appendChild(td);
    });
    const gn = p.gen;
    const fin = p.final;
    tr.appendChild(el("td", null, gn ? gn.best + "/" + gn.total : "–"));
    tr.appendChild(el("td", fin && fin.done ? "ok-cell" : "", fin ? fin.best + "/" + FINAL_SIZE : "–"));
    tr.appendChild(el("td", null, st.score + " / " + (LESSONS.length * QUIZ_SIZE)));
    tr.appendChild(el("td", null, st.last));
    table.appendChild(tr);
  });
  wrap.appendChild(table);
  contentEl.appendChild(wrap);
  if (!rows.length) contentEl.appendChild(el("p", "intro", "Әзірге ешкім тест тапсырған жоқ."));
}

function downloadCsv(rows) {
  const esc = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
  const header = ["Аты", "Email", "Өтілді"].concat(LESSONS.map(function (l) { return "Сабақ " + l.id; })).concat(["РК", "Код дұрыс/жалпы", "Ұпай"]);
  const lines = [header.map(esc).join(",")];
  rows.forEach(function (r) {
    const st = rowStats(r);
    const p = r.progress || {};
    const cols = [r.name || "", r.email || "", st.done + "/" + LESSONS.length]
      .concat(LESSONS.map(function (l) { return p[l.id] ? p[l.id].best + "/" + QUIZ_SIZE : "-"; }))
      .concat([p.final ? p.final.best + "/" + FINAL_SIZE : "-", p.gen ? p.gen.best + "/" + p.gen.total : "-", st.score]);
    lines.push(cols.map(esc).join(","));
  });
  const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "natizheler.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}


/* ================= Қорытынды тест (РК) және сертификат ================= */
const FINAL_SIZE = 15;
const FINAL_SECONDS = 15 * 60;
let finalTimer = null;

function openGen() {
  stopFinalTimer();
  view = "gen";
  currentId = null;
  contentEl.innerHTML = "";
  contentEl.append(el("div", "lesson-kicker", "Тәжірибе"), el("h1", null, "Код генераторы"));
  contentEl.appendChild(el("p", "intro",
    "Сайт кездейсоқ C# код жасайды. Программа экранға не шығаратынын жазыңыз. Бірнеше сан немесе сөз болса, оларды бос орынмен (немесе жаңа жолмен) бөліп жазыңыз. Әр жолы код басқаша болады."));

  const row = el("div", "gen-bar");
  const sel = document.createElement("select");
  sel.className = "gen-select";
  Object.keys(GEN_TOPICS).forEach(function (k) {
    const o = document.createElement("option");
    o.value = k; o.textContent = GEN_TOPICS[k];
    sel.appendChild(o);
  });
  const newBtn = el("button", "btn", "Жаңа код");
  const stat = el("span", "gen-stat");
  row.append(sel, newBtn, stat);
  contentEl.appendChild(row);

  const area = el("div", "gen-area");
  contentEl.appendChild(area);

  let task = null, solved = false;
  const g = function () { return progress.gen || { best: 0, total: 0 }; };
  const showStat = function () { stat.textContent = "Дұрыс: " + g().best + " / Барлығы: " + g().total; };
  showStat();

  function load() {
    task = generateCode(sel.value);
    solved = false;
    area.innerHTML = "";
    area.appendChild(makeCodeBox(task.code));
    area.appendChild(el("div", "question-text", "Программа экранға не шығарады?"));
    const input = document.createElement("textarea");
    input.className = "gen-input";
    input.rows = 3;
    input.placeholder = "Жауабыңызды осында жазыңыз";
    const actions = el("div", "quiz-actions");
    const check = el("button", "btn", "Тексеру");
    const show = el("button", "btn secondary", "Жауапты көрсету");
    const result = el("span", "result");
    actions.append(check, show, result);
    area.append(input, actions);

    check.addEventListener("click", async function () {
      if (solved) return;
      if (!input.value.trim()) { result.className = "result fail"; result.textContent = "Алдымен жауап жазыңыз."; return; }
      const prev = g();
      const ok = normAnswer(input.value) === normAnswer(task.answer);
      if (ok) {
        solved = true;
        progress.gen = { best: prev.best + 1, total: prev.total + 1 };
        result.className = "result pass";
        result.textContent = "Дұрыс! ✓";
        check.style.display = "none"; show.style.display = "none";
        const next = el("button", "btn", "Келесі код");
        next.addEventListener("click", load);
        actions.appendChild(next);
      } else {
        progress.gen = { best: prev.best, total: prev.total + 1 };
        result.className = "result fail";
        result.textContent = "Қате, қайта қарап көріңіз.";
      }
      showStat();
      await persist();
    });
    show.addEventListener("click", function () {
      if (solved) return;
      solved = true;
      result.className = "result fail";
      result.textContent = "Дұрыс жауап: " + task.answer;
      check.style.display = "none"; show.style.display = "none";
      const next = el("button", "btn", "Келесі код");
      next.addEventListener("click", load);
      actions.appendChild(next);
    });
  }
  newBtn.addEventListener("click", load);
  sel.addEventListener("change", load);
  load();
  renderSidebar();
  window.scrollTo({ top: 0 });
}

function stopFinalTimer() {
  if (finalTimer) { clearInterval(finalTimer); finalTimer = null; }
}
function allLessonsDone() {
  return LESSONS.every(function (l) { return isDone(l.id); });
}

function generateFinal() {
  const per = LESSONS.map(function (l) {
    return _shuffle(l.quiz.concat(EXTRA_QUIZ[l.id] || []).map(function (x) {
      return typeof x === "function" ? x() : x;
    }));
  });
  const first = per.map(function (a) { return a.shift(); });
  const rest = _shuffle([].concat.apply([], per));
  const all = _shuffle(first.concat(rest.slice(0, FINAL_SIZE - first.length)));
  return all.map(function (item) {
    const ct = item.options[item.answer];
    const opts = _shuffle(item.options);
    return { q: item.q, options: opts, answer: opts.indexOf(ct), explain: item.explain };
  });
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

function openFinal() {
  stopFinalTimer();
  view = "final";
  currentId = null;
  contentEl.innerHTML = "";
  contentEl.append(el("div", "lesson-kicker", "РК"), el("h1", null, "Қорытынды тест"));
  const need = Math.ceil(FINAL_SIZE * PASS_RATIO);
  contentEl.appendChild(el("p", "intro",
    "Барлық 9 тақырыптан " + FINAL_SIZE + " кездейсоқ сұрақ. Уақыт: " + (FINAL_SECONDS / 60) +
    " минут. Өту шегі: " + need + " дұрыс жауап. Қайта тапсыруға болады, ең жақсы нәтиже сақталады."));
  if (progress.final) {
    contentEl.appendChild(el("p", "intro", "Ең жақсы нәтижеңіз: " + progress.final.best + " / " + FINAL_SIZE +
      (progress.final.done ? " (өтілді)" : "")));
  }
  const start = el("button", "btn", "Бастау");
  start.addEventListener("click", startFinal);
  contentEl.appendChild(start);
  renderSidebar();
  window.scrollTo({ top: 0 });
}

function startFinal() {
  stopFinalTimer();
  const quiz = generateFinal();
  contentEl.innerHTML = "";
  contentEl.append(el("div", "lesson-kicker", "РК"), el("h1", null, "Қорытынды тест"));
  const timerEl = el("div", "final-timer", "Қалған уақыт: " + fmtTime(FINAL_SECONDS));
  contentEl.appendChild(timerEl);

  const box = el("section", "quiz");
  quiz.forEach(function (item, qi) {
    const q = el("div", "question");
    q.appendChild(el("div", "question-text", (qi + 1) + ". " + item.q));
    item.options.forEach(function (opt, oi) {
      const label = el("label", "option");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "f" + qi;
      input.value = oi;
      label.append(input, el("span", null, opt));
      q.appendChild(label);
    });
    q.appendChild(el("div", "explain"));
    box.appendChild(q);
  });
  const actions = el("div", "quiz-actions");
  const finishBtn = el("button", "btn", "Тапсыру");
  const result = el("span", "result");
  actions.append(finishBtn, result);
  box.appendChild(actions);
  contentEl.appendChild(box);

  let left = FINAL_SECONDS;
  let finished = false;
  finalTimer = setInterval(function () {
    left--;
    timerEl.textContent = "Қалған уақыт: " + fmtTime(Math.max(left, 0));
    if (left <= 60) timerEl.classList.add("warn");
    if (left <= 0) finish(true);
  }, 1000);
  finishBtn.addEventListener("click", function () { finish(false); });

  async function finish(timeout) {
    if (finished) return;
    const questions = box.querySelectorAll(".question");
    let answered = 0;
    questions.forEach(function (qe) { if (qe.querySelector("input:checked")) answered++; });
    if (!timeout && answered < quiz.length) {
      result.className = "result fail";
      result.textContent = "Барлық сұраққа жауап беріңіз (" + answered + " / " + quiz.length + ").";
      return;
    }
    finished = true;
    stopFinalTimer();
    let correct = 0;
    quiz.forEach(function (item, qi) {
      const qe = questions[qi];
      const opts = qe.querySelectorAll(".option");
      const chosen = qe.querySelector("input:checked");
      qe.querySelectorAll("input").forEach(function (i) { i.disabled = true; });
      opts[item.answer].classList.add("correct");
      if (chosen && Number(chosen.value) === item.answer) correct++;
      else if (chosen) opts[Number(chosen.value)].classList.add("wrong");
      qe.querySelector(".explain").textContent = item.explain;
    });
    const passed = correct >= Math.ceil(quiz.length * PASS_RATIO);
    result.className = "result " + (passed ? "pass" : "fail");
    result.textContent = (timeout ? "Уақыт бітті. " : "") + "Нәтиже: " + correct + " / " + quiz.length +
      (passed ? " — РК өтілді!" : " — қайталап көріңіз.");
    finishBtn.style.display = "none";

    const prev = progress.final || {};
    progress.final = { done: prev.done === true || passed, best: Math.max(prev.best || 0, correct) };
    renderSidebar();

    const again = el("button", "btn secondary", "Қайта тапсыру");
    again.addEventListener("click", openFinal);
    actions.appendChild(again);
    if (allLessonsDone() && isDone("final")) {
      const cert = el("button", "btn", "Сертификат алу");
      cert.addEventListener("click", openCertificate);
      actions.appendChild(cert);
    }
    const ok = await persist();
    if (!ok) result.textContent += " (Серверге сақтау сәтсіз болды, интернетті тексеріңіз.)";
    result.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  window.scrollTo({ top: 0 });
}

function openCertificate() {
  stopFinalTimer();
  view = "cert";
  currentId = null;
  contentEl.innerHTML = "";
  renderSidebar();
  if (!(allLessonsDone() && isDone("final"))) {
    contentEl.appendChild(el("h1", null, "Сертификат"));
    contentEl.appendChild(el("p", "intro", "Сертификат алу үшін барлық 9 сабақты өтіп, қорытынды тестті тапсыру керек."));
    return;
  }
  const c = el("div", "certificate");
  c.append(
    el("div", "cert-title", "СЕРТИФИКАТ"),
    el("div", "cert-sub", "C# негіздері курсын сәтті аяқтағаны үшін"),
    el("div", "cert-name", (user && user.name) || ""),
    el("div", "cert-line", "Өтілген сабақ: " + LESSONS.length + " / " + LESSONS.length + " · Қорытынды тест: " + progress.final.best + " / " + FINAL_SIZE),
    el("div", "cert-date", new Date().toLocaleDateString("kk-KZ"))
  );
  const printBtn = el("button", "btn no-print", "Баспаға шығару / PDF сақтау");
  printBtn.addEventListener("click", function () { window.print(); });
  contentEl.append(c, printBtn);
  window.scrollTo({ top: 0 });
}

/* ================= Кіру / шығу ================= */
function showLogin(text) {
  loginScreen.hidden = false;
  loginText.textContent = text || "Сабақтар мен тесттерді көру үшін Google аккаунтыңызбен кіріңіз.";
  loginBtn.hidden = false;
}

function updateUserBox() {
  const box = document.getElementById("userBox");
  if (!user || user.demo) { box.hidden = true; return; }
  box.hidden = false;
  document.getElementById("userName").textContent = user.name;
  const photo = document.getElementById("userPhoto");
  photo.src = user.photo || "";
  photo.style.display = user.photo ? "block" : "none";
}

async function onUser(u) {
  if (!u) {
    user = null; isAdmin = false; progress = {};
    updateUserBox();
    showLogin();
    return;
  }
  user = u;
  const email = (u.email || "").toLowerCase();
  isAdmin = !u.demo && ADMIN_EMAILS.some(function (a) { return a.toLowerCase() === email; });
  try {
    progress = await Store.load(u);
  } catch (e) {
    progress = {};
    bannerEl.hidden = false;
    bannerEl.textContent = "Прогресті серверден оқу мүмкін болмады. Интернетті тексеріңіз.";
  }
  loginScreen.hidden = true;
  updateUserBox();
  startApp();
}

function startApp() {
  if (view === "admin" && isAdmin) { openAdmin(); return; }
  const m = /^#lesson-(\d+)$/.exec(location.hash);
  const start = m ? Number(m[1]) : 1;
  const exists = LESSONS.some(function (l) { return l.id === start; });
  openLesson(exists ? start : 1);
}

/* ================= Іске қосу ================= */
document.getElementById("menuBtn").addEventListener("click", function () {
  sidebarEl.classList.toggle("open");
});

adminBtn.addEventListener("click", function () {
  openAdmin();
  sidebarEl.classList.remove("open");
});

document.getElementById("resetBtn").addEventListener("click", async function () {
  if (confirm("Сіздің прогресіңіз өшіріледі. Жалғастыру керек пе?")) {
    progress = {};
    await persist();
    openLesson(1);
  }
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  Store.signOut();
});

loginBtn.addEventListener("click", async function () {
  loginError.textContent = "";
  try {
    await Store.signIn();
  } catch (e) {
    loginError.textContent = "Кіру сәтсіз болды: " + (e && e.message ? e.message : e);
  }
});

(async function init() {
  if (!CONFIGURED) {
    bannerEl.hidden = false;
    bannerEl.textContent = "Демо режим: Firebase бапталмаған, прогресс тек осы браузерде сақталады.";
  }
  try {
    await Store.init(onUser);
  } catch (e) {
    loginScreen.hidden = false;
    loginBtn.hidden = true;
    loginText.textContent = "Серверге қосыла алмадық. Интернетті тексеріп, бетті жаңартыңыз.";
    loginError.textContent = e && e.message ? e.message : String(e);
  }
})();
