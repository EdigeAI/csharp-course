// C# негіздері — сабақ мазмұны
// Әр сабақ: id, title, intro, sections[{h, p, code}], quiz[{q, options, answer, explain}]
const LESSONS = [
  {
    id: 1,
    title: "Кіріспе. Бірінші программа",
    intro: "C# — Microsoft жасаған заманауи объектіге бағытталған программалау тілі. Ол .NET платформасында жұмыс істейді және консольдік программалардан бастап сайттар мен ойындарға дейін жазуға мүмкіндік береді.",
    sections: [
      {
        h: "Программаның құрылымы",
        p: "Кез келген консольдік C# программасы үш бөліктен тұрады: <code>using</code> (қажетті кітапханаларды қосады), <code>class</code> (класс) және <code>Main</code> (программа осы жерден басталады).",
        code: `using System;

class Program
{
    static void Main()
    {
        Console.WriteLine("Сәлем, әлем!");
        Console.ReadKey();
    }
}`
      },
      {
        h: "Әр жол не істейді?",
        p: "<code>using System;</code> — <code>Console</code> сияқты стандартты кластарды қосады. <code>static void Main()</code> — программаның кіру нүктесі. <code>Console.WriteLine</code> — мәтінді экранға шығарады. <code>Console.ReadKey()</code> — пернені басқанша терезені жапспай ұстап тұрады. Әр команда <code>;</code> белгісімен аяқталады."
      },
      {
        h: "Комментарийлер",
        p: "Комментарий — программа орындалғанда ескерілмейтін түсіндірме мәтін. Бір жолдық комментарий <code>//</code> арқылы, көп жолдық <code>/* ... */</code> арқылы жазылады.",
        code: `// Бұл бір жолдық комментарий
/* Бұл көп жолдық
   комментарий */
Console.WriteLine("Комментарий экранға шықпайды");`
      }
    ],
    quiz: [
      {
        q: "C# программасы қай әдістен басталады?",
        options: ["Start()", "Main()", "Begin()", "Run()"],
        answer: 1,
        explain: "Программа Main() әдісінен басталады."
      },
      {
        q: "Мәтінді экранға шығаратын команда қайсы?",
        options: ["Console.ReadLine()", "Console.ReadKey()", "Console.WriteLine()", "Console.Clear()"],
        answer: 2,
        explain: "Console.WriteLine() мәтінді шығарып, келесі жолға өтеді."
      },
      {
        q: "Бір жолдық комментарий қалай жазылады?",
        options: ["# комментарий", "// комментарий", "<!-- комментарий -->", "-- комментарий"],
        answer: 1,
        explain: "C#-та бір жолдық комментарий // белгісімен басталады."
      }
    ]
  },
  {
    id: 2,
    title: "Айнымалылар және деректер типтері",
    intro: "Айнымалы — мәнді сақтайтын жадтағы атаулы орын. C# қатаң типтелген тіл, сондықтан айнымалыны жариялағанда оның типін көрсету керек.",
    sections: [
      {
        h: "Негізгі типтер",
        p: "Ең жиі қолданылатын типтер:<ul><li><code>int</code> — бүтін сан (−2 147 483 648 ... 2 147 483 647)</li><li><code>double</code> — нақты сан (бөлшек бөлігімен)</li><li><code>string</code> — мәтін</li><li><code>char</code> — бір таңба</li><li><code>bool</code> — логикалық мән (<code>true</code> немесе <code>false</code>)</li></ul>",
        code: `int age = 19;
double price = 125.5;
string name = "Айгерім";
char grade = 'A';
bool isStudent = true;

Console.WriteLine(name + ", " + age + " жас");`
      },
      {
        h: "Айнымалы атауының ережесі",
        p: "Атау әріптен немесе <code>_</code> белгісінен басталуы керек, цифрдан басталмайды. Бос орын болмайды. Регистр маңызды: <code>age</code> және <code>Age</code> — әртүрлі айнымалылар. Атау мағыналы болғаны жөн."
      },
      {
        h: "Тұрақты (const)",
        p: "Мәні өзгермейтін шаманы <code>const</code> арқылы жариялайды.",
        code: `const double PI = 3.14159;
const int N = 5;`
      },
      {
        h: "Типті түрлендіру",
        p: "Кішірек типті үлкенірек типке өздігінен түрлендіруге болады (<code>int</code> → <code>double</code>). Керісінше жағдайда <b>түрлендіруді анық жазу</b> керек.",
        code: `int a = 7;
double b = a;          // автоматты түрде
double c = 9.8;
int d = (int)c;        // d = 9, бөлшек бөлігі кесіледі`
      }
    ],
    quiz: [
      {
        q: "Бөлшек санды сақтау үшін қай тип қолайлы?",
        options: ["int", "double", "string", "bool"],
        answer: 1,
        explain: "double — нақты (бөлшек) сандарға арналған тип."
      },
      {
        q: "bool типті айнымалы қандай мән қабылдай алады?",
        options: ["Кез келген сан", "Тек true немесе false", "Мәтін", "Бір таңба"],
        answer: 1,
        explain: "bool тек true (ақиқат) немесе false (жалған) мәнін қабылдайды."
      },
      {
        q: "int d = (int)9.8; болса, d неге тең?",
        options: ["10", "9.8", "9", "Қате шығады"],
        answer: 2,
        explain: "int-ке түрлендіргенде бөлшек бөлігі кесіліп тасталады, нәтиже 9."
      }
    ]
  },
  {
    id: 3,
    title: "Енгізу және шығару",
    intro: "Программа пайдаланушымен деректер алмасуы үшін консольге мәлімет шығарып, пернетақтадан енгізілген мәндерді оқуы керек.",
    sections: [
      {
        h: "Шығару",
        p: "<code>Console.Write()</code> мәтінді шығарып, курсорды сол жолда қалдырады. <code>Console.WriteLine()</code> шығарғаннан кейін келесі жолға өтеді.",
        code: `Console.Write("Аты: ");
Console.WriteLine("Дана");
Console.WriteLine("a + b = " + (3 + 4));`
      },
      {
        h: "Енгізу",
        p: "<code>Console.ReadLine()</code> пайдаланушы енгізген жолды <b>string</b> түрінде қайтарады. Санды алу үшін оны түрлендіру керек: <code>Convert.ToInt32()</code>, <code>Convert.ToDouble()</code> немесе <code>int.Parse()</code>.",
        code: `Console.Write("Атыңыз: ");
string name = Console.ReadLine();

Console.Write("Жасыңыз: ");
int age = Convert.ToInt32(Console.ReadLine());

Console.Write("Бойыңыз (м): ");
double height = Convert.ToDouble(Console.ReadLine());

Console.WriteLine(name + ", " + age + " жас, бойы " + height + " м");`
      },
      {
        h: "Қазақша әріптер",
        p: "Қазақша әріптер дұрыс шығуы үшін программаның басына мына жолды қосыңыз:",
        code: `Console.OutputEncoding = System.Text.Encoding.UTF8;`
      }
    ],
    quiz: [
      {
        q: "Console.ReadLine() қандай типті мән қайтарады?",
        options: ["int", "double", "string", "char"],
        answer: 2,
        explain: "ReadLine() әрқашан мәтін (string) қайтарады, санға Convert арқылы түрлендіреміз."
      },
      {
        q: "Write және WriteLine айырмашылығы неде?",
        options: [
          "Айырмашылығы жоқ",
          "WriteLine шығарған соң келесі жолға өтеді",
          "Write тек сан шығарады",
          "WriteLine тек мәтін шығарады"
        ],
        answer: 1,
        explain: "WriteLine соңында жаңа жолға өтеді, Write өтпейді."
      },
      {
        q: "Енгізілген жолды нақты санға қалай түрлендіреміз?",
        options: ["Convert.ToDouble()", "Console.Double()", "double.Write()", "Convert.ToString()"],
        answer: 0,
        explain: "Convert.ToDouble() жолды нақты санға түрлендіреді."
      }
    ]
  },
  {
    id: 4,
    title: "Операторлар",
    intro: "Оператор — мәндермен амал орындайтын таңба. Операторлар арифметикалық, салыстыру және логикалық болып бөлінеді.",
    sections: [
      {
        h: "Арифметикалық операторлар",
        p: "<code>+</code> қосу, <code>-</code> алу, <code>*</code> көбейту, <code>/</code> бөлу, <code>%</code> қалдық. Екі бүтін санды бөлгенде нәтиже де бүтін болады: <code>7 / 2 = 3</code>.",
        code: `int a = 7, b = 2;
Console.WriteLine(a + b);        // 9
Console.WriteLine(a / b);        // 3  (бүтін бөлу)
Console.WriteLine(a % b);        // 1  (қалдық)
Console.WriteLine(a / 2.0);      // 3.5`
      },
      {
        h: "Қысқартылған жазу",
        p: "<code>x += 5</code> дегені <code>x = x + 5</code> дегенмен бірдей. <code>x++</code> мәнді 1-ге арттырады, <code>x--</code> 1-ге кемітеді.",
        code: `int x = 10;
x += 5;   // 15
x++;      // 16
x--;      // 15`
      },
      {
        h: "Салыстыру және логикалық операторлар",
        p: "Салыстыру: <code>==</code> тең, <code>!=</code> тең емес, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>. Логикалық: <code>&amp;&amp;</code> (және), <code>||</code> (немесе), <code>!</code> (жоқ). Нәтижесі әрқашан <code>bool</code>.",
        code: `int a = 5;
bool r1 = a > 3 && a < 10;   // true
bool r2 = a == 5 || a == 6;  // true
bool r3 = !(a > 3);          // false`
      },
      {
        h: "Math класы",
        p: "Математикалық функциялар <code>Math</code> класында жинақталған.",
        code: `Math.Pow(2, 3);     // 8   (дәреже)
Math.Sqrt(16);      // 4   (түбір)
Math.Abs(-7);       // 7   (модуль)
Math.Round(2.6);    // 3
Math.PI;            // 3.14159...`
      }
    ],
    quiz: [
      {
        q: "7 / 2 өрнегінің нәтижесі (екеуі де int) неге тең?",
        options: ["3.5", "4", "3", "3.0"],
        answer: 2,
        explain: "Екі бүтін санды бөлгенде нәтиже бүтін болады, бөлшек бөлігі кесіледі."
      },
      {
        q: "% операторы не істейді?",
        options: ["Пайыз есептейді", "Бөлудің қалдығын табады", "Көбейтеді", "Дәрежеге шығарады"],
        answer: 1,
        explain: "% — бөлгендегі қалдықты қайтарады. Мысалы, 7 % 2 = 1."
      },
      {
        q: "'Және' логикалық операторы қайсы?",
        options: ["||", "!", "&&", "=="],
        answer: 2,
        explain: "&& — 'және', || — 'немесе', ! — 'жоқ'."
      }
    ]
  },
  {
    id: 5,
    title: "Шартты операторлар (if, switch)",
    intro: "Шартты операторлар программаның жұмысын шартқа байланысты тармақтайды: бір шарт орындалса бір әрекет, орындалмаса басқасы.",
    sections: [
      {
        h: "if, else if, else",
        p: "Шарт жақша ішінде жазылады және <code>bool</code> нәтиже беруі керек. Жоғарыдан төмен қарай бірінші ақиқат шарттың блогы ғана орындалады.",
        code: `Console.Write("Бағаңыз (0-100): ");
int score = Convert.ToInt32(Console.ReadLine());

if (score >= 90)
    Console.WriteLine("Өте жақсы");
else if (score >= 70)
    Console.WriteLine("Жақсы");
else if (score >= 50)
    Console.WriteLine("Қанағаттанарлық");
else
    Console.WriteLine("Қанағаттанарлықсыз");`
      },
      {
        h: "switch",
        p: "Бір айнымалының бірнеше нақты мәніне байланысты таңдау жасағанда <code>switch</code> қолайлы. Әр <code>case</code> соңында <code>break</code> болуы керек.",
        code: `Console.Write("Апта күнінің нөмірі (1-3): ");
int day = Convert.ToInt32(Console.ReadLine());

switch (day)
{
    case 1:
        Console.WriteLine("Дүйсенбі");
        break;
    case 2:
        Console.WriteLine("Сейсенбі");
        break;
    case 3:
        Console.WriteLine("Сәрсенбі");
        break;
    default:
        Console.WriteLine("Басқа күн");
        break;
}`
      },
      {
        h: "Үшмүшелі оператор",
        p: "Қысқа шартты өрнек үшін: <code>шарт ? мән1 : мән2</code>.",
        code: `int a = 4;
string res = (a % 2 == 0) ? "жұп" : "тақ";
Console.WriteLine(res);   // жұп`
      }
    ],
    quiz: [
      {
        q: "switch ішінде ешбір case сәйкес келмесе, қай блок орындалады?",
        options: ["else", "default", "break", "end"],
        answer: 1,
        explain: "Ешбір case сәйкес келмесе, default блогы орындалады."
      },
      {
        q: "if шартының нәтижесі қандай типті болуы керек?",
        options: ["int", "string", "bool", "double"],
        answer: 2,
        explain: "Шарт әрқашан bool (true/false) мәнін беруі керек."
      },
      {
        q: "a = 4 болса, (a % 2 == 0) ? \"жұп\" : \"тақ\" нәтижесі қандай?",
        options: ["тақ", "жұп", "true", "Қате"],
        answer: 1,
        explain: "4 % 2 = 0, шарт ақиқат, сондықтан 'жұп' қайтарылады."
      }
    ]
  },
  {
    id: 6,
    title: "Циклдар",
    intro: "Цикл — бір әрекетті бірнеше рет қайталайтын құрылым. C#-та үш негізгі цикл бар: <code>for</code>, <code>while</code>, <code>do...while</code>.",
    sections: [
      {
        h: "for циклі",
        p: "Қайталау саны алдын ала белгілі болғанда қолданылады. Үш бөлімнен тұрады: бастапқы мән; жалғасу шарты; әр қадамнан кейінгі өзгеріс.",
        code: `// 1-ден 10-ға дейінгі сандардың қосындысы
int sum = 0;
for (int i = 1; i <= 10; i++)
{
    sum += i;
}
Console.WriteLine("Қосынды = " + sum);   // 55`
      },
      {
        h: "while циклі",
        p: "Шартты <b>алдымен</b> тексереді. Шарт басында жалған болса, цикл денесі бір рет те орындалмайды.",
        code: `int i = 1;
while (i <= 5)
{
    Console.WriteLine(i);
    i++;
}`
      },
      {
        h: "do...while циклі",
        p: "Шартты <b>соңында</b> тексереді, сондықтан цикл денесі кемінде бір рет орындалады.",
        code: `int i = 1;
do
{
    Console.WriteLine(i);
    i++;
} while (i <= 5);`
      },
      {
        h: "break және continue",
        p: "<code>break</code> циклді толық тоқтатады, <code>continue</code> ағымдағы қадамды өткізіп, келесісіне көшеді.",
        code: `for (int i = 1; i <= 10; i++)
{
    if (i == 3) continue;   // 3-ті өткізіп жібереді
    if (i == 7) break;      // 7-де тоқтайды
    Console.WriteLine(i);
}`
      }
    ],
    quiz: [
      {
        q: "Цикл денесі кемінде бір рет орындалуы кепілдендірілген цикл қайсы?",
        options: ["for", "while", "do...while", "foreach"],
        answer: 2,
        explain: "do...while шартты соңында тексереді, сондықтан дене кемінде бір рет орындалады."
      },
      {
        q: "for (int i = 1; i <= 10; i++) циклі неше рет қайталанады?",
        options: ["9", "10", "11", "Шексіз"],
        answer: 1,
        explain: "i мәні 1-ден 10-ға дейін, яғни 10 рет."
      },
      {
        q: "continue не істейді?",
        options: [
          "Циклді толық тоқтатады",
          "Ағымдағы қадамды өткізіп, келесісіне көшеді",
          "Программаны аяқтайды",
          "Циклді басынан бастайды"
        ],
        answer: 1,
        explain: "continue ағымдағы қайталауды тастап, келесі қайталауға өтеді."
      }
    ]
  },
  {
    id: 7,
    title: "Массивтер",
    intro: "Массив — бірдей типті бірнеше элементті бір атаумен сақтайтын құрылым. Элементтер нөмірі (индекс) <b>0-ден</b> басталады.",
    sections: [
      {
        h: "Бір өлшемді массив",
        p: "Массивті құрғанда өлшемін көрсетеміз немесе мәндерін бірден жазамыз. Ұзындығын <code>Length</code> қасиеті береді.",
        code: `int[] a = new int[5];          // 5 элемент, барлығы 0
int[] b = { 4, 8, 15, 16, 23 };

b[0] = 10;                     // бірінші элементті өзгерту
Console.WriteLine(b[2]);       // 15
Console.WriteLine(b.Length);   // 5`
      },
      {
        h: "Массивті цикл арқылы өңдеу",
        p: "Индекс арқылы <code>for</code>, не барлық элементті оқу үшін <code>foreach</code> қолданылады.",
        code: `int[] a = { 3, 9, 1, 7 };

int max = a[0];
for (int i = 1; i < a.Length; i++)
{
    if (a[i] > max)
        max = a[i];
}
Console.WriteLine("Ең үлкені: " + max);

foreach (int x in a)
    Console.Write(x + " ");`
      },
      {
        h: "Екі өлшемді массив (матрица)",
        p: "Матрица жолдар мен бағандардан тұрады. Элементке екі индекспен жүгінеміз: <code>a[i, j]</code>. Кездейсоқ сандар үшін <code>Random</code> класы қолданылады.",
        code: `const int N = 3;
int[,] a = new int[N, N];
Random rnd = new Random();

for (int i = 0; i < N; i++)
{
    for (int j = 0; j < N; j++)
    {
        a[i, j] = rnd.Next(0, 10);
        Console.Write(a[i, j] + " ");
    }
    Console.WriteLine();
}`
      }
    ],
    quiz: [
      {
        q: "Массивтің бірінші элементінің индексі қандай?",
        options: ["1", "0", "-1", "Length"],
        answer: 1,
        explain: "C#-та индекстер 0-ден басталады."
      },
      {
        q: "int[] a = new int[5]; массивінің соңғы элементі қайсы?",
        options: ["a[5]", "a[4]", "a[6]", "a[0]"],
        answer: 1,
        explain: "5 элементті массивтің индекстері 0-ден 4-ке дейін."
      },
      {
        q: "Екі өлшемді массивтің элементіне қалай жүгінеміз?",
        options: ["a[i][j]", "a(i, j)", "a[i, j]", "a{i, j}"],
        answer: 2,
        explain: "C#-тағы int[,] массивіне a[i, j] түрінде жүгінеміз."
      }
    ]
  },
  {
    id: 8,
    title: "Әдістер (функциялар)",
    intro: "Әдіс — аты бар, қайта-қайта шақыруға болатын код блогы. Ол программаны бөліктерге бөліп, қайталанатын кодты азайтады.",
    sections: [
      {
        h: "Әдісті жариялау және шақыру",
        p: "Әдіс қайтаратын мән типін, атын және параметрлерін көрсетеміз. Мән қайтармаса, тип ретінде <code>void</code> жазылады. Мәнді <code>return</code> арқылы қайтарамыз.",
        code: `using System;

class Program
{
    static int Sum(int a, int b)
    {
        return a + b;
    }

    static void Hello(string name)
    {
        Console.WriteLine("Сәлем, " + name + "!");
    }

    static void Main()
    {
        int r = Sum(3, 4);
        Console.WriteLine(r);      // 7
        Hello("Дана");
    }
}`
      },
      {
        h: "Массивті параметр ретінде беру",
        p: "Әдіске массивті де беруге болады. Массив сілтеме арқылы беріледі, сондықтан әдіс ішінде өзгерту түпнұсқаға әсер етеді.",
        code: `static int MaxOf(int[] arr)
{
    int max = arr[0];
    foreach (int x in arr)
        if (x > max) max = x;
    return max;
}

// Main ішінде:
int[] a = { 3, 9, 1 };
Console.WriteLine(MaxOf(a));   // 9`
      }
    ],
    quiz: [
      {
        q: "Мән қайтармайтын әдістің қайтару типі қандай?",
        options: ["null", "void", "empty", "none"],
        answer: 1,
        explain: "Мән қайтармайтын әдіс void деп жарияланады."
      },
      {
        q: "Әдістен мәнді қайтаратын кілт сөз қайсы?",
        options: ["back", "give", "return", "out"],
        answer: 2,
        explain: "Мәнді return арқылы қайтарамыз."
      },
      {
        q: "static int Sum(int a, int b) әдісі нені қайтарады?",
        options: ["Мәтін", "int типті мән", "Ештеңе қайтармайды", "bool мәні"],
        answer: 1,
        explain: "Қайтару типі int болғандықтан, әдіс бүтін сан қайтарады."
      }
    ]
  },
  {
    id: 9,
    title: "Файлдармен жұмыс",
    intro: "Файлға жазылған мәліметтер программа жабылған соң да сақталады. C#-та мәтіндік файлмен жұмыс үшін <code>System.IO</code> кеңістігі қолданылады.",
    sections: [
      {
        h: "Файлға жазу",
        p: "<code>StreamWriter</code> файлды жазу үшін ашады. Файл жоқ болса, жаңасы құрылады. Жұмыс біткен соң файлды <code>Close()</code> арқылы жабу керек.",
        code: `using System;
using System.IO;

class Program
{
    static void Main()
    {
        StreamWriter fw = new StreamWriter("magazin.txt");
        fw.WriteLine("Әмбебап");
        fw.WriteLine("Азық-түлік");
        fw.Close();
    }
}`
      },
      {
        h: "Файлдан оқу",
        p: "<code>StreamReader</code> файлды оқу үшін ашады. <code>EndOfStream</code> файл соңына жеткенін білдіреді.",
        code: `StreamReader fr = new StreamReader("magazin.txt");

while (!fr.EndOfStream)
{
    string line = fr.ReadLine();
    Console.WriteLine(line);
}

fr.Close();`
      },
      {
        h: "Қысқа жол",
        p: "Шағын файлдар үшін <code>File</code> класы бәрін бір команда арқылы орындайды.",
        code: `string[] names = { "Дана", "Арман", "Айгүл" };
File.WriteAllLines("names.txt", names);

string[] read = File.ReadAllLines("names.txt");
foreach (string s in read)
    Console.WriteLine(s);

if (File.Exists("names.txt"))
    Console.WriteLine("Файл бар");`
      }
    ],
    quiz: [
      {
        q: "Файлға мәтін жазу үшін қай класс қолданылады?",
        options: ["StreamReader", "StreamWriter", "Console", "Math"],
        answer: 1,
        explain: "StreamWriter файлға жазады, StreamReader файлдан оқиды."
      },
      {
        q: "Файл соңына жеткенін қай қасиет көрсетеді?",
        options: ["Length", "Count", "EndOfStream", "Exists"],
        answer: 2,
        explain: "EndOfStream файл соңына жеткенде true болады."
      },
      {
        q: "Файл бар-жоғын қай әдіс тексереді?",
        options: ["File.Exists()", "File.Find()", "File.Check()", "File.Has()"],
        answer: 0,
        explain: "File.Exists() файлдың дискіде бар-жоғын тексереді."
      }
    ]
  }
];
