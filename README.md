# C# негіздері — сабақ платформасы

Файлдар: `index.html`, `style.css`, `lessons.js` (сабақтар мен тесттер), `app.js` (логика),
`firebase-config.js` (баптау), `firestore.rules` (қауіпсіздік ережелері).

## 1. Firebase баптау (тегін)

1. https://console.firebase.google.com → **Add project** (атын қойыңыз, Analytics керек емес).
2. **Build → Authentication → Get started → Sign-in method → Google → Enable** (support email таңдап, Save).
3. **Build → Firestore Database → Create database** (production mode, жақын аймақ).
4. **Firestore → Rules** қойындысына `firestore.rules` мазмұнын көшіріп, `ADMIN_EMAIL_HERE` орнына
   өз Gmail-іңізді жазып, **Publish** басыңыз.
5. **Project settings (⚙) → Your apps → Web (`</>`)** → қолданбаны тіркеңіз → шыққан `firebaseConfig`
   мәндерін `firebase-config.js` ішіне көшіріңіз. Сонда `ADMIN_EMAILS` ішіне де өз Gmail-іңізді жазыңыз.

## 2. Интернетке шығару (GitHub Pages, тегін)

1. https://github.com → **New repository** (мысалы `csharp-course`, Public).
2. **Add file → Upload files** → папкадағы барлық файлды жүктеп, **Commit**.
3. **Settings → Pages → Branch: main, / (root) → Save**.
4. 1-2 минуттан кейін сайт `https://ЛОГИНІҢІЗ.github.io/csharp-course/` мекенжайында ашылады. Осы сілтемені студенттерге беріңіз.
5. **Маңызды:** Firebase → **Authentication → Settings → Authorized domains → Add domain** →
   `ЛОГИНІҢІЗ.github.io` қосыңыз. Қоспасаңыз, Google арқылы кіру қате береді.

## 3. Тексеру

- Сілтемені ашыңыз → Google-мен кіріңіз → бір сабақтың тестін тапсырыңыз.
- Админ email-мен кірсеңіз, сол жақ менюде **"Студенттер нәтижесі"** пайда болады (кесте + CSV жүктеу).

Firebase баптамасын толтырмай ашсаңыз, сайт демо режимде жұмыс істейді (прогресс тек сол браузерде).
