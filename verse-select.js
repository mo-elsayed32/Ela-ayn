/* اختيار أبيات في صفحات القصائد: دوس على أي بيت أو مجموعة أبيات،
   وبعدين نزّلها بطاقة ذهبية أو انسخها. النص حرفيًا كما هو. */
(function () {
  'use strict';
  var title = (document.querySelector('h1') || {}).textContent || '';
  var selected = [];

  var style = document.createElement('style');
  style.textContent =
    '.verse-line{display:block;cursor:pointer;border-radius:8px;padding:.05rem .6rem;transition:background .2s,color .2s}' +
    '.verse-line:hover{background:rgba(184,157,106,.12)}' +
    '.verse-line.sel{background:rgba(184,157,106,.22);color:#f0e6d2;box-shadow:inset 0 0 0 1px rgba(212,175,55,.55)}' +
    '#verse-bar{position:fixed;inset-inline:0;bottom:0;z-index:50;display:none;gap:.6rem;justify-content:center;align-items:center;flex-wrap:wrap;padding:.8rem 1rem calc(.8rem + env(safe-area-inset-bottom));background:rgba(16,13,10,.94);border-top:1px solid rgba(184,157,106,.4);font-family:Tahoma,sans-serif}' +
    '#verse-bar.show{display:flex}' +
    '#verse-bar .vb-count{color:#b89d6a;font-size:.85rem}' +
    '#verse-bar button{font-family:Tahoma,sans-serif;font-size:.85rem;color:#e9dfcc;background:transparent;border:1px solid rgba(184,157,106,.55);border-radius:999px;padding:.55rem 1.2rem;cursor:pointer}' +
    '#verse-bar button.primary{color:#14110e;background:#c9a45c;border-color:#c9a45c;font-weight:700}';
  document.head.appendChild(style);

  /* لفّ كل سطر من مقاطع القصيدة في عنصر قابل للاختيار، دون مساس بالنص */
  document.querySelectorAll('main > p:not([class])').forEach(function (p) {
    if (p.querySelector('a')) return;
    var text = p.innerText.trim();
    if (!text || text === 'محمد السيد') return;
    var lines = text.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    p.innerHTML = '';
    lines.forEach(function (line) {
      var span = document.createElement('span');
      span.className = 'verse-line';
      span.textContent = line;
      span.setAttribute('role', 'button');
      span.setAttribute('tabindex', '0');
      span.setAttribute('aria-pressed', 'false');
      p.appendChild(span);
    });
  });

  var bar = document.createElement('div');
  bar.id = 'verse-bar';
  bar.innerHTML = '<span class="vb-count"></span>' +
    '<button type="button" class="primary" id="vb-card">نزّلها بطاقة</button>' +
    '<button type="button" id="vb-copy">انسخ الأبيات</button>' +
    '<button type="button" id="vb-clear">امسح الاختيار</button>';
  document.body.appendChild(bar);
  var countEl = bar.querySelector('.vb-count');

  function refresh() {
    selected = Array.prototype.slice.call(document.querySelectorAll('.verse-line.sel'));
    countEl.textContent = selected.length === 1 ? 'بيت واحد مختار'
      : selected.length + ' أبيات مختارة';
    bar.classList.toggle('show', selected.length > 0);
  }
  function toggle(el) {
    el.classList.toggle('sel');
    el.setAttribute('aria-pressed', el.classList.contains('sel') ? 'true' : 'false');
    refresh();
  }
  document.querySelectorAll('.verse-line').forEach(function (el) {
    el.addEventListener('click', function (e) { e.stopPropagation(); toggle(el); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(el); }
    });
  });
  document.getElementById('vb-card').addEventListener('click', function () {
    if (window.IlaAynCard) {
      window.IlaAynCard(selected.map(function (el) { return el.textContent; }),
        { title: title.trim(), filename: 'ila-ayn-abyat.png' });
    }
  });
  document.getElementById('vb-copy').addEventListener('click', function () {
    var t = selected.map(function (el) { return el.textContent; }).join('\n') +
      '\n— محمد السيد | «' + title.trim() + '» | إلى أين؟';
    if (navigator.clipboard) navigator.clipboard.writeText(t);
    this.textContent = 'اتنسخت ✓';
    var btn = this;
    setTimeout(function () { btn.textContent = 'انسخ الأبيات'; }, 2000);
  });
  document.getElementById('vb-clear').addEventListener('click', function () {
    document.querySelectorAll('.verse-line.sel').forEach(function (el) {
      el.classList.remove('sel'); el.setAttribute('aria-pressed', 'false');
    });
    refresh();
  });

  var hint = document.querySelector('.hint');
  if (hint) hint.textContent = 'دوس على أي بيت أو مجموعة أبيات عشان تختارها وتنزّلها بطاقة.';
})();
