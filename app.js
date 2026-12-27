/* ============================================================
   مترجمان — Free multi-language translator (no API key required)
   Providers: Google translate endpoints → MyMemory → LibreTranslate (optional)
   plus a small offline phrasebook for common expressions.
   ============================================================ */
(() => {
  'use strict';

  /* ---------- Languages ---------- */
  // mm: language code supported by MyMemory (null = Google / LibreTranslate only)
  const LANGS = [
    { code: 'auto', fa: 'تشخیص خودکار', en: 'Auto detect', rtl: false, speech: null, mm: null },
    { code: 'en',  fa: 'انگلیسی',      en: 'English',       rtl: false, speech: 'en-US', mm: 'en' },
    { code: 'fa',  fa: 'فارسی',        en: 'Persian',       rtl: true,  speech: 'fa-IR', mm: 'fa' },
    { code: 'ar',  fa: 'عربی',         en: 'Arabic',        rtl: true,  speech: 'ar-SA', mm: 'ar' },
    { code: 'tr',  fa: 'ترکی',         en: 'Turkish',       rtl: false, speech: 'tr-TR', mm: 'tr' },
    { code: 'fr',  fa: 'فرانسوی',      en: 'French',        rtl: false, speech: 'fr-FR', mm: 'fr' },
    { code: 'de',  fa: 'آلمانی',       en: 'German',        rtl: false, speech: 'de-DE', mm: 'de' },
    { code: 'es',  fa: 'اسپانیایی',    en: 'Spanish',       rtl: false, speech: 'es-ES', mm: 'es' },
    { code: 'it',  fa: 'ایتالیایی',    en: 'Italian',       rtl: false, speech: 'it-IT', mm: 'it' },
    { code: 'pt',  fa: 'پرتغالی',      en: 'Portuguese',    rtl: false, speech: 'pt-PT', mm: 'pt' },
    { code: 'ru',  fa: 'روسی',         en: 'Russian',       rtl: false, speech: 'ru-RU', mm: 'ru' },
    { code: 'zh-CN', fa: 'چینی (ساده)', en: 'Chinese (Simplified)', rtl: false, speech: 'zh-CN', mm: 'zh-CN' },
    { code: 'zh-TW', fa: 'چینی (سنتی)', en: 'Chinese (Traditional)', rtl: false, speech: 'zh-TW', mm: 'zh-TW' },
    { code: 'ja',  fa: 'ژاپنی',        en: 'Japanese',      rtl: false, speech: 'ja-JP', mm: 'ja' },
    { code: 'ko',  fa: 'کره‌ای',       en: 'Korean',        rtl: false, speech: 'ko-KR', mm: 'ko' },
    { code: 'nl',  fa: 'هلندی',        en: 'Dutch',         rtl: false, speech: 'nl-NL', mm: 'nl' },
    { code: 'sv',  fa: 'سوئدی',        en: 'Swedish',       rtl: false, speech: 'sv-SE', mm: 'sv' },
    { code: 'no',  fa: 'نروژی',        en: 'Norwegian',     rtl: false, speech: 'nb-NO', mm: 'no' },
    { code: 'da',  fa: 'دانمارکی',     en: 'Danish',        rtl: false, speech: 'da-DK', mm: 'da' },
    { code: 'fi',  fa: 'فنلاندی',      en: 'Finnish',       rtl: false, speech: 'fi-FI', mm: 'fi' },
    { code: 'pl',  fa: 'لهستانی',      en: 'Polish',        rtl: false, speech: 'pl-PL', mm: 'pl' },
    { code: 'cs',  fa: 'چک',           en: 'Czech',         rtl: false, speech: 'cs-CZ', mm: 'cs' },
    { code: 'sk',  fa: 'اسلواکی',      en: 'Slovak',        rtl: false, speech: 'sk-SK', mm: 'sk' },
    { code: 'hu',  fa: 'مجارستانی',    en: 'Hungarian',     rtl: false, speech: 'hu-HU', mm: 'hu' },
    { code: 'ro',  fa: 'رومانیایی',    en: 'Romanian',      rtl: false, speech: 'ro-RO', mm: 'ro' },
    { code: 'bg',  fa: 'بلغاری',       en: 'Bulgarian',     rtl: false, speech: 'bg-BG', mm: 'bg' },
    { code: 'el',  fa: 'یونانی',       en: 'Greek',         rtl: false, speech: 'el-GR', mm: 'el' },
    { code: 'he',  fa: 'عبری',         en: 'Hebrew',        rtl: true,  speech: 'he-IL', mm: 'he' },
    { code: 'ur',  fa: 'اردو',         en: 'Urdu',          rtl: true,  speech: 'ur-PK', mm: 'ur' },
    { code: 'hi',  fa: 'هندی',         en: 'Hindi',         rtl: false, speech: 'hi-IN', mm: 'hi' },
    { code: 'bn',  fa: 'بنگالی',       en: 'Bengali',       rtl: false, speech: 'bn-BD', mm: 'bn' },
    { code: 'ta',  fa: 'تامیلی',       en: 'Tamil',         rtl: false, speech: 'ta-IN', mm: 'ta' },
    { code: 'th',  fa: 'تایلندی',      en: 'Thai',          rtl: false, speech: 'th-TH', mm: 'th' },
    { code: 'vi',  fa: 'ویتنامی',      en: 'Vietnamese',    rtl: false, speech: 'vi-VN', mm: 'vi' },
    { code: 'id',  fa: 'اندونزیایی',   en: 'Indonesian',    rtl: false, speech: 'id-ID', mm: 'id' },
    { code: 'ms',  fa: 'مالایی',       en: 'Malay',         rtl: false, speech: 'ms-MY', mm: 'ms' },
    { code: 'tl',  fa: 'فیلیپینی',     en: 'Filipino',      rtl: false, speech: 'fil-PH', mm: 'tl' },
    { code: 'uk',  fa: 'اوکراینی',     en: 'Ukrainian',     rtl: false, speech: 'uk-UA', mm: 'uk' },
    { code: 'ka',  fa: 'گرجی',         en: 'Georgian',      rtl: false, speech: 'ka-GE', mm: 'ka' },
    { code: 'hy',  fa: 'ارمنی',        en: 'Armenian',      rtl: false, speech: 'hy-AM', mm: 'hy' },
    { code: 'az',  fa: 'آذربایجانی',   en: 'Azerbaijani',   rtl: false, speech: 'az-AZ', mm: null },
    { code: 'ku',  fa: 'کردی',         en: 'Kurdish',       rtl: true,  speech: 'ckb-IQ', mm: null },
    { code: 'ps',  fa: 'پشتو',         en: 'Pashto',        rtl: true,  speech: 'ps-AF', mm: null },
    { code: 'sr',  fa: 'صربی',         en: 'Serbian',       rtl: false, speech: 'sr-RS', mm: 'sr' },
    { code: 'hr',  fa: 'کرواتی',       en: 'Croatian',      rtl: false, speech: 'hr-HR', mm: 'hr' },
    { code: 'sl',  fa: 'اسلوونیایی',   en: 'Slovenian',     rtl: false, speech: 'sl-SI', mm: 'sl' },
    { code: 'lt',  fa: 'لیتوانی',      en: 'Lithuanian',    rtl: false, speech: 'lt-LT', mm: 'lt' },
    { code: 'lv',  fa: 'لتونیایی',     en: 'Latvian',       rtl: false, speech: 'lv-LV', mm: 'lv' },
    { code: 'et',  fa: 'استونیایی',    en: 'Estonian',      rtl: false, speech: 'et-EE', mm: 'et' },
    { code: 'is',  fa: 'ایسلندی',      en: 'Icelandic',     rtl: false, speech: 'is-IS', mm: null },
    { code: 'ga',  fa: 'ایرلندی',      en: 'Irish',         rtl: false, speech: 'ga-IE', mm: null },
    { code: 'ca',  fa: 'کاتالان',      en: 'Catalan',       rtl: false, speech: 'ca-ES', mm: 'ca' },
    { code: 'eu',  fa: 'باسکی',        en: 'Basque',        rtl: false, speech: 'eu-ES', mm: null },
    { code: 'gl',  fa: 'گالیسیایی',    en: 'Galician',      rtl: false, speech: 'gl-ES', mm: 'gl' },
    { code: 'la',  fa: 'لاتین',        en: 'Latin',         rtl: false, speech: null,    mm: 'la' },
    { code: 'eo',  fa: 'اسپرانتو',     en: 'Esperanto',     rtl: false, speech: 'eo',    mm: null },
    { code: 'sw',  fa: 'سواحیلی',      en: 'Swahili',       rtl: false, speech: 'sw-KE', mm: 'sw' },
    { code: 'af',  fa: 'آفریقایی',     en: 'Afrikaans',     rtl: false, speech: 'af-ZA', mm: 'af' },
    { code: 'sq',  fa: 'آلبانیایی',    en: 'Albanian',      rtl: false, speech: 'sq-AL', mm: 'sq' }
  ];
  const LANG_MAP = Object.fromEntries(LANGS.map(l => [l.code, l]));
  const CORE_CODES = ['en', 'fa', 'ar', 'tr', 'fr', 'de'];

  /* ---------- UI strings ---------- */
  const UI = {
    fa: {
      appName: 'مترجمان', appTagline: 'ترجمه آزاد میان زبان‌ها',
      heroTitle: 'هر زبانی، به هر زبانِ دیگر',
      heroSubtitle: 'انگلیسی، فارسی، عربی، ترکی، فرانسوی و بیش از ۵۰ زبان دیگر — آنی، رایگان و بدون نیاز به ثبت‌نام.',
      sourceLabel: 'زبان مبدأ', targetLabel: 'زبان مقصد',
      inputLabel: 'متن خود را بنویسید', inputPlaceholder: 'متنی را برای ترجمه وارد کنید…',
      outputLabel: 'ترجمه', emptyOutput: 'ترجمه اینجا نمایش داده می‌شود', translating: 'در حال ترجمه…',
      retry: 'تلاش دوباره', paste: 'چسباندن', clear: 'پاک کردن', copy: 'کپی',
      autoTranslate: 'ترجمه خودکار', translateBtn: 'ترجمه کن',
      feature1: 'تشخیص خودکار زبان مبدأ', feature2: 'پشتیبانی از راست‌به‌چپ و چپ‌به‌راست',
      feature3: 'تلفظ صوتی، تاریخچه و علاقه‌مندی', feature4: 'بدون کلید API و رایگان',
      footerText: 'ساخته‌شده با ترجمه‌گرهای آزاد اینترنتی · بدون نیاز به ثبت‌نام',
      shortcuts: 'میان‌برها: Ctrl+Enter ترجمه · Ctrl+Shift+S جابجایی · Ctrl+Shift+C کپی',
      historyTab: 'تاریخچه', favoritesTab: 'ذخیره‌شده‌ها',
      searchPlaceholder: 'جستجو در موارد…', clearAll: 'پاک کردن همه',
      settingsTitle: 'تنظیمات',
      settingsDesc: 'به‌طور پیش‌فرض ترجمه از سرویس‌های رایگان عمومی انجام می‌شود. در صورت تمایل می‌توانید سرور LibreTranslate شخصی خود را معرفی کنید.',
      libreUrl: 'نشانی سرور LibreTranslate (اختیاری)', libreKey: 'کلید API (اختیاری)',
      providerAuto: 'خودکار (پیشنهادی: چند سرویس پشتیبان)', providerLibre: 'فقط سرور LibreTranslate من',
      reset: 'بازنشانی', save: 'ذخیره',
      quickLabel: 'پرکاربرد', detected: 'تشخیص:',
      copied: 'کپی شد', cleared: 'پاک شد', saved: 'ذخیره شد', removed: 'از ذخیره‌شده‌ها حذف شد',
      noHistory: 'تاریخچه خالی است', emptyList: 'موردی برای نمایش وجود ندارد',
      offline: 'واژه‌نامه آفلاین', pivot: 'پیوت انگلیسی',
      errEmpty: 'ابتدا متنی را برای ترجمه وارد کنید.',
      errNetwork: 'ارتباط با سرویس ترجمه برقرار نشد. اینترنت خود را بررسی کنید یا دوباره تلاش نمایید.',
      errAll: 'سرویس‌های ترجمه در حال حاضر پاسخگو نیستند. کمی بعد تلاش کنید.',
      noSpeech: 'مرورگر شما از خواندن صوتی پشتیبانی نمی‌کند.',
      shareDone: 'متن و ترجمه کپی شد تا به اشتراک بگذارید',
      shareUnsupported: 'اشتراک‌گذاری در این مرورگر پشتیبانی نمی‌شود',
      settingsSaved: 'تنظیمات ذخیره شد'
    },
    en: {
      appName: 'Motarjeman', appTagline: 'Free translation across languages',
      heroTitle: 'Any language, into any other',
      heroSubtitle: 'English, Persian, Arabic, Turkish, French and 50+ more languages — instant, free, no sign-up.',
      sourceLabel: 'Source language', targetLabel: 'Target language',
      inputLabel: 'Enter your text', inputPlaceholder: 'Type or paste text to translate…',
      outputLabel: 'Translation', emptyOutput: 'Your translation will appear here', translating: 'Translating…',
      retry: 'Try again', paste: 'Paste', clear: 'Clear', copy: 'Copy',
      autoTranslate: 'Auto translate', translateBtn: 'Translate',
      feature1: 'Automatic source detection', feature2: 'RTL & LTR support',
      feature3: 'Voice, history & favorites', feature4: 'No API key, completely free',
      footerText: 'Powered by free public translation services · No sign-up required',
      shortcuts: 'Shortcuts: Ctrl+Enter translate · Ctrl+Shift+S swap · Ctrl+Shift+C copy',
      historyTab: 'History', favoritesTab: 'Saved',
      searchPlaceholder: 'Search entries…', clearAll: 'Clear all',
      settingsTitle: 'Settings',
      settingsDesc: 'By default, free public services are used. You can optionally add your own LibreTranslate server.',
      libreUrl: 'LibreTranslate server URL (optional)', libreKey: 'API key (optional)',
      providerAuto: 'Automatic (recommended, with fallbacks)', providerLibre: 'My LibreTranslate server only',
      reset: 'Reset', save: 'Save',
      quickLabel: '', detected: 'Detected:',
      copied: 'Copied', cleared: 'Cleared', saved: 'Saved', removed: 'Removed from saved',
      noHistory: '', emptyList: 'Nothing here yet',
      offline: 'Offline phrasebook', pivot: 'English pivot',
      errEmpty: 'Please enter some text first.',
      errNetwork: 'Could not reach the translation service. Check your connection and try again.',
      errAll: 'Translation services are unavailable right now. Please try again later.',
      noSpeech: 'Speech playback is not supported in this browser.',
      shareDone: 'Text and translation copied for sharing',
      shareUnsupported: 'Sharing is not supported in this browser',
      settingsSaved: 'Settings saved'
    }
  };
  /* ---------- Offline phrasebook ---------- */
  const PHRASES = [
    { en: 'hello',                 fa: 'سلام',                    ar: 'مرحبا',                 tr: 'merhaba',              fr: 'bonjour',              de: 'hallo' },
    { en: 'hello world',           fa: 'سلام دنیا',              ar: 'مرحبا بالعالم',         tr: 'merhaba dünya',        fr: 'bonjour le monde',     de: 'hallo welt' },
    { en: 'good morning',          fa: 'صبح بخیر',               ar: 'صباح الخير',            tr: 'günaydın',             fr: 'bonjour',              de: 'guten morgen' },
    { en: 'good night',            fa: 'شب بخیر',                ar: 'تصبح على خير',          tr: 'iyi geceler',          fr: 'bonne nuit',           de: 'gute nacht' },
    { en: 'thank you',             fa: 'ممنون',                  ar: 'شكرا لك',               tr: 'teşekkür ederim',      fr: 'merci',                de: 'danke' },
    { en: 'thank you very much',   fa: 'خیلی ممنون',             ar: 'شكرا جزيلا',            tr: 'çok teşekkür ederim',  fr: 'merci beaucoup',       de: 'vielen dank' },
    { en: 'please',                fa: 'لطفا',                   ar: 'من فضلك',               tr: 'lütfen',               fr: 's’il vous plaît',      de: 'bitte' },
    { en: 'sorry',                 fa: 'ببخشید',                 ar: 'آسف',                   tr: 'özür dilerim',         fr: 'désolé',               de: 'entschuldigung' },
    { en: 'yes',                   fa: 'بله',                    ar: 'نعم',                   tr: 'evet',                 fr: 'oui',                  de: 'ja' },
    { en: 'no',                    fa: 'خیر',                    ar: 'لا',                    tr: 'hayır',                fr: 'non',                  de: 'nein' },
    { en: 'how are you?',          fa: 'حالت چطوره؟',            ar: 'كيف حالك؟',             tr: 'nasılsın?',            fr: 'comment ça va ?',      de: 'wie geht es dir?' },
    { en: 'i am fine',             fa: 'من خوبم',                ar: 'أنا بخير',              tr: 'iyiyim',               fr: 'je vais bien',         de: 'mir geht es gut' },
    { en: 'i love you',            fa: 'دوستت دارم',             ar: 'أحبك',                  tr: 'seni seviyorum',       fr: 'je t’aime',            de: 'ich liebe dich' },
    { en: 'goodbye',               fa: 'خداحافظ',                ar: 'مع السلامة',            tr: 'hoşça kal',            fr: 'au revoir',            de: 'auf wiedersehen' },
    { en: 'what is your name?',    fa: 'اسم تو چیه؟',            ar: 'ما اسمك؟',              tr: 'adın ne?',             fr: 'comment tu t’appelles ?', de: 'wie heißt du?' },
    { en: 'welcome',               fa: 'خوش آمدید',              ar: 'أهلا وسهلا',            tr: 'hoş geldiniz',         fr: 'bienvenue',            de: 'willkommen' },
    { en: 'help me',               fa: 'کمکم کن',                ar: 'ساعدني',                tr: 'bana yardım et',       fr: 'aide-moi',             de: 'hilf mir' },
    { en: 'good luck',             fa: 'موفق باشی',              ar: 'بالتوفيق',              tr: 'bol şans',             fr: 'bonne chance',         de: 'viel glück' }
  ];
  const normalize = s => String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[.,!؟?؛:،"'’«»()\-_]/g, ' ').replace(/\s+/g, ' ').trim();
  const PHRASE_INDEX = new Map();
  for (const entry of PHRASES) {
    for (const [code, value] of Object.entries(entry)) {
      PHRASE_INDEX.set(`${code}|${normalize(value)}`, entry);
    }
  }

  /* ---------- State & storage ---------- */
  const KEYS = {
    theme: 'mt_theme', ui: 'mt_ui', history: 'mt_history', favorites: 'mt_favorites',
    settings: 'mt_settings', sl: 'mt_sl', tl: 'mt_tl', auto: 'mt_auto'
  };
  const readJson = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  };
  const saveJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

  const settings = Object.assign({ libreUrl: '', libreKey: '', providerMode: 'auto' }, readJson(KEYS.settings, {}));
  const state = {
    ui: localStorage.getItem(KEYS.ui) === 'en' ? 'en' : 'fa',
    sl: localStorage.getItem(KEYS.sl) || 'auto',
    tl: localStorage.getItem(KEYS.tl) || 'fa',
    auto: localStorage.getItem(KEYS.auto) !== '0',
    detected: null,
    lastOutput: '',
    loading: false,
    seq: 0,
    controller: null,
    history: readJson(KEYS.history, []),
    favorites: readJson(KEYS.favorites, []),
    drawerTab: 'history'
  };
  if (!LANG_MAP[state.sl]) state.sl = 'auto';
  if (!LANG_MAP[state.tl] || state.tl === 'auto') state.tl = 'fa';
  if (state.sl === state.tl) state.sl = 'auto';

  /* ---------- DOM ---------- */
  const $ = id => document.getElementById(id);
  const el = {
    html: document.documentElement,
    sourceLang: $('sourceLang'), targetLang: $('targetLang'), btnSwap: $('btnSwap'),
    quickLangs: $('quickLangs'), inputText: $('inputText'), outputText: $('outputText'),
    charCount: $('charCount'), detectPill: $('detectPill'), providerPill: $('providerPill'),
    emptyState: $('emptyState'), loadingState: $('loadingState'), errorState: $('errorState'),
    errorMsg: $('errorMsg'), btnRetry: $('btnRetry'), btnTranslate: $('btnTranslate'),
    btnCopy: $('btnCopy'), btnClear: $('btnClear'), btnPaste: $('btnPaste'),
    btnSpeakInput: $('btnSpeakInput'), btnSpeakOutput: $('btnSpeakOutput'),
    btnFavorite: $('btnFavorite'), btnShare: $('btnShare'), autoTranslate: $('autoTranslate'),
    statusHint: $('statusHint'), btnTheme: $('btnTheme'), btnUiLang: $('btnUiLang'),
    btnSettings: $('btnSettings'), btnHistory: $('btnHistory'), historyCount: $('historyCount'),
    drawer: $('drawer'), drawerOverlay: $('drawerOverlay'), btnCloseDrawer: $('btnCloseDrawer'),
    drawerList: $('drawerList'), historySearch: $('historySearch'), btnClearList: $('btnClearList'),
    modal: $('settingsModal'), modalOverlay: $('modalOverlay'), btnCloseModal: $('btnCloseModal'),
    libreUrl: $('libreUrl'), libreKey: $('libreKey'), btnSaveSettings: $('btnSaveSettings'),
    btnResetSettings: $('btnResetSettings'), toast: $('toast')
  };

  const t = key => (UI[state.ui] && UI[state.ui][key]) || UI.fa[key] || key;
  const langName = code => {
    const l = LANG_MAP[code];
    if (!l) return code || '?';
    return l[state.ui] || l.fa;
  };
  const isRtl = code => Boolean(LANG_MAP[code] && LANG_MAP[code].rtl);
  const setDir = (node, code) => {
    node.dir = isRtl(code) ? 'rtl' : 'ltr';
    node.lang = code && code !== 'auto' ? code : 'en';
  };

  let toastTimer = null;
  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2400);
  }

  /* ---------- UI setup ---------- */
  function applyUi() {
    el.html.dataset.ui = state.ui;
    el.html.lang = state.ui;
    el.html.dir = state.ui === 'fa' ? 'rtl' : 'ltr';
    el.btnUiLang.textContent = state.ui === 'fa' ? 'EN' : 'فا';
    document.title = state.ui === 'fa' ? 'مترجمان | ترجمه آنلاین رایگان' : 'Motarjeman | Free Online Translator';
    document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(node => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    const fa = state.ui === 'fa';
    [['btnHistory', fa ? 'تاریخچه' : 'History'],
     ['btnSettings', fa ? 'تنظیمات' : 'Settings'],
     ['btnTheme', fa ? 'تغییر پوسته' : 'Toggle theme'],
     ['btnUiLang', fa ? 'زبان رابط' : 'Interface language']].forEach(([id, label]) => {
      const b = $(id);
      b.title = label;
      b.setAttribute('aria-label', label);
    });
    fillLanguageSelects();
    renderQuickChips();
    setDir(el.inputText, state.sl === 'auto' ? (state.detected || 'en') : state.sl);
    setDir(el.outputText, state.tl);
    updateHistoryBadge();
    if (!el.drawer.hidden) renderDrawer();
  }

  function fillLanguageSelects() {
    const opts = LANGS.map(l => `<option value="${l.code}">${l[state.ui] || l.fa}</option>`).join('');
    el.sourceLang.innerHTML = opts;
    el.targetLang.innerHTML = LANGS.filter(l => l.code !== 'auto').map(l => `<option value="${l.code}">${l[state.ui] || l.fa}</option>`).join('');
    el.sourceLang.value = state.sl;
    el.targetLang.value = state.tl;
  }

  function renderQuickChips() {
    el.quickLangs.innerHTML = '';
    for (const code of CORE_CODES) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'quick-chip' + (state.tl === code ? ' active' : '');
      chip.textContent = langName(code);
      chip.title = state.ui === 'fa' ? `ترجمه به ${langName(code)}` : `Translate to ${langName(code)}`;
      chip.addEventListener('click', () => {
        if (state.sl === code) state.sl = state.tl === code ? 'auto' : state.tl;
        state.tl = code;
        el.sourceLang.value = state.sl;
        el.targetLang.value = state.tl;
        localStorage.setItem(KEYS.sl, state.sl);
        localStorage.setItem(KEYS.tl, state.tl);
        renderQuickChips();
        setDir(el.inputText, state.sl === 'auto' ? (state.detected || 'en') : state.sl);
        setDir(el.outputText, state.tl);
        if (el.inputText.value.trim()) translate();
      });
      el.quickLangs.appendChild(chip);
    }
  }

  function applyTheme(theme) {
    el.html.dataset.theme = theme;
    localStorage.setItem(KEYS.theme, theme);
  }
  applyTheme(localStorage.getItem(KEYS.theme) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  /* ---------- Helpers ---------- */
  function decodeEntities(str) {
    const txt = document.createElement('textarea');
    txt.innerHTML = str;
    return txt.value;
  }
  function splitChunks(text, maxLen) {
    const lines = text.split('\n');
    const chunks = [];
    let buf = '';
    for (const line of lines) {
      if (buf && buf.length + 1 + line.length > maxLen) { chunks.push(buf); buf = ''; }
      let rest = line;
      while (rest.length > maxLen) {
        let cut = rest.lastIndexOf(' ', maxLen);
        if (cut < maxLen * 0.5) cut = maxLen;
        chunks.push(rest.slice(0, cut));
        rest = rest.slice(cut).trimStart();
      }
      buf = buf ? buf + '\n' + rest : rest;
    }
    if (buf) chunks.push(buf);
    return chunks;
  }
  async function fetchJson(url, signal, timeoutMs = 9000) {
    const ctrl = new AbortController();
    const onAbort = () => ctrl.abort();
    if (signal) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      signal.addEventListener('abort', onAbort, { once: true });
    }
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
    }
  }
  const isCodeLike = s => typeof s === 'string' && /^[a-z]{2,3}(?:[-_][A-Za-z]{2,4})?$/.test(s);
  const normCode = s => s.replace('_', '-');

  function parseGoogle(data) {
    if (typeof data === 'string') return { text: data, detected: null };
    if (!Array.isArray(data)) throw new Error('Unexpected response');
    let segments = [];
    let detected = null;
    const first = data[0];
    if (Array.isArray(first)) {
      if (typeof first[0] === 'string') {
        if (data.length > 1 && Array.isArray(data[1]) && typeof data[1][0] === 'string') {
          for (const row of data) {
            if (Array.isArray(row) && typeof row[0] === 'string') {
              segments.push(row[0]);
              if (!detected && isCodeLike(row[1])) detected = normCode(row[1]);
            }
          }
        } else if (first.length === 2 && isCodeLike(first[1])) {
          segments.push(first[0]);
          detected = normCode(first[1]);
        } else {
          segments = first.filter(x => typeof x === 'string');
        }
      } else if (Array.isArray(first[0])) {
        for (const entry of first) {
          if (Array.isArray(entry)) segments.push(entry[1] || entry[0]);
          else if (typeof entry === 'string') segments.push(entry);
        }
      }
    } else if (typeof first === 'string') segments = [first];
    if (!detected && isCodeLike(data[1])) detected = normCode(data[1]);
    const text = segments.join('').replace(/\\n/g, '\n').replace(/\\t/g, '\t').trim();
    return { text, detected };
  }

  /* ---------- Providers ---------- */
  async function googleChrome(text, sl, tl, signal) {
    const chunks = splitChunks(text, 1800);
    let out = [], detected = null;
    for (const chunk of chunks) {
      const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunk)}`;
      const parsed = parseGoogle(await fetchJson(url, signal, 9000));
      if (!parsed.text) throw new Error('Empty Google response');
      out.push(parsed.text);
      if (parsed.detected) detected = parsed.detected;
    }
    return { text: out.join('\n'), detected, provider: 'Google' };
  }

  async function googleGtx(text, sl, tl, signal) {
    const chunks = splitChunks(text, 1500);
    let out = [], detected = null;
    for (const chunk of chunks) {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(chunk)}`;
      const data = await fetchJson(url, signal, 8000);
      const parts = Array.isArray(data[0]) ? data[0].filter(x => Array.isArray(x) && typeof x[0] === 'string').map(x => x[0]) : [];
      let textPart = parts.join('');
      if (!textPart && typeof data[0] === 'string') textPart = data[0];
      if (!textPart) throw new Error('Empty gtx response');
      out.push(textPart);
      if (isCodeLike(data[2])) detected = normCode(data[2]);
      else if (isCodeLike(data[1])) detected = normCode(data[1]);
    }
    return { text: out.join('\n'), detected, provider: 'Google' };
  }

  async function myMemoryChunk(text, sl, tl, signal) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(sl)}%7C${encodeURIComponent(tl)}`;
    const data = await fetchJson(url, signal, 9000);
    const raw = data && data.responseData && data.responseData.translatedText;
    if (data.responseStatus && Number(data.responseStatus) !== 200) throw new Error('MyMemory status');
    if (typeof raw !== 'string' || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR|MYMEMORY LIMIT/i.test(raw)) {
      throw new Error('MyMemory unavailable');
    }
    const translated = decodeEntities(raw);
    if (!translated || translated.toLowerCase() === text.toLowerCase()) throw new Error('MyMemory empty');
    return translated;
  }

  async function myMemory(text, sl, tl, signal, detected) {
    const actualSl = sl === 'auto' ? (detected || 'en') : sl;
    const chunks = splitChunks(text, 450);
    const canDirect = Boolean(LANG_MAP[actualSl]?.mm && LANG_MAP[tl]?.mm);
    const tryPairs = canDirect
      ? [[LANG_MAP[actualSl].mm, LANG_MAP[tl].mm]]
      : [[LANG_MAP[actualSl]?.mm || actualSl, 'en'], ['en', LANG_MAP[tl]?.mm || tl]];
    const usePivot = tryPairs.length === 2;
    let current = chunks;
    for (const [from, to] of tryPairs) {
      const next = [];
      for (const chunk of current) next.push(await myMemoryChunk(chunk, from, to, signal));
      current = next;
    }
    return { text: current.join('\n'), detected: null, provider: usePivot ? `${t('pivot')} · MyMemory` : 'MyMemory' };
  }

  async function libreTranslate(text, sl, tl, signal) {
    if (!settings.libreUrl) throw new Error('No LibreTranslate URL');
    const base = settings.libreUrl.replace(/\/+$/, '');
    const body = { q: text, source: sl, target: tl, format: 'text' };
    if (settings.libreKey) body.api_key = settings.libreKey;
    const ctrl = new AbortController();
    const onAbort = () => ctrl.abort();
    if (signal) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      signal.addEventListener('abort', onAbort, { once: true });
    }
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch(`${base}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
      if (!res.ok) throw new Error(`LibreTranslate HTTP ${res.status}`);
      const data = await res.json();
      if (!data.translatedText) throw new Error('Empty LibreTranslate response');
      return { text: data.translatedText, detected: data.detectedLanguage?.language || null, provider: 'LibreTranslate' };
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
    }
  }

  function offlinePhrase(text, sl, tl, detected) {
    const key = normalize(text);
    const candidates = [sl === 'auto' ? (detected || 'auto') : sl, 'en', 'fa', 'ar', 'tr', 'fr', 'de'];
    for (const from of candidates) {
      const entry = PHRASE_INDEX.get(`${from}|${key}`);
      if (entry && entry[tl]) {
        return { text: entry[tl], detected: detected || (from !== 'auto' ? from : null), provider: t('offline') };
      }
    }
    return null;
  }

  /* ---------- Translation flow ---------- */
  function setView(mode) {
    el.emptyState.hidden = mode !== 'empty';
    el.loadingState.hidden = mode !== 'loading';
    el.errorState.hidden = mode !== 'error';
    el.outputText.hidden = mode !== 'done';
    el.btnTranslate.disabled = mode === 'loading';
    state.loading = mode === 'loading';
  }

  function guessLanguage(text) {
    if (/[\u0600-\u06FF]/.test(text)) {
      if (/[\u0680-\u06FF]|[\u067E\u0686\u0698\u06AF\u06CC]|پ|چ|ژ|گ|ی/.test(text)) return 'fa';
      return 'ar';
    }
    if (/[\u0590-\u05FF]/.test(text)) return 'he';
    if (/[\u3040-\u30FF]/.test(text)) return 'ja';
    if (/[\uAC00-\uD7AF]/.test(text)) return 'ko';
    if (/[\u4E00-\u9FFF]/.test(text)) return 'zh-CN';
    if (/[\u0400-\u04FF]/.test(text)) return 'ru';
    return 'en';
  }

  function updateCharCount() {
    const len = el.inputText.value.length;
    el.charCount.textContent = `${len} / 5000`;
    el.charCount.classList.toggle('warn', len >= 4800);
  }

  async function translate() {
    const text = el.inputText.value.trim();
    const sl = state.sl;
    const tl = state.tl;
    if (state.controller) state.controller.abort();
    if (!text) {
      state.detected = null;
      el.detectPill.hidden = true;
      el.providerPill.hidden = true;
      el.outputText.textContent = '';
      state.lastOutput = '';
      updateFavoriteState();
      setView('empty');
      return;
    }
    if (sl !== 'auto' && sl === tl) {
      el.outputText.textContent = text;
      state.lastOutput = text;
      el.providerPill.hidden = true;
      setView('done');
      setDir(el.outputText, tl);
      updateFavoriteState();
      return;
    }

    const mySeq = ++state.seq;
    state.controller = new AbortController();
    const signal = state.controller.signal;
    setView('loading');
    el.statusHint.textContent = '';

    const providers = [];
    if (settings.providerMode === 'libre') {
      providers.push(libreTranslate);
    } else if (settings.libreUrl) {
      providers.push(libreTranslate, googleChrome, googleGtx, myMemory);
    } else {
      providers.push(googleChrome, googleGtx, myMemory);
    }

    let lastError = null;
    for (const provider of providers) {
      if (signal.aborted || mySeq !== state.seq) return;
      try {
        const result = await provider(text, sl, tl, signal);
        if (signal.aborted || mySeq !== state.seq) return;
        if (!result || !result.text) throw new Error('Empty result');
        finishSuccess(text, sl, tl, result);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        lastError = err;
      }
    }

    // Offline phrasebook fallback
    if (settings.providerMode !== 'libre') {
      const detected = state.detected || (sl === 'auto' ? guessLanguage(text) : null);
      const phrase = offlinePhrase(text, sl, tl, detected);
      if (phrase && !signal.aborted && mySeq === state.seq) {
        finishSuccess(text, sl, tl, phrase);
        return;
      }
    }

    if (signal.aborted || mySeq !== state.seq) return;
    el.errorMsg.textContent = navigator.onLine === false ? t('errNetwork') : t('errAll');
    setView('error');
  }

  function finishSuccess(input, sl, tl, result) {
    state.lastOutput = result.text;
    state.detected = result.detected || (sl === 'auto' ? guessLanguage(input) : null);
    el.outputText.textContent = result.text;
    setDir(el.outputText, tl);
    setView('done');
    el.providerPill.textContent = result.provider || 'Google';
    el.providerPill.classList.toggle('offline', /offline|آفلاین/.test(result.provider || ''));
    el.providerPill.hidden = false;

    if (sl === 'auto' && state.detected) {
      el.detectPill.textContent = `${t('detected')} ${langName(state.detected)}`;
      el.detectPill.hidden = false;
      setDir(el.inputText, state.detected);
    } else {
      el.detectPill.hidden = true;
      setDir(el.inputText, sl);
    }
    updateFavoriteState();

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sl, tl, input, output: result.text,
      detected: state.detected, provider: result.provider, time: Date.now()
    };
    state.history = [entry, ...state.history.filter(h => !(h.input === input && h.sl === sl && h.tl === tl))].slice(0, 60);
    saveJson(KEYS.history, state.history);
    updateHistoryBadge();
    if (!el.drawer.hidden) renderDrawer();
  }

  function updateFavoriteState() {
    const input = el.inputText.value.trim();
    const isFav = Boolean(input && state.lastOutput && state.favorites.some(f => f.input === input && f.tl === state.tl));
    el.btnFavorite.classList.toggle('active', isFav);
  }

  function updateHistoryBadge() {
    el.historyCount.textContent = String(state.history.length);
    el.historyCount.hidden = state.history.length === 0;
  }

  /* ---------- Actions ---------- */
  function swapLanguages() {
    const oldSl = state.sl;
    const oldTl = state.tl;
    if (oldSl === 'auto') {
      state.sl = oldTl;
      state.tl = state.detected && state.detected !== oldTl ? state.detected : 'en';
    } else {
      state.sl = oldTl;
      state.tl = oldSl;
    }
    el.sourceLang.value = state.sl;
    el.targetLang.value = state.tl;
    localStorage.setItem(KEYS.sl, state.sl);
    localStorage.setItem(KEYS.tl, state.tl);
    const out = state.lastOutput;
    el.inputText.value = out;
    el.outputText.textContent = '';
    state.lastOutput = '';
    state.detected = null;
    updateCharCount();
    setDir(el.inputText, state.sl);
    setDir(el.outputText, state.tl);
    renderQuickChips();
    setView('empty');
    if (out) translate();
  }

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast(msg || t('copied'));
  }

  function speak(text, code) {
    if (!('speechSynthesis' in window)) { toast(t('noSpeech')); return; }
    const lang = LANG_MAP[code]?.speech || code;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    if (lang) utter.lang = lang;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(v => v.lang && lang && v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  }

  function toggleFavorite() {
    const input = el.inputText.value.trim();
    if (!input || !state.lastOutput) return;
    const idx = state.favorites.findIndex(f => f.input === input && f.tl === state.tl);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      toast(t('removed'));
    } else {
      state.favorites.unshift({ input, output: state.lastOutput, sl: state.sl, tl: state.tl, detected: state.detected, time: Date.now() });
      state.favorites = state.favorites.slice(0, 60);
      toast(t('saved'));
    }
    saveJson(KEYS.favorites, state.favorites);
    updateFavoriteState();
    if (!el.drawer.hidden) renderDrawer();
  }

  async function share() {
    const input = el.inputText.value.trim();
    if (!input || !state.lastOutput) return;
    const text = `${input}\n────────\n${state.lastOutput}`;
    if (navigator.share) {
      try { await navigator.share({ title: t('appName'), text }); return; }
      catch (err) { if (err && err.name === 'AbortError') return; }
    }
    await copyText(text, t('shareDone'));
  }

  /* ---------- Drawer (history / favorites) ---------- */
  function openDrawer() {
    el.drawer.hidden = false;
    el.drawerOverlay.hidden = false;
    renderDrawer();
  }
  function closeDrawer() {
    el.drawer.hidden = true;
    el.drawerOverlay.hidden = true;
  }
  function renderDrawer() {
    const list = state.drawerTab === 'history' ? state.history : state.favorites;
    const q = normalize(el.historySearch.value);
    const filtered = q ? list.filter(i => normalize(i.input).includes(q) || normalize(i.output).includes(q)) : list;
    el.drawer.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === state.drawerTab));
    el.btnClearList.hidden = filtered.length === 0;
    if (!filtered.length) {
      el.drawerList.innerHTML = `<div class="drawer-empty">${t('emptyList')}</div>`;
      return;
    }
    el.drawerList.innerHTML = '';
    for (const item of filtered) {
      const card = document.createElement('div');
      card.className = 'history-card';
      const from = item.sl === 'auto' ? (item.detected ? `${langName(item.detected)} (${t('detected').replace(':', '').trim()})` : langName('auto')) : langName(item.sl);
      const meta = document.createElement('div');
      meta.className = 'history-meta';
      const langSpan = document.createElement('span');
      langSpan.className = 'history-lang';
      langSpan.textContent = `${from} → ${langName(item.tl)}`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'history-del';
      del.textContent = '×';
      del.title = t('clear');
      del.addEventListener('click', ev => {
        ev.stopPropagation();
        const key = state.drawerTab === 'history' ? 'history' : 'favorites';
        state[key] = state[key].filter(x => x.id !== item.id);
        saveJson(KEYS[key], state[key]);
        updateHistoryBadge();
        updateFavoriteState();
        renderDrawer();
      });
      meta.append(langSpan, del);

      const src = document.createElement('div');
      src.className = 'history-src';
      src.textContent = item.input;
      setDir(src, item.detected || (item.sl === 'auto' ? 'en' : item.sl));

      const dst = document.createElement('div');
      dst.className = 'history-dst';
      dst.textContent = item.output;
      setDir(dst, item.tl);

      card.append(meta, src, dst);
      card.addEventListener('click', () => {
        state.sl = item.sl;
        state.tl = item.tl;
        el.sourceLang.value = state.sl;
        el.targetLang.value = state.tl;
        localStorage.setItem(KEYS.sl, state.sl);
        localStorage.setItem(KEYS.tl, state.tl);
        el.inputText.value = item.input;
        updateCharCount();
        renderQuickChips();
        setDir(el.inputText, item.detected || (item.sl === 'auto' ? 'en' : item.sl));
        setDir(el.outputText, item.tl);
        closeDrawer();
        translate();
      });
      el.drawerList.appendChild(card);
    }
  }

  /* ---------- Settings modal ---------- */
  function openModal() {
    el.libreUrl.value = settings.libreUrl;
    el.libreKey.value = settings.libreKey;
    const radio = document.querySelector(`input[name="providerMode"][value="${settings.providerMode}"]`);
    if (radio) radio.checked = true;
    el.modal.hidden = false;
    el.modalOverlay.hidden = false;
  }
  function closeModal() {
    el.modal.hidden = true;
    el.modalOverlay.hidden = true;
  }
  function saveSettings() {
    settings.libreUrl = el.libreUrl.value.trim();
    settings.libreKey = el.libreKey.value.trim();
    const chosen = document.querySelector('input[name="providerMode"]:checked');
    settings.providerMode = chosen ? chosen.value : 'auto';
    saveJson(KEYS.settings, settings);
    closeModal();
    toast(t('settingsSaved'));
    if (el.inputText.value.trim()) translate();
  }

  /* ---------- Event listeners ---------- */
  el.sourceLang.addEventListener('change', () => {
    state.sl = el.sourceLang.value;
    state.detected = null;
    localStorage.setItem(KEYS.sl, state.sl);
    setDir(el.inputText, state.sl === 'auto' ? 'en' : state.sl);
    if (el.inputText.value.trim()) translate();
  });
  el.targetLang.addEventListener('change', () => {
    state.tl = el.targetLang.value;
    localStorage.setItem(KEYS.tl, state.tl);
    setDir(el.outputText, state.tl);
    renderQuickChips();
    updateFavoriteState();
    if (el.inputText.value.trim()) translate();
  });
  el.btnSwap.addEventListener('click', swapLanguages);
  el.btnTranslate.addEventListener('click', translate);
  el.btnRetry.addEventListener('click', translate);

  let debounceTimer = null;
  el.inputText.addEventListener('input', () => {
    updateCharCount();
    clearTimeout(debounceTimer);
    if (!el.inputText.value.trim()) {
      translate();
      return;
    }
    if (state.auto) debounceTimer = setTimeout(translate, 750);
  });
  el.autoTranslate.addEventListener('change', () => {
    state.auto = el.autoTranslate.checked;
    localStorage.setItem(KEYS.auto, state.auto ? '1' : '0');
  });
  el.autoTranslate.checked = state.auto;

  el.btnClear.addEventListener('click', () => {
    el.inputText.value = '';
    updateCharCount();
    translate();
    el.inputText.focus();
    toast(t('cleared'));
  });
  el.btnPaste.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) { el.inputText.value = text.slice(0, 5000); updateCharCount(); translate(); }
    } catch { toast(t('errEmpty')); el.inputText.focus(); }
  });
  el.btnCopy.addEventListener('click', () => { if (state.lastOutput) copyText(state.lastOutput); });
  el.btnSpeakInput.addEventListener('click', () => {
    const text = el.inputText.value.trim();
    if (text) speak(text, state.sl === 'auto' ? (state.detected || 'en') : state.sl);
  });
  el.btnSpeakOutput.addEventListener('click', () => {
    if (state.lastOutput) speak(state.lastOutput, state.tl);
  });
  el.btnFavorite.addEventListener('click', toggleFavorite);
  el.btnShare.addEventListener('click', share);

  el.btnTheme.addEventListener('click', () => applyTheme(el.html.dataset.theme === 'dark' ? 'light' : 'dark'));
  el.btnUiLang.addEventListener('click', () => {
    state.ui = state.ui === 'fa' ? 'en' : 'fa';
    localStorage.setItem(KEYS.ui, state.ui);
    applyUi();
    if (!el.providerPill.hidden && state.lastOutput) {
      el.providerPill.textContent = /offline|آفلاین/.test(el.providerPill.textContent) ? t('offline') : el.providerPill.textContent;
    }
    if (el.detectPill.hidden === false && state.detected) el.detectPill.textContent = `${t('detected')} ${langName(state.detected)}`;
  });

  el.btnHistory.addEventListener('click', openDrawer);
  el.btnCloseDrawer.addEventListener('click', closeDrawer);
  el.drawerOverlay.addEventListener('click', closeDrawer);
  el.historySearch.addEventListener('input', renderDrawer);
  el.drawer.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    state.drawerTab = tab.dataset.tab;
    renderDrawer();
  }));
  el.btnClearList.addEventListener('click', () => {
    const key = state.drawerTab === 'history' ? 'history' : 'favorites';
    state[key] = [];
    saveJson(KEYS[key], []);
    updateHistoryBadge();
    updateFavoriteState();
    renderDrawer();
  });

  el.btnSettings.addEventListener('click', openModal);
  el.btnCloseModal.addEventListener('click', closeModal);
  el.modalOverlay.addEventListener('click', closeModal);
  el.btnSaveSettings.addEventListener('click', saveSettings);
  el.btnResetSettings.addEventListener('click', () => {
    el.libreUrl.value = '';
    el.libreKey.value = '';
    const radio = document.querySelector('input[name="providerMode"][value="auto"]');
    if (radio) radio.checked = true;
  });

  document.addEventListener('keydown', ev => {
    const mod = ev.ctrlKey || ev.metaKey;
    if (!mod) return;
    if (ev.key === 'Enter') { ev.preventDefault(); translate(); }
    else if (ev.shiftKey && ev.key.toLowerCase() === 's') { ev.preventDefault(); swapLanguages(); }
    else if (ev.shiftKey && ev.key.toLowerCase() === 'c') { ev.preventDefault(); if (state.lastOutput) copyText(state.lastOutput); }
    else if (ev.key === 'Escape') { closeDrawer(); closeModal(); }
  });

  /* ---------- Init ---------- */
  applyUi();
  updateCharCount();
  setView('empty');
})();
