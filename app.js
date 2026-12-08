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
  const header = ["Аты", "Email", "Өтілді"].concat(LESSONS.map(function (l) { return "Сабақ " + l.id; })).concat(["Ұпай"]);
  const lines = [header.map(esc).join(",")];
  rows.forEach(function (r) {
    const st = rowStats(r);
    const p = r.progress || {};
    const cols = [r.name || "", r.email || "", st.done + "/" + LESSONS.length]
      .concat(LESSONS.map(function (l) { return p[l.id] ? p[l.id].best + "/" + QUIZ_SIZE : "-"; }))
      .concat([st.score]);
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
