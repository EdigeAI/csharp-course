// Код генераторы: шаблон бойынша C# код жасайды, дұрыс жауапты сайт өзі есептейді
const GEN_TOPICS = {
  all: "Барлық тақырып",
  arith: "Арифметика",
  cond: "Шарттар (if)",
  loop: "Циклдар",
  arr: "Массивтер",
  meth: "Әдістер",
  str: "Жолдар (string)"
};

function _pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function _wrap(body) {
  return "using System;\n\nclass Program\n{\n    static void Main()\n    {\n" +
    body.split("\n").map(function (l) { return l ? "        " + l : l; }).join("\n") +
    "\n    }\n}";
}

const GEN_TEMPLATES = {
  arith: [
    function () {
      const a = _ri(2, 9), b = _ri(2, 9), c = _ri(2, 5);
      return { code: _wrap("int a = " + a + ";\nint b = " + b + ";\nConsole.WriteLine(a + b * " + c + ");"), answer: String(a + b * c) };
    },
    function () {
      const b = _ri(3, 9), a = _ri(20, 60);
      return { code: _wrap("int a = " + a + ", b = " + b + ";\nConsole.WriteLine(a / b);\nConsole.WriteLine(a % b);"), answer: Math.floor(a / b) + " " + (a % b) };
    },
    function () {
      const x = _ri(2, 9), y = _ri(2, 9), z = _ri(2, 4);
      return { code: _wrap("int x = " + x + ";\nx += " + y + ";\nx *= " + z + ";\nx--;\nConsole.WriteLine(x);"), answer: String((x + y) * z - 1) };
    }
  ],
  cond: [
    function () {
      const a = _ri(10, 60), b = _ri(10, 60);
      return { code: _wrap("int a = " + a + ", b = " + b + ";\nif (a > b)\n    Console.WriteLine(a - b);\nelse\n    Console.WriteLine(b - a);"), answer: String(Math.abs(a - b)) };
    },
    function () {
      const a = _ri(20, 90), y = _ri(5, 15);
      return { code: _wrap("int a = " + a + ";\nif (a > 50)\n    a -= " + y + ";\nelse\n    a += " + y + ";\nConsole.WriteLine(a);"), answer: String(a > 50 ? a - y : a + y) };
    },
    function () {
      const a = _ri(1, 30);
      return { code: _wrap("int a = " + a + ";\nif (a % 2 == 0 && a > 10)\n    Console.WriteLine(\"A\");\nelse if (a % 2 == 0)\n    Console.WriteLine(\"B\");\nelse\n    Console.WriteLine(\"C\");"), answer: a % 2 === 0 ? (a > 10 ? "A" : "B") : "C" };
    }
  ],
  loop: [
    function () {
      const a = _ri(1, 4), s = _ri(1, 3), b = _ri(8, 14);
      let sum = 0; for (let i = a; i <= b; i += s) sum += i;
      return { code: _wrap("int s = 0;\nfor (int i = " + a + "; i <= " + b + "; i += " + s + ")\n    s += i;\nConsole.WriteLine(s);"), answer: String(sum) };
    },
    function () {
      const n = _ri(10, 20), k = _ri(3, 5);
      const out = []; for (let i = 1; i <= n; i++) if (i % k === 0) out.push(i);
      return { code: _wrap("for (int i = 1; i <= " + n + "; i++)\n{\n    if (i % " + k + " == 0)\n        Console.Write(i + \" \");\n}"), answer: out.join(" ") };
    },
    function () {
      const n = _pick([16, 32, 64, 100, 50, 40]);
      let m = n, c = 0; while (m > 1) { m = Math.floor(m / 2); c++; }
      return { code: _wrap("int n = " + n + ";\nint c = 0;\nwhile (n > 1)\n{\n    n /= 2;\n    c++;\n}\nConsole.WriteLine(c);"), answer: String(c) };
    },
    function () {
      const n = _ri(3, 6), m = _ri(2, 5);
      const out = []; for (let i = 1; i <= n; i++) out.push(i * m);
      return { code: _wrap("for (int i = 1; i <= " + n + "; i++)\n    Console.Write(i * " + m + " + \" \");"), answer: out.join(" ") };
    }
  ],
  arr: [
    function () {
      const a = []; for (let i = 0; i < 5; i++) a.push(_ri(1, 40));
      return { code: _wrap("int[] a = { " + a.join(", ") + " };\nint max = a[0];\nforeach (int x in a)\n    if (x > max) max = x;\nConsole.WriteLine(max);"), answer: String(Math.max.apply(null, a)) };
    },
    function () {
      const a = []; for (let i = 0; i < 6; i++) a.push(_ri(1, 20));
      const s = a.filter(function (x) { return x % 2 === 0; }).reduce(function (p, c) { return p + c; }, 0);
      return { code: _wrap("int[] a = { " + a.join(", ") + " };\nint s = 0;\nfor (int i = 0; i < a.Length; i++)\n    if (a[i] % 2 == 0) s += a[i];\nConsole.WriteLine(s);"), answer: String(s) };
    },
    function () {
      const a = []; for (let i = 0; i < 5; i++) a.push(_ri(1, 30));
      return { code: _wrap("int[] a = { " + a.join(", ") + " };\nConsole.WriteLine(a[1] + a[3]);\nConsole.WriteLine(a[a.Length - 1]);"), answer: (a[1] + a[3]) + " " + a[4] };
    }
  ],
  meth: [
    function () {
      const k = _ri(2, 5), b = _ri(1, 6), x = _ri(1, 6), y = _ri(1, 6);
      return { code: "using System;\n\nclass Program\n{\n    static int F(int x)\n    {\n        return x * " + k + " + " + b + ";\n    }\n\n    static void Main()\n    {\n        Console.WriteLine(F(" + x + ") + F(" + y + "));\n    }\n}", answer: String((x * k + b) + (y * k + b)) };
    },
    function () {
      const a = _ri(2, 9), b = _ri(2, 9);
      return { code: "using System;\n\nclass Program\n{\n    static int Max(int a, int b)\n    {\n        if (a > b) return a;\n        return b;\n    }\n\n    static void Main()\n    {\n        Console.WriteLine(Max(" + a + ", " + b + ") * 2);\n    }\n}", answer: String(Math.max(a, b) * 2) };
    }
  ],
  str: [
    function () {
      const w = _pick(["hello", "program", "student", "keyboard", "console", "variable"]);
      return { code: _wrap("string s = \"" + w + "\";\nConsole.WriteLine(s.Length);\nConsole.WriteLine(s.ToUpper());"), answer: w.length + " " + w.toUpperCase() };
    },
    function () {
      const w = _pick(["hello", "program", "student", "keyboard", "console"]);
      const i = _ri(0, w.length - 1);
      return { code: _wrap("string s = \"" + w + "\";\nConsole.WriteLine(s[" + i + "]);\nConsole.WriteLine(s[s.Length - 1]);"), answer: w[i] + " " + w[w.length - 1] };
    }
  ]
};

function generateCode(topic) {
  const keys = topic && topic !== "all" ? [topic] : Object.keys(GEN_TEMPLATES);
  const key = _pick(keys);
  const t = _pick(GEN_TEMPLATES[key]);
  const r = t();
  r.topic = key;
  return r;
}
function normAnswer(s) { return String(s).trim().split(/\s+/).join(" ").toLowerCase(); }
