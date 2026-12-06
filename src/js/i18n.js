/*
 * i18n.js — dictionaries (kk / ru / en) and setLanguage().
 * Loaded in <head> without defer so that the "js" class and <html lang>
 * are set before the first paint; translations are applied on DOMContentLoaded.
 * Every dictionary must have exactly the same keys.
 */
(function () {
  'use strict';

  var SUPPORTED = ['kk', 'ru', 'en'];
  var DEFAULT_LANG = 'en';
  var STORAGE_KEY = 'lang';

  var I18N = {
    en: {
      'meta.title': 'Bekezhan Argin — Information Systems student and backend engineer',
      'meta.description': 'Personal website of Bekezhan Argin: Information Systems student at KBTU and backend engineer at Versola.',
      'nf.metaTitle': 'Page not found — Bekezhan Argin',
      'nf.metaDescription': "The requested page was not found. Go back to the home page of Bekezhan Argin's personal website.",

      'a11y.skip': 'Skip to main content',
      'a11y.home': 'Bekezhan Argin — home',
      'a11y.logoAlt': 'BA monogram',
      'a11y.nav': 'Main navigation',
      'a11y.lang': 'Choose language',
      'a11y.menu': 'Menu',
      'a11y.newTab': ' (opens in a new tab)',

      'nav.education': 'Education',
      'nav.subjects': 'Courses',
      'nav.activities': 'Activities',
      'nav.projects': 'Projects',
      'nav.plans': 'Plans',
      'nav.contact': 'Contact',
      'nav.privacy': 'Privacy',

      'intro.label': 'Personal website',
      'intro.role': 'Information Systems student at KBTU · Backend engineer at Versola',
      'intro.summary': 'I study Information Systems at Kazakh-British Technical University in Almaty and work on Versola, an open-source, self-hosted OAuth 2.1 / OpenID Connect server. I speak Kazakh, Russian and English.',
      'intro.ctaProjects': 'See projects',
      'intro.ctaContact': 'Contact me',
      'intro.avatarAlt': 'Monogram BA — avatar of Bekezhan Argin',
      'intro.terminalCaption': 'Quick facts',

      'edu.label': 'Education',
      'edu.title': 'Where I study',
      'edu.uni': 'University',
      'edu.school': 'School',
      'edu.kbtu.name': 'Kazakh-British Technical University (KBTU), Almaty',
      'edu.kbtu.degree': 'BSc in Information Systems',
      'edu.kbtu.years': '2024 – 2028 (expected)',
      'edu.bil.name': 'Bilim-Innovation Lyceum (BIL), Kokshetau',
      'edu.bil.degree': 'My previous high school',
      'edu.languages': 'Languages I speak: Kazakh, Russian, English.',

      'subj.label': 'Learning portfolio',
      'subj.title': 'Fall 2026 courses',
      'subj.note': 'The courses I am taking this semester. The one-line description under each course is a short summary of its topic. Grades are deliberately not shown.',
      'subj.se.name': 'Software Engineering',
      'subj.se.desc': 'Requirements, design, testing and teamwork across the software development life cycle.',
      'subj.bis.name': 'Basics of Information Systems',
      'subj.bis.desc': 'How information systems support people, processes and organizations.',
      'subj.fbis.name': 'Fundamentals of Business for Information Systems',
      'subj.fbis.desc': 'The core business concepts that information systems are built to serve.',
      'subj.pbi.name': 'Power BI: business analysis and data visualisation',
      'subj.pbi.desc': 'Preparing and modeling data, then building reports and dashboards in Power BI.',
      'subj.cyber.name': 'Cybersecurity Essentials',
      'subj.cyber.desc': 'Common threats, basic defenses and secure everyday practices.',
      'subj.ai.name': 'AI Fundamentals',
      'subj.ai.desc': 'The basic ideas and methods of artificial intelligence and machine learning.',
      'subj.ux.name': 'UX/UI',
      'subj.ux.desc': 'Designing interfaces around user needs, usability and visual clarity.',
      'subj.abai.name': 'Abai studies (Абайтану)',
      'subj.abai.desc': 'The life, poetry and philosophical ideas of Abai Kunanbayuly.',

      'act.label': 'Activities',
      'act.title': 'Work, achievements and hobbies',
      'act.stat.prs': 'merged pull requests',
      'act.stat.vulns': 'vulnerabilities fixed in authentication flows',
      'act.stat.hack': 'place at Nomad Hackathon',
      'act.tag.work': 'Work',
      'act.tag.security': 'Security',
      'act.tag.award': 'Achievement',
      'act.tag.hobby': 'Hobbies',
      'act.versola.title': 'Backend Engineer at Versola',
      'act.versola.meta': 'Since June 2026',
      'act.versola.text': 'Joined in June 2026 as an intern and became a core contributor to an open-source, self-hosted OAuth 2.1 / OpenID Connect server. 200+ merged pull requests.',
      'act.security.title': 'Security work at Versola',
      'act.security.text': 'Fixed 9 vulnerabilities in authentication flows (26 security pull requests), closed 5 secret leaks and moved service secrets to OpenBao.',
      'act.hackathon.title': '1st place, Nomad Hackathon',
      'act.hackathon.text': 'Won first place at Nomad Hackathon.',
      'act.hobbies.title': 'Outside of work and study',
      'act.hobbies.text': 'Gym and strength training, hackathons and contributing to open source.',

      'proj.label': 'Projects',
      'proj.title': 'Projects I work on',
      'proj.versola.desc': 'Open-source, self-hosted OAuth 2.1 / OpenID Connect server. I work on it as a backend engineer and core contributor.',
      'proj.cli.desc': 'Installer, upgrade and backup tool for Versola, written in Go. I am its sole author.',
      'proj.oqucrm.desc': 'CRM with AI for education centers; the interface is available in English, Russian and Kazakh.',
      'proj.lovers.desc': 'Personal workout diary built as a progressive web app (PWA).',
      'proj.link': 'View on GitHub',

      'plans.label': 'Plans',
      'plans.title': 'What comes next',
      'plans.now.when': 'Now · short term',
      'plans.now.text': 'Study Information Systems at KBTU and keep working on Versola.',
      'plans.degree.text': 'Finish the BSc in Information Systems at KBTU.',
      'plans.long.when': 'Long term',
      'plans.long.text': 'Grow as a backend / security engineer working on identity and authentication systems.',

      'contact.label': 'Contact',
      'contact.title': 'Get in touch',
      'contact.text': 'You can reach me by e-mail or LinkedIn; my code is on GitHub.',
      'contact.emailLabel': 'E-mail',

      'form.title': 'Write a message',
      'form.name': 'Name',
      'form.email': 'E-mail',
      'form.message': 'Message',
      'form.submit': 'Open e-mail app',
      'form.note': 'Nothing is sent to a server: the form only opens your own e-mail app with a ready message.',
      'form.err.name': 'Please enter your name.',
      'form.err.emailEmpty': 'Please enter your e-mail address.',
      'form.err.emailInvalid': 'Please enter a valid e-mail address, for example name@example.com.',
      'form.err.message': 'Please write a message of at least 10 characters.',
      'form.err.summary': 'Please correct the highlighted fields.',
      'form.err.tooLong': 'The message is too long for a mail link. Please shorten it or write to arginb6@gmail.com directly.',
      'form.copied': 'The message is too long for a mail link, so it was copied to your clipboard. Your e-mail app is opening: paste the message into the e-mail (Ctrl+V or ⌘V). If nothing happens, write to arginb6@gmail.com directly.',
      'form.pasteBody': 'Your message was copied to the clipboard. Please paste it here (Ctrl+V or ⌘V).',
      'form.ok': 'Your e-mail app is opening with the message. If nothing happens, write to arginb6@gmail.com directly.',
      'form.subject': 'Message from the personal website',

      'privacy.label': 'Privacy',
      'privacy.title': 'Privacy statement',
      'privacy.p1': 'This website sets no cookies and uses no analytics or trackers. The hosting provider may set a technical security cookie that the site does not read. The site loads no external fonts or scripts.',
      'privacy.p2': "The only thing stored is your language choice, kept in your browser's localStorage under the key “lang”. You can clear it at any time in your browser settings.",
      'privacy.p3': 'The contact form sends nothing to a server: it only opens your own e-mail app.',
      'privacy.p4': 'Deliberately left out: phone number, home address, student ID, grades and grade averages, test scores, documents and certificates, private photos and photos of other people.',

      'footer.made': 'Built with plain HTML, CSS and JavaScript.',
      'footer.top': 'Back to top',

      'nf.label': 'Error 404',
      'nf.heading': 'This page does not exist',
      'nf.text': 'The link may be broken, or the page may have moved.',
      'nf.home': 'Back to the home page'
    },

    ru: {
      'meta.title': 'Bekezhan Argin — студент по информационным системам и backend-инженер',
      'meta.description': 'Личный сайт Bekezhan Argin: студент КБТУ по специальности «Информационные системы» и backend-инженер в Versola.',
      'nf.metaTitle': 'Страница не найдена — Bekezhan Argin',
      'nf.metaDescription': 'Запрошенная страница не найдена. Вернитесь на главную страницу личного сайта Bekezhan Argin.',

      'a11y.skip': 'Перейти к основному содержанию',
      'a11y.home': 'Bekezhan Argin — главная',
      'a11y.logoAlt': 'Монограмма BA',
      'a11y.nav': 'Основная навигация',
      'a11y.lang': 'Выбор языка',
      'a11y.menu': 'Меню',
      'a11y.newTab': ' (откроется в новой вкладке)',

      'nav.education': 'Образование',
      'nav.subjects': 'Курсы',
      'nav.activities': 'Деятельность',
      'nav.projects': 'Проекты',
      'nav.plans': 'Планы',
      'nav.contact': 'Контакты',
      'nav.privacy': 'Конфиденциальность',

      'intro.label': 'Личный сайт',
      'intro.role': 'Студент КБТУ по информационным системам · Backend‑инженер в Versola',
      'intro.summary': 'Учусь по специальности «Информационные системы» в Казахстанско-Британском техническом университете в Алматы и работаю над Versola — открытым self-hosted сервером OAuth 2.1 / OpenID Connect. Говорю на казахском, русском и английском.',
      'intro.ctaProjects': 'Смотреть проекты',
      'intro.ctaContact': 'Связаться',
      'intro.avatarAlt': 'Монограмма BA — аватар Bekezhan Argin',
      'intro.terminalCaption': 'Коротко обо мне',

      'edu.label': 'Образование',
      'edu.title': 'Где я учусь',
      'edu.uni': 'Университет',
      'edu.school': 'Школа',
      'edu.kbtu.name': 'Казахстанско-Британский технический университет (КБТУ), Алматы',
      'edu.kbtu.degree': 'Бакалавриат (BSc) по информационным системам',
      'edu.kbtu.years': '2024 – 2028 (ожидается)',
      'edu.bil.name': 'Лицей «Білім-инновация» (BIL), Кокшетау',
      'edu.bil.degree': 'Школа, в которой я учился раньше',
      'edu.languages': 'Языки: казахский, русский, английский.',

      'subj.label': 'Учебное портфолио',
      'subj.title': 'Курсы осеннего семестра 2026',
      'subj.note': 'Курсы, которые я прохожу в этом семестре. Описание в одну строку под каждым курсом — краткое изложение его темы. Оценки намеренно не указаны.',
      'subj.se.name': 'Программная инженерия',
      'subj.se.desc': 'Требования, проектирование, тестирование и командная работа на всём жизненном цикле разработки ПО.',
      'subj.bis.name': 'Основы информационных систем',
      'subj.bis.desc': 'Как информационные системы поддерживают людей, процессы и организации.',
      'subj.fbis.name': 'Основы бизнеса для информационных систем',
      'subj.fbis.desc': 'Ключевые понятия бизнеса, которому служат информационные системы.',
      'subj.pbi.name': 'Power BI: бизнес-анализ и визуализация данных',
      'subj.pbi.desc': 'Подготовка и моделирование данных, построение отчётов и дашбордов в Power BI.',
      'subj.cyber.name': 'Основы кибербезопасности',
      'subj.cyber.desc': 'Распространённые угрозы, базовые меры защиты и безопасные повседневные практики.',
      'subj.ai.name': 'Основы искусственного интеллекта',
      'subj.ai.desc': 'Базовые идеи и методы искусственного интеллекта и машинного обучения.',
      'subj.ux.name': 'UX/UI',
      'subj.ux.desc': 'Проектирование интерфейсов с учётом потребностей пользователей, удобства и визуальной ясности.',
      'subj.abai.name': 'Абаеведение (Абайтану)',
      'subj.abai.desc': 'Жизнь, поэзия и философские идеи Абая Кунанбаева.',

      'act.label': 'Деятельность',
      'act.title': 'Работа, достижения и хобби',
      'act.stat.prs': 'принятых пул‑реквестов',
      'act.stat.vulns': 'исправленных уязвимостей в процессах аутентификации',
      'act.stat.hack': 'место на Nomad Hackathon',
      'act.tag.work': 'Работа',
      'act.tag.security': 'Безопасность',
      'act.tag.award': 'Достижение',
      'act.tag.hobby': 'Хобби',
      'act.versola.title': 'Backend‑инженер в Versola',
      'act.versola.meta': 'С июня 2026 года',
      'act.versola.text': 'Пришёл в июне 2026 года стажёром и стал одним из основных контрибьюторов открытого self-hosted сервера OAuth 2.1 / OpenID Connect. Более 200 принятых пул‑реквестов.',
      'act.security.title': 'Работа по безопасности в Versola',
      'act.security.text': 'Исправил 9 уязвимостей в процессах аутентификации (26 пул‑реквестов по безопасности), закрыл 5 утечек секретов и перенёс секреты сервисов в OpenBao.',
      'act.hackathon.title': '1-е место, Nomad Hackathon',
      'act.hackathon.text': 'Занял первое место на Nomad Hackathon.',
      'act.hobbies.title': 'Вне работы и учёбы',
      'act.hobbies.text': 'Зал и силовые тренировки, хакатоны и вклад в open source.',

      'proj.label': 'Проекты',
      'proj.title': 'Проекты, над которыми я работаю',
      'proj.versola.desc': 'Открытый self-hosted сервер OAuth 2.1 / OpenID Connect. Работаю над ним как backend‑инженер и один из основных контрибьюторов.',
      'proj.cli.desc': 'Инструмент для установки, обновления и резервного копирования Versola, написан на Go. Я его единственный автор.',
      'proj.oqucrm.desc': 'CRM с ИИ для образовательных центров; интерфейс на английском, русском и казахском.',
      'proj.lovers.desc': 'Личный дневник тренировок в виде прогрессивного веб-приложения (PWA).',
      'proj.link': 'Открыть на GitHub',

      'plans.label': 'Планы',
      'plans.title': 'Что дальше',
      'plans.now.when': 'Сейчас · ближайшие планы',
      'plans.now.text': 'Учиться по специальности «Информационные системы» в КБТУ и продолжать работать над Versola.',
      'plans.degree.text': 'Окончить бакалавриат по информационным системам в КБТУ.',
      'plans.long.when': 'В долгосрочной перспективе',
      'plans.long.text': 'Расти как backend‑инженер и инженер по безопасности в области систем идентификации и аутентификации.',

      'contact.label': 'Контакты',
      'contact.title': 'Связаться со мной',
      'contact.text': 'Со мной можно связаться по e-mail или в LinkedIn; мой код — на GitHub.',
      'contact.emailLabel': 'E-mail',

      'form.title': 'Написать сообщение',
      'form.name': 'Имя',
      'form.email': 'E-mail',
      'form.message': 'Сообщение',
      'form.submit': 'Открыть почтовое приложение',
      'form.note': 'Ничего не отправляется на сервер: форма только открывает ваше почтовое приложение с готовым письмом.',
      'form.err.name': 'Введите ваше имя.',
      'form.err.emailEmpty': 'Введите адрес электронной почты.',
      'form.err.emailInvalid': 'Введите корректный адрес электронной почты, например name@example.com.',
      'form.err.message': 'Напишите сообщение длиной не меньше 10 символов.',
      'form.err.summary': 'Исправьте отмеченные поля.',
      'form.err.tooLong': 'Сообщение слишком длинное для почтовой ссылки. Сократите его или напишите напрямую на arginb6@gmail.com.',
      'form.copied': 'Сообщение слишком длинное для почтовой ссылки, поэтому оно скопировано в буфер обмена. Открывается почтовое приложение: вставьте сообщение в письмо (Ctrl+V или ⌘V). Если ничего не произошло, напишите напрямую на arginb6@gmail.com.',
      'form.pasteBody': 'Ваше сообщение скопировано в буфер обмена. Вставьте его сюда (Ctrl+V или ⌘V).',
      'form.ok': 'Открывается почтовое приложение с письмом. Если ничего не произошло, напишите напрямую на arginb6@gmail.com.',
      'form.subject': 'Сообщение с личного сайта',

      'privacy.label': 'Конфиденциальность',
      'privacy.title': 'Заявление о конфиденциальности',
      'privacy.p1': 'Этот сайт не устанавливает cookie и не использует аналитику и трекеры. Хостинг-провайдер может установить технический cookie для защиты, который сайт не читает. Внешние шрифты и скрипты не загружаются.',
      'privacy.p2': 'Сохраняется только выбранный вами язык — в localStorage вашего браузера под ключом «lang». Его можно удалить в любой момент в настройках браузера.',
      'privacy.p3': 'Контактная форма ничего не отправляет на сервер: она только открывает ваше почтовое приложение.',
      'privacy.p4': 'Намеренно не публикуются: номер телефона, домашний адрес, студенческий ID, оценки и средний балл, результаты экзаменов, документы и сертификаты, личные фотографии и фотографии других людей.',

      'footer.made': 'Сделано на чистых HTML, CSS и JavaScript.',
      'footer.top': 'Наверх',

      'nf.label': 'Ошибка 404',
      'nf.heading': 'Такой страницы нет',
      'nf.text': 'Возможно, ссылка неверна или страница была перемещена.',
      'nf.home': 'На главную страницу'
    },

    kk: {
      'meta.title': 'Bekezhan Argin — ақпараттық жүйелер студенті және backend-инженер',
      'meta.description': 'Bekezhan Argin жеке сайты: ҚБТУ-дағы ақпараттық жүйелер мамандығының студенті, Versola-да backend-инженер.',
      'nf.metaTitle': 'Бет табылмады — Bekezhan Argin',
      'nf.metaDescription': 'Сұралған бет табылмады. Bekezhan Argin жеке сайтының басты бетіне оралыңыз.',

      'a11y.skip': 'Негізгі мазмұнға өту',
      'a11y.home': 'Bekezhan Argin — басты бет',
      'a11y.logoAlt': 'BA монограммасы',
      'a11y.nav': 'Негізгі навигация',
      'a11y.lang': 'Тілді таңдау',
      'a11y.menu': 'Мәзір',
      'a11y.newTab': ' (жаңа қойындыда ашылады)',

      'nav.education': 'Білім',
      'nav.subjects': 'Курстар',
      'nav.activities': 'Белсенділік',
      'nav.projects': 'Жобалар',
      'nav.plans': 'Жоспарлар',
      'nav.contact': 'Байланыс',
      'nav.privacy': 'Құпиялылық',

      'intro.label': 'Жеке сайт',
      'intro.role': 'ҚБТУ-дағы ақпараттық жүйелер студенті · Versola-да backend‑инженер',
      'intro.summary': 'Алматыдағы Қазақстан-Британ техникалық университетінде ақпараттық жүйелер мамандығы бойынша оқимын және Versola жобасында жұмыс істеймін. Versola — ашық бастапқы кодты, өз серверіңізге орнатылатын OAuth 2.1 / OpenID Connect сервері. Қазақ, орыс және ағылшын тілдерінде сөйлеймін.',
      'intro.ctaProjects': 'Жобаларды көру',
      'intro.ctaContact': 'Хабарласу',
      'intro.avatarAlt': 'BA монограммасы — Bekezhan Argin аватары',
      'intro.terminalCaption': 'Қысқаша мәлімет',

      'edu.label': 'Білім',
      'edu.title': 'Қайда оқимын',
      'edu.uni': 'Университет',
      'edu.school': 'Мектеп',
      'edu.kbtu.name': 'Қазақстан-Британ техникалық университеті (ҚБТУ), Алматы',
      'edu.kbtu.degree': 'Ақпараттық жүйелер бакалавриаты (BSc)',
      'edu.kbtu.years': '2024 – 2028 (болжамды бітіру)',
      'edu.bil.name': '«Білім-инновация» лицейі (BIL), Көкшетау',
      'edu.bil.degree': 'Бұрын оқыған мектебім',
      'edu.languages': 'Сөйлейтін тілдерім: қазақ, орыс, ағылшын.',

      'subj.label': 'Оқу портфолиосы',
      'subj.title': '2026 жылғы күзгі семестр курстары',
      'subj.note': 'Осы семестрде оқып жүрген курстарым. Әр курстың астындағы бір жолдық сипаттама — оның тақырыбының қысқаша мазмұны. Бағалар әдейі көрсетілмейді.',
      'subj.se.name': 'Бағдарламалық инженерия',
      'subj.se.desc': 'Бағдарламалық қамтамасыз етуді әзірлеудің бүкіл өмірлік циклындағы талаптар, жобалау, тестілеу және командалық жұмыс.',
      'subj.bis.name': 'Ақпараттық жүйелер негіздері',
      'subj.bis.desc': 'Ақпараттық жүйелер адамдарға, процестерге және ұйымдарға қалай қызмет етеді.',
      'subj.fbis.name': 'Ақпараттық жүйелерге арналған бизнес негіздері',
      'subj.fbis.desc': 'Ақпараттық жүйелер қызмет ететін бизнестің негізгі ұғымдары.',
      'subj.pbi.name': 'Power BI: бизнес-талдау және деректерді визуализациялау',
      'subj.pbi.desc': 'Деректерді дайындау және модельдеу, Power BI-да есептер мен дашбордтар құру.',
      'subj.cyber.name': 'Киберқауіпсіздік негіздері',
      'subj.cyber.desc': 'Жиі кездесетін қауіптер, негізгі қорғаныс шаралары және күнделікті қауіпсіз әдеттер.',
      'subj.ai.name': 'Жасанды интеллект негіздері',
      'subj.ai.desc': 'Жасанды интеллект пен машиналық оқытудың негізгі идеялары мен әдістері.',
      'subj.ux.name': 'UX/UI',
      'subj.ux.desc': 'Пайдаланушы қажеттілігіне, қолайлылыққа және көрнекі айқындыққа сүйеніп интерфейс жобалау.',
      'subj.abai.name': 'Абайтану',
      'subj.abai.desc': 'Абай Құнанбайұлының өмірі, поэзиясы және философиялық ой-пікірлері.',

      'act.label': 'Белсенділік',
      'act.title': 'Жұмыс, жетістіктер және хобби',
      'act.stat.prs': 'қабылданған pull request',
      'act.stat.vulns': 'аутентификациядағы түзетілген осалдық',
      'act.stat.hack': 'орын – Nomad Hackathon',
      'act.tag.work': 'Жұмыс',
      'act.tag.security': 'Қауіпсіздік',
      'act.tag.award': 'Жетістік',
      'act.tag.hobby': 'Хобби',
      'act.versola.title': 'Versola-да backend‑инженер',
      'act.versola.meta': '2026 жылғы маусымнан бері',
      'act.versola.text': '2026 жылғы маусымда тағылымдамашы ретінде келіп, ашық бастапқы кодты, өз серверіңізге орнатылатын OAuth 2.1 / OpenID Connect серверінің негізгі үлескерлерінің біріне айналдым. 200-ден астам pull request қабылданды.',
      'act.security.title': 'Versola-дағы қауіпсіздік жұмысы',
      'act.security.text': 'Аутентификация процестеріндегі 9 осалдықты түзеттім (қауіпсіздікке арналған 26 pull request), құпия деректердің 5 жылыстауын жаптым және сервис құпияларын OpenBao-ға көшірдім.',
      'act.hackathon.title': 'Nomad Hackathon, 1-орын',
      'act.hackathon.text': 'Nomad Hackathon-да бірінші орын алдым.',
      'act.hobbies.title': 'Жұмыс пен оқудан тыс',
      'act.hobbies.text': 'Спорт залы және күш жаттығулары, хакатондар, ашық бастапқы кодты жобаларға үлес қосу.',

      'proj.label': 'Жобалар',
      'proj.title': 'Мен жұмыс істейтін жобалар',
      'proj.versola.desc': 'Ашық бастапқы кодты, өз серверіңізге орнатылатын OAuth 2.1 / OpenID Connect сервері. Онда backend‑инженер және негізгі үлескер ретінде жұмыс істеймін.',
      'proj.cli.desc': 'Versola-ны орнатуға, жаңартуға және сақтық көшірмесін жасауға арналған Go тіліндегі құрал. Оның жалғыз авторымын.',
      'proj.oqucrm.desc': 'Білім беру орталықтарына арналған жасанды интеллекті бар CRM; интерфейсі ағылшын, орыс және қазақ тілдерінде.',
      'proj.lovers.desc': 'Прогрессивті веб-қосымша (PWA) түріндегі жеке жаттығу күнделігі.',
      'proj.link': 'GitHub-та ашу',

      'plans.label': 'Жоспарлар',
      'plans.title': 'Алдағы жоспарлар',
      'plans.now.when': 'Қазір · жақын жоспар',
      'plans.now.text': 'ҚБТУ-да ақпараттық жүйелер мамандығы бойынша оқу және Versola жобасындағы жұмысты жалғастыру.',
      'plans.degree.text': 'ҚБТУ-да ақпараттық жүйелер бакалавриатын бітіру.',
      'plans.long.when': 'Ұзақ мерзімді жоспар',
      'plans.long.text': 'Сәйкестендіру және аутентификация жүйелерімен жұмыс істейтін backend және қауіпсіздік инженері ретінде өсу.',

      'contact.label': 'Байланыс',
      'contact.title': 'Маған хабарласыңыз',
      'contact.text': 'Маған электрондық пошта немесе LinkedIn арқылы хабарласа аласыз; кодым GitHub-та.',
      'contact.emailLabel': 'Электрондық пошта',

      'form.title': 'Хат жазу',
      'form.name': 'Атыңыз',
      'form.email': 'Электрондық пошта',
      'form.message': 'Хабарлама',
      'form.submit': 'Пошта қосымшасын ашу',
      'form.note': 'Серверге ештеңе жіберілмейді: форма тек дайын хатпен өз пошта қосымшаңызды ашады.',
      'form.err.name': 'Атыңызды енгізіңіз.',
      'form.err.emailEmpty': 'Электрондық пошта мекенжайыңызды енгізіңіз.',
      'form.err.emailInvalid': 'Дұрыс электрондық пошта мекенжайын енгізіңіз, мысалы: name@example.com.',
      'form.err.message': 'Кемінде 10 таңбадан тұратын хабарлама жазыңыз.',
      'form.err.summary': 'Белгіленген өрістерді түзетіңіз.',
      'form.err.tooLong': 'Хабарлама пошта сілтемесі үшін тым ұзын. Оны қысқартыңыз немесе arginb6@gmail.com мекенжайына тікелей жазыңыз.',
      'form.copied': 'Хабарлама пошта сілтемесі үшін тым ұзын болғандықтан, ол алмасу буферіне көшірілді. Пошта қосымшаңыз ашылып жатыр: хабарламаны хатқа қойыңыз (Ctrl+V немесе ⌘V). Ештеңе болмаса, arginb6@gmail.com мекенжайына тікелей жазыңыз.',
      'form.pasteBody': 'Хабарламаңыз алмасу буферіне көшірілді. Оны осы жерге қойыңыз (Ctrl+V немесе ⌘V).',
      'form.ok': 'Пошта қосымшаңыз дайын хатпен ашылып жатыр. Ештеңе болмаса, arginb6@gmail.com мекенжайына тікелей жазыңыз.',
      'form.subject': 'Жеке сайттан келген хабарлама',

      'privacy.label': 'Құпиялылық',
      'privacy.title': 'Құпиялылық туралы мәлімдеме',
      'privacy.p1': 'Бұл сайт cookie файлдарын орнатпайды, аналитика мен трекерлерді қолданбайды. Хостинг провайдері қорғауға арналған техникалық cookie орнатуы мүмкін, бірақ сайт оны оқымайды. Сыртқы қаріптер мен скрипттер жүктелмейді.',
      'privacy.p2': 'Сақталатын жалғыз нәрсе — өзіңіз таңдаған тіл. Ол браузеріңіздің localStorage жадында «lang» кілтімен сақталады, оны браузер баптауларынан кез келген уақытта өшіре аласыз.',
      'privacy.p3': 'Байланыс формасы серверге ештеңе жібермейді: ол тек өз пошта қосымшаңызды ашады.',
      'privacy.p4': 'Әдейі жарияланбайтын деректер: телефон нөмірі, үй мекенжайы, студенттік ID, бағалар мен орташа балл, емтихан нәтижелері, құжаттар мен сертификаттар, жеке фотосуреттер және басқа адамдардың фотосуреттері.',

      'footer.made': 'Таза HTML, CSS және JavaScript-пен жасалған.',
      'footer.top': 'Жоғарыға',

      'nf.label': 'Қате 404',
      'nf.heading': 'Мұндай бет жоқ',
      'nf.text': 'Сілтеме қате болуы немесе бет басқа жерге көшірілуі мүмкін.',
      'nf.home': 'Басты бетке оралу'
    }
  };

  var current = DEFAULT_LANG;

  function isSupported(lang) {
    return SUPPORTED.indexOf(lang) !== -1;
  }

  function t(key, lang) {
    var dict = I18N[lang || current] || I18N[DEFAULT_LANG];
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    if (Object.prototype.hasOwnProperty.call(I18N[DEFAULT_LANG], key)) return I18N[DEFAULT_LANG][key];
    return null;
  }

  function readStorage() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function writeStorage(lang) {
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage blocked: ignore */ }
  }

  function fromQuery() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      return q ? q.toLowerCase() : null;
    } catch (e) { return null; }
  }

  function fromNavigator() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').toLowerCase().slice(0, 2);
      if (isSupported(code)) return code;
    }
    return null;
  }

  /* Initial language: ?lang= → localStorage → navigator.language (kk/ru) → en */
  function detectLanguage() {
    var q = fromQuery();
    if (isSupported(q)) return q;
    var s = readStorage();
    if (isSupported(s)) return s;
    var n = fromNavigator();
    if (isSupported(n)) return n;
    return DEFAULT_LANG;
  }

  function applyTexts(lang) {
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var value = t(nodes[i].getAttribute('data-i18n'), lang);
      if (value !== null) nodes[i].textContent = value;
    }

    var attrNodes = document.querySelectorAll('[data-i18n-attr]');
    for (var j = 0; j < attrNodes.length; j++) {
      var pairs = attrNodes[j].getAttribute('data-i18n-attr').split(';');
      for (var k = 0; k < pairs.length; k++) {
        var pair = pairs[k].split(':');
        if (pair.length !== 2) continue;
        var attr = pair[0].trim();
        var val = t(pair[1].trim(), lang);
        if (attr && val !== null) attrNodes[j].setAttribute(attr, val);
      }
    }

    var titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      var title = t(titleEl.getAttribute('data-i18n'), lang);
      if (title !== null) document.title = title;
    }

    var buttons = document.querySelectorAll('[data-lang]');
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].setAttribute('aria-pressed', buttons[b].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
  }

  function updateUrl(lang) {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.get('lang') === lang) return;
      url.searchParams.set('lang', lang);
      window.history.replaceState(window.history.state, '', url.toString());
    } catch (e) { /* e.g. file:// in some browsers: ignore */ }
  }

  /**
   * Switch the whole page to the given language.
   * options.persist === false → do not touch localStorage or the URL
   * (used on the first load when the language only came from the browser setting).
   * options.save === false → update the URL but do not write localStorage
   * (used on the first load so a shared ?lang= link does not overwrite a saved choice).
   * A click on a language button passes no options, so it always saves.
   */
  function setLanguage(lang, options) {
    if (!isSupported(lang)) lang = DEFAULT_LANG;
    var persist = !(options && options.persist === false);
    var save = persist && !(options && options.save === false);
    current = lang;
    document.documentElement.setAttribute('lang', lang);
    applyTexts(lang);
    if (save) writeStorage(lang);
    if (persist) updateUrl(lang);
    var evt;
    try {
      evt = new CustomEvent('i18n:change', { detail: { lang: lang } });
    } catch (e) {
      evt = document.createEvent('CustomEvent');
      evt.initCustomEvent('i18n:change', false, false, { lang: lang });
    }
    document.dispatchEvent(evt);
    return lang;
  }

  function init() {
    var q = fromQuery();
    var stored = readStorage();
    var lang = detectLanguage();
    /* FR-04: ?lang= wins for display, but it is saved only when there is no saved
       choice yet; a saved choice is never overwritten by a shared link. */
    var explicit = isSupported(q) || isSupported(stored);
    var save = isSupported(q) && !isSupported(stored);
    setLanguage(lang, { persist: explicit, save: save });

    var buttons = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (e) {
        setLanguage(e.currentTarget.getAttribute('data-lang'));
      });
    }
  }

  /* Set <html lang> and the "js" class as early as possible to avoid a flash. */
  document.documentElement.classList.add('js');
  current = detectLanguage();
  document.documentElement.setAttribute('lang', current);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.I18N = I18N; /* read by tools/check-site.mjs */
  window.i18n = { t: t, setLanguage: setLanguage };
})();
