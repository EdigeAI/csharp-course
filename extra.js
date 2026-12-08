// Қосымша: бейне сілтемелер және сұрақтар қоры (тест әр жолы кездейсоқ жасалады)
// БЕЙНЕ: "id" өрісіне YouTube бейнесінің ID-сін қойсаңыз (youtube.com/watch?v=ОСЫ_ЖЕР), плеер сабақ ішінде шығады.
// ID бос болса — YouTube іздеу сілтемесі көрсетіледі.
const QUIZ_SIZE = 5;
const PASS_RATIO = 0.6;

const VIDEOS = {
  1: { query: "C# кіріспе бірінші программа Hello World", id: "JJJQVmqSlGw" },
  2: { query: "C# айнымалылар және деректер типтері int double string", id: "353l_S2NQXc" },
  3: { query: "C# Console.ReadLine Console.WriteLine енгізу шығару", id: "Xeid_fRsTrU" },
  4: { query: "C# операторлар арифметикалық логикалық", id: "1RDJe48Rgpo" },
  5: { query: "C# if else switch шартты операторлар", id: "OreRoEfs2mw" },
  6: { query: "C# циклдар for while do while", id: "yeI07dThlVY" },
  7: { query: "C# массивтер array foreach", id: "YpRSnUkepv8" },
  8: { query: "C# әдістер функциялар static void return", id: "XxqBQp2FxVY" },
  9: { query: "C# файлдармен жұмыс StreamWriter StreamReader", id: "ceoA7_4TljE" }
};

function _ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function _numOpts(ans) {
  const s = new Set([ans]);
  const cand = [ans + 1, ans - 1, ans + 2, ans - 2, ans * 2, ans + 3];
  cand.forEach(function (c) { if (s.size < 4 && c >= 0) s.add(c); });
  let k = 4;
  while (s.size < 4) s.add(ans + k++);
  const arr = Array.from(s).map(String);
  return arr;
}
function _q(q, options, answerText, explain) {
  return { q: q, options: options, answer: options.indexOf(String(answerText)), explain: explain };
}

// Әр сабақтың қосымша сұрақтары (қор = lessons.js-тегі 3 + осылар)
const EXTRA_QUIZ = {
  1: [
    { q: "Main әдісі не үшін қажет?", options: ["Программа осы жерден басталады", "Файл жояды", "Түсті өзгертеді", "Интернетке қосылады"], answer: 0, explain: "Main — программаның кіру нүктесі." },
    { q: "Console.WriteLine не істейді?", options: ["Экранға шығарып, жаңа жолға өтеді", "Пернені күтеді", "Санды оқиды", "Программаны жабады"], answer: 0, explain: "WriteLine мәтінді шығарып, келесі жолға өтеді." },
    { q: "C# программалары қай платформада жұмыс істейді?", options: [".NET", "Photoshop", "Excel", "Android Studio ғана"], answer: 0, explain: "C# тілі .NET платформасында орындалады." },
    { q: "Бір жолды комментарий қалай жазылады?", options: ["// комментарий", "## комментарий", "<!-- -->", "-- комментарий"], answer: 0, explain: "C#-та бір жолды комментарий // арқылы жазылады." },
    { q: "C#-та нұсқаудың соңына қандай таңба қойылады?", options: [";", ".", ":", ","], answer: 0, explain: "Әр нұсқау нүктелі үтірмен аяқталады." }
  ],
  2: [
    { q: "int типі қандай мән сақтайды?", options: ["Бүтін сан", "Бөлшек сан", "Мәтін", "true/false"], answer: 0, explain: "int — бүтін сандар үшін." },
    { q: "Бөлшек сан сақтау үшін қай тип қолайлы?", options: ["double", "int", "bool", "char"], answer: 0, explain: "double бөлшек сандарды сақтайды." },
    { q: "bool типі қандай мәндер қабылдайды?", options: ["true және false", "0 мен 100", "Кез келген мәтін", "Тек бүтін сандар"], answer: 0, explain: "bool тек true немесе false болады." },
    { q: "char типіндегі мән қалай жазылады?", options: ["'A' (жалғыз тырнақша)", "\"A\" (қос тырнақша)", "[A]", "<A>"], answer: 0, explain: "char — жалғыз таңба, жалғыз тырнақшада жазылады." },
    { q: "Мәтін сақтау үшін қай тип қолданылады?", options: ["string", "int", "double", "bool"], answer: 0, explain: "string — мәтін типі." }
  ],
  3: [
    { q: "Console.ReadLine() қандай типті қайтарады?", options: ["string", "int", "double", "bool"], answer: 0, explain: "ReadLine әрқашан мәтін (string) қайтарады." },
    { q: "Мәтінді бүтін санға айналдыру үшін не қолданылады?", options: ["int.Parse()", "Console.Write()", "string.Join()", "Math.Abs()"], answer: 0, explain: "int.Parse(мәтін) мәтінді int-ке айналдырады." },
    { q: "Console.Write мен Console.WriteLine айырмашылығы неде?", options: ["Write жаңа жолға өтпейді", "Write ештеңе шығармайды", "Айырмашылық жоқ", "WriteLine санды оқиды"], answer: 0, explain: "Write курсорды сол жолда қалдырады." },
    { q: "$\"Сәлем, {name}\" жазбасы нені білдіреді?", options: ["Жол интерполяциясы", "Цикл", "Массив", "Файл ашу"], answer: 0, explain: "$ белгісі жол ішіне айнымалы мәнін {} арқылы қоюға мүмкіндік береді." },
    { q: "Console.ReadKey() не істейді?", options: ["Пернеге басуды күтеді", "Файл оқиды", "Санды есептейді", "Экранды тазалайды"], answer: 0, explain: "ReadKey пернені басқанша программаны тоқтатып тұрады." }
  ],
  4: [
    { q: "% операторы не береді?", options: ["Бөлудің қалдығын", "Пайызды", "Көбейтіндіні", "Дәрежені"], answer: 0, explain: "a % b — a-ны b-ға бөлгендегі қалдық." },
    { q: "== мен = айырмашылығы қандай?", options: ["== салыстырады, = мән меншіктейді", "== мән меншіктейді, = салыстырады", "Екеуі бірдей", "== тек мәтінге арналған"], answer: 0, explain: "= меншіктеу, == теңдікті тексеру." },
    function () {
      const a = _ri(10, 40), b = _ri(3, 9);
      return _q("int a = " + a + ", b = " + b + "; a % b нәтижесі қандай?", _numOpts(a % b), a % b, a + " бөлінгенде " + b + "-ға қалдық " + (a % b) + " болады.");
    },
    function () {
      const a = _ri(10, 40), b = _ri(3, 9);
      return _q("int a = " + a + ", b = " + b + "; a / b нәтижесі қандай? (бүтін бөлу)", _numOpts(Math.floor(a / b)), Math.floor(a / b), "int-ті int-ке бөлгенде бөлшек бөлігі қиылады.");
    },
    function () {
      const x = _ri(2, 9), y = _ri(2, 9);
      return _q("int x = " + x + "; x += " + y + "; Соңында x неге тең?", _numOpts(x + y), x + y, "x += y — x = x + y дегенмен бірдей.");
    }
  ],
  5: [
    { q: "if жақшасындағы шарт қандай типті болуы керек?", options: ["bool", "string", "char", "double"], answer: 0, explain: "Шарт true немесе false болуы керек." },
    { q: "else блогы қашан орындалады?", options: ["if шарты жалған болғанда", "if шарты ақиқат болғанда", "Әрқашан", "Ешқашан"], answer: 0, explain: "else — if шарты орындалмаған жағдай." },
    { q: "switch ішінде case соңында break не үшін керек?", options: ["Келесі case-ке өтіп кетпеу үшін", "Программаны жабу үшін", "Айнымалы жариялау үшін", "Файлды сақтау үшін"], answer: 0, explain: "break case-тен шығуды қамтамасыз етеді." },
    { q: "&& операторы нені білдіреді?", options: ["Және (екі шарт та ақиқат)", "Немесе", "Емес", "Теңдік"], answer: 0, explain: "&& — логикалық ЖӘНЕ." },
    { q: "|| операторы қашан true береді?", options: ["Кемінде бір шарт ақиқат болса", "Екеуі де жалған болса", "Тек екеуі де ақиқат болса", "Ешқашан"], answer: 0, explain: "|| — логикалық НЕМЕСЕ." }
  ],
  6: [
    { q: "while циклі шартты қашан тексереді?", options: ["Цикл алдында", "Цикл соңында", "Тексермейді", "Тек бір рет"], answer: 0, explain: "while — алдын ала шарт тексереді." },
    { q: "do-while циклі кемінде неше рет орындалады?", options: ["1", "0", "2", "Шексіз"], answer: 0, explain: "do-while шартты соңында тексереді, сондықтан дене кемінде 1 рет орындалады." },
    { q: "break операторы не істейді?", options: ["Циклді тоқтатады", "Келесі итерацияға өтеді", "Программаны өшіреді", "Санды көбейтеді"], answer: 0, explain: "break циклден бірден шығарады." },
    function () {
      const n = _ri(3, 9);
      return _q("for (int i = 0; i < " + n + "; i++) цикл денесі неше рет орындалады?", _numOpts(n), n, "i 0-ден " + (n - 1) + "-ге дейін өзгереді — " + n + " рет.");
    },
    function () {
      const n = _ri(3, 6);
      const s = n * (n + 1) / 2;
      return _q("int s = 0; for (int i = 1; i <= " + n + "; i++) s += i; Соңында s неге тең?", _numOpts(s), s, "1-ден " + n + "-ге дейінгі сандар қосындысы " + s + ".");
    }
  ],
  7: [
    { q: "int[] a = new int[5]; массивінің индекстері қандай?", options: ["0-ден 4-ке дейін", "1-ден 5-ке дейін", "0-ден 5-ке дейін", "1-ден 4-ке дейін"], answer: 0, explain: "Индекстеу 0-ден басталады." },
    { q: "Массив ұзындығын қай қасиет береді?", options: ["Length", "Count()", "Size", "Len"], answer: 0, explain: "a.Length — массив элементтерінің саны." },
    { q: "Массивтің соңғы элементі қалай алынады?", options: ["a[a.Length - 1]", "a[a.Length]", "a[-1]", "a.Last"], answer: 0, explain: "Соңғы индекс — Length - 1." },
    { q: "foreach циклі не үшін қолданылады?", options: ["Массив элементтерін бір-бірлеп аралау", "Файл жою", "Санды дөңгелектеу", "Жаңа класс жасау"], answer: 0, explain: "foreach жинақтың әр элементін аралайды." },
    { q: "Массивті өсу ретімен сұрыптайтын әдіс қайсы?", options: ["Array.Sort(a)", "Array.Find(a)", "a.Add()", "Math.Sort(a)"], answer: 0, explain: "Array.Sort массивті сұрыптайды." }
  ],
  8: [
    { q: "void деген не білдіреді?", options: ["Әдіс ешқандай мән қайтармайды", "Әдіс int қайтарады", "Әдіс мәтін қайтарады", "Әдіс жабық"], answer: 0, explain: "void — қайтарылатын мән жоқ." },
    { q: "return операторы не істейді?", options: ["Әдістен мән қайтарып, шығарады", "Цикл бастайды", "Файл ашады", "Айнымалы жояды"], answer: 0, explain: "return әдісті аяқтап, нәтижені қайтарады." },
    { q: "Әдіс жақшасында жазылатын айнымалылар қалай аталады?", options: ["Параметрлер", "Комментарийлер", "Кластар", "Массивтер"], answer: 0, explain: "Параметрлер — әдіске берілетін мәндер." },
    function () {
      const a = _ri(2, 9), b = _ri(2, 9);
      return _q("static int Sum(int a, int b) { return a + b; } Sum(" + a + ", " + b + ") неге тең?", _numOpts(a + b), a + b, "Әдіс екі санның қосындысын қайтарады.");
    },
    { q: "Әдіс атының алдындағы int нені көрсетеді?", options: ["Қайтарылатын мәннің типін", "Параметр санын", "Класс атын", "Файл атын"], answer: 0, explain: "Бұл — қайтару типі." }
  ],
  9: [
    { q: "Файлмен жұмыс істеу үшін қай кеңістік қосылады?", options: ["System.IO", "System.Math", "System.Net", "System.Text.Json"], answer: 0, explain: "using System.IO; файл кластарын береді." },
    { q: "Файлдың бар-жоғын тексеру әдісі қайсы?", options: ["File.Exists()", "File.Open()", "File.Has()", "File.Find()"], answer: 0, explain: "File.Exists(жол) true/false қайтарады." },
    { q: "File.AppendAllText не істейді?", options: ["Файл соңына мәтін қосады", "Файлды жояды", "Файлды қайта атайды", "Файлды көшіреді"], answer: 0, explain: "Append — қосу, бар мәтінді өшірмейді." },
    { q: "File.WriteAllText бұрынғы мәтінмен не істейді?", options: ["Үстінен жазып жібереді", "Сақтап қалады", "Соңына қосады", "Қате береді"], answer: 0, explain: "WriteAllText файлды қайта жазады." },
    { q: "StreamWriter-мен жұмыс біткенде не істеу керек?", options: ["Close() немесе using арқылы жабу", "Ештеңе керек емес", "Файлды жою", "Console.Clear()"], answer: 0, explain: "Ағынды жабу деректің файлға толық жазылуын қамтамасыз етеді." }
  ]
};

function _shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

// Әр тапсыру сайын: қордан 5 кездейсоқ сұрақ, жауап нұсқалары араласады
function generateQuiz(lesson) {
  const raw = lesson.quiz.concat(EXTRA_QUIZ[lesson.id] || []).map(function (x) {
    return typeof x === "function" ? x() : x;
  });
  return _shuffle(raw).slice(0, QUIZ_SIZE).map(function (item) {
    const correctText = item.options[item.answer];
    const opts = _shuffle(item.options);
    return { q: item.q, options: opts, answer: opts.indexOf(correctText), explain: item.explain };
  });
}
