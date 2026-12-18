(function(){
  'use strict';

  /* ================= ЯЗЫКИ (топ-10 по числу носителей) ================= */
  const LANGS = {
    en:{ name:'English', locale:'en-US', dir:'ltr', t:{
      title:'QR Code Generator', placeholder:'https://github.com/username',
      generate:'Generate', download:'Download PNG', paste:'Paste',
      empty:'Enter a link to get started', invalid:'That doesn’t look like a valid link',
      theme:'Toggle theme', language:'Language' }},

    zh:{ name:'中文', locale:'zh-CN', dir:'ltr', t:{
      title:'二维码生成器', placeholder:'https://github.com/username',
      generate:'生成', download:'下载 PNG', paste:'粘贴',
      empty:'输入链接开始生成', invalid:'这不是有效的链接',
      theme:'切换主题', language:'语言' }},

    hi:{ name:'हिन्दी', locale:'hi-IN', dir:'ltr', t:{
      title:'QR कोड जनरेटर', placeholder:'https://github.com/username',
      generate:'बनाएँ', download:'PNG डाउनलोड करें', paste:'पेस्ट करें',
      empty:'शुरू करने के लिए लिंक दर्ज करें', invalid:'यह सही लिंक नहीं लगता',
      theme:'थीम बदलें', language:'भाषा' }},

    es:{ name:'Español', locale:'es-ES', dir:'ltr', t:{
      title:'Generador de códigos QR', placeholder:'https://github.com/usuario',
      generate:'Generar', download:'Descargar PNG', paste:'Pegar',
      empty:'Introduce un enlace para empezar', invalid:'Ese enlace no parece válido',
      theme:'Cambiar tema', language:'Idioma' }},

    ar:{ name:'العربية', locale:'ar-SA', dir:'rtl', t:{
      title:'منشئ رمز QR', placeholder:'https://github.com/username',
      generate:'إنشاء', download:'تنزيل PNG', paste:'لصق',
      empty:'أدخل رابطًا للبدء', invalid:'يبدو أن هذا الرابط غير صالح',
      theme:'تبديل السمة', language:'اللغة' }},

    fr:{ name:'Français', locale:'fr-FR', dir:'ltr', t:{
      title:'Générateur de QR code', placeholder:'https://github.com/utilisateur',
      generate:'Générer', download:'Télécharger le PNG', paste:'Coller',
      empty:'Saisissez un lien pour commencer', invalid:'Ce lien ne semble pas valide',
      theme:'Changer de thème', language:'Langue' }},

    bn:{ name:'বাংলা', locale:'bn-BD', dir:'ltr', t:{
      title:'QR কোড জেনারেটর', placeholder:'https://github.com/username',
      generate:'তৈরি করুন', download:'PNG ডাউনলোড করুন', paste:'পেস্ট',
      empty:'শুরু করতে একটি লিংক দিন', invalid:'এটি সঠিক লিংক নয়',
      theme:'থিম পরিবর্তন', language:'ভাষা' }},

    pt:{ name:'Português', locale:'pt-BR', dir:'ltr', t:{
      title:'Gerador de QR Code', placeholder:'https://github.com/usuario',
      generate:'Gerar', download:'Baixar PNG', paste:'Colar',
      empty:'Digite um link para começar', invalid:'Esse link não parece válido',
      theme:'Alternar tema', language:'Idioma' }},

    ru:{ name:'Русский', locale:'ru-RU', dir:'ltr', t:{
      title:'Генератор QR-кодов', placeholder:'https://github.com/username',
      generate:'Сгенерировать', download:'Скачать PNG', paste:'Вставить',
      empty:'Введите ссылку, чтобы начать', invalid:'Это не похоже на корректную ссылку',
      theme:'Сменить тему', language:'Язык' }},

    ur:{ name:'اردو', locale:'ur-PK', dir:'rtl', t:{
      title:'کیو آر کوڈ جنریٹر', placeholder:'https://github.com/username',
      generate:'بنائیں', download:'PNG ڈاؤن لوڈ کریں', paste:'چسپاں کریں',
      empty:'شروع کرنے کے لیے لنک درج کریں', invalid:'یہ درست لنک نہیں لگتا',
      theme:'تھیم تبدیل کریں', language:'زبان' }}
  };
  const ORDER = ['en','zh','hi','es','ar','fr','bn','pt','ru','ur'];

  /* ================= ЭЛЕМЕНТЫ ================= */
  const $ = s => document.querySelector(s);
  const htmlEl   = document.documentElement;
  const input    = $('#url');
  const stage    = $('#stage');
  const download = $('#download');
  const langSel  = $('#langSel');
  const themeBtn = $('#themeBtn');
  const pasteBtn = $('#pasteBtn');
  const clockDate= $('#clockDate');
  const clockTime= $('#clockTime');

  const state = { lang:'en', theme:'light' };

  /* ================= ТЕМА ================= */
  function applyTheme(){
    htmlEl.dataset.theme = state.theme;
    localStorage.setItem('qr.theme', state.theme);
  }
  themeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });

  const storedTheme = localStorage.getItem('qr.theme');
  if (storedTheme === 'dark' || storedTheme === 'light') {
    state.theme = storedTheme;
  } else {
    state.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  applyTheme();

  // следовать системной теме, если пользователь не выбирал вручную
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('qr.theme')) {
      state.theme = e.matches ? 'dark' : 'light';
      applyTheme();
    }
  });

  /* ================= ЯЗЫК ================= */
  function detectLang(){
    const stored = localStorage.getItem('qr.lang');
    if (stored && LANGS[stored]) return stored;
    const nav = (navigator.language || 'en').split('-')[0].toLowerCase();
    return LANGS[nav] ? nav : 'en';
  }

  function buildLangSelect(){
    langSel.textContent = '';
    ORDER.forEach(code => {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = LANGS[code].name;
      langSel.appendChild(o);
    });
  }

  let dateFmt = null, timeFmt = null;

  function applyLang(){
    const L = LANGS[state.lang];
    const t = L.t;

    htmlEl.lang = state.lang;
    htmlEl.dir  = L.dir;
    document.title = t.title;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (t[k]) el.textContent = t[k];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.dataset.i18nPh;
      if (t[k]) el.placeholder = t[k];
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const k = el.dataset.i18nTitle;
      if (t[k]) {
        el.title = t[k];
        el.setAttribute('aria-label', t[k]);
      }
    });

    dateFmt = new Intl.DateTimeFormat(L.locale, { weekday:'short', day:'numeric', month:'short' });
    timeFmt = new Intl.DateTimeFormat(L.locale, { hour:'2-digit', minute:'2-digit', second:'2-digit' });

    langSel.value = state.lang;
    tick();
    refreshStageMessage();
  }

  langSel.addEventListener('change', () => {
    state.lang = langSel.value;
    localStorage.setItem('qr.lang', state.lang);
    applyLang();
  });

  /* ================= ЧАСЫ ================= */
  function tick(){
    if (!dateFmt) return;
    const now = new Date();
    clockDate.textContent = dateFmt.format(now);
    clockTime.textContent = timeFmt.format(now);
  }
  setInterval(tick, 1000);

  /* ================= QR ================= */
  function normalizeUrl(s){
    s = s.trim();
    if (!s) return null;
    let candidate = s;
    const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate);
    if (!hasScheme) candidate = 'https://' + candidate;
    try {
      const u = new URL(candidate);
      if (!hasScheme && !u.hostname.includes('.')) return null;
      return u.href;
    } catch {
      return null;
    }
  }

  function setMessage(text, isError){
    stage.textContent = '';
    const span = document.createElement('span');
    span.className = 'placeholder' + (isError ? ' error' : '');
    span.textContent = text;
    stage.appendChild(span);
    download.hidden = true;
  }

  function showEmpty(){
    stage.dataset.mode = 'empty';
    setMessage(LANGS[state.lang].t.empty, false);
  }

  function showError(){
    stage.dataset.mode = 'error';
    setMessage(LANGS[state.lang].t.invalid, true);
  }

  function refreshStageMessage(){
    if (stage.dataset.mode === 'empty') showEmpty();
    else if (stage.dataset.mode === 'error') showError();
  }

  function renderQR(url){
    const qr = qrcode(0, 'M');       // version 0 = авто, M = средняя коррекция
    qr.addData(url);
    qr.make();

    const n = qr.getModuleCount();
    const quiet = 4;
    const cell  = Math.max(4, Math.floor(360 / (n + quiet * 2)));
    const size  = (n + quiet * 2) * cell;

    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';

    for (let r = 0; r < n; r++){
      for (let c = 0; c < n; c++){
        if (qr.isDark(r, c)) {
          ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
        }
      }
    }

    const wrap = document.createElement('div');
    wrap.className = 'qr-wrap';
    wrap.appendChild(canvas);

    stage.textContent = '';
    stage.appendChild(wrap);
    stage.dataset.mode = 'qr';

    download.href = canvas.toDataURL('image/png');
    download.hidden = false;
  }

  function generate(){
    const raw = input.value.trim();
    if (!raw) { showEmpty(); return; }

    const url = normalizeUrl(raw);
    if (!url) { showError(); return; }

    renderQR(url);
  }

  /* ================= СОБЫТИЯ ================= */
  let debounce;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(generate, 450);
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { clearTimeout(debounce); generate(); }
  });
  $('#generate').addEventListener('click', generate);

  pasteBtn.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        input.value = text.trim();
        generate();
      }
    } catch {
      input.focus();
    }
  });

  /* ================= СТАРТ ================= */
  state.lang = detectLang();
  buildLangSelect();
  applyLang();
  showEmpty();

  const qp = new URLSearchParams(location.search).get('url');
  if (qp) { input.value = qp; generate(); }
})();