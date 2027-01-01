/* اختيار أبيات في صفحات القصائد: دوس على أي بيت أو مجموعة أبيات،
   وبعدين نزّلها بطاقة ذهبية أو انسخها. النص حرفيًا كما هو.
   نظام الحركة: مسح ذهبي عند الاختيار، معيّن يظهر، شريط يصعد بنابض،
   وعداد ينبض — وكلها تسكن مع تقليل الحركة. */
(function () {
  'use strict';
  var title = (document.querySelector('h1') || {}).textContent || '';
  var selected = [];

  var style = document.createElement('style');
  style.textContent = [
    '.verse-line{position:relative;display:block;width:fit-content;max-width:100%;margin-inline:auto;cursor:pointer;padding:.06rem 1.5rem .06rem .7rem;',
    'border-radius:3px;transition:color .35s ease}',
    '.verse-line::before{content:"";position:absolute;inset:0;border-radius:3px;',
    'background:linear-gradient(to left,rgba(212,175,55,.20),rgba(212,175,55,.05) 70%,transparent);',
    'transform:scaleX(0);transform-origin:right center;',
    'transition:transform .55s cubic-bezier(.19,1,.22,1)}',
    '.verse-line::after{content:"";position:absolute;inset-inline-start:.45rem;top:50%;width:8px;height:8px;',
    'background:#d4af37;transform:translateY(-50%) rotate(45deg) scale(0);',
    'transition:transform .45s cubic-bezier(.34,1.56,.64,1)}',
    '.verse-line:hover::before{transform:scaleX(.35)}',
    '.verse-line.sel{color:#f5ecd8}',
    '.verse-line.sel::before{transform:scaleX(1)}',
    '.verse-line.sel::after{transform:translateY(-50%) rotate(45deg) scale(1)}',
    '.verse-line:focus-visible{outline:1px solid rgba(212,175,55,.7);outline-offset:2px}',
    'body.reveal-on .verse-line{opacity:0;transform:translateY(22px);filter:blur(5px);transition:opacity .9s ease,transform 1s cubic-bezier(.19,1,.22,1),filter .9s ease,color .35s ease;transition-delay:var(--rd,0s)}',
    'body.reveal-on .verse-line.in{opacity:1;transform:none;filter:blur(0)}',
    '#verse-bar{position:fixed;inset-inline:0;bottom:0;z-index:60;display:flex;gap:.65rem;',
    'justify-content:center;align-items:center;flex-wrap:wrap;',
    'padding:.95rem 1rem calc(.95rem + env(safe-area-inset-bottom));',
    'background:linear-gradient(to top,rgba(10,8,7,.97),rgba(18,14,10,.93));',
    'backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);',
    'border-top:1px solid rgba(212,175,55,.45);',
    'box-shadow:0 -18px 50px rgba(0,0,0,.55);',
    'font-family:Tajawal,system-ui,sans-serif;',
    'transform:translateY(115%);opacity:0;pointer-events:none;',
    'transition:transform .65s cubic-bezier(.19,1,.22,1),opacity .45s ease}',
    '#verse-bar.show{transform:none;opacity:1;pointer-events:auto}',
    '#verse-bar .vb-count{color:#e3c476;font-family:Amiri,serif;font-size:1.05rem;min-width:7.5rem;text-align:center}',
    '#verse-bar .vb-count.pop{animation:vb-pop .5s cubic-bezier(.34,1.56,.64,1)}',
    '@keyframes vb-pop{0%{transform:scale(1)}40%{transform:scale(1.16)}100%{transform:scale(1)}}',
    '#verse-bar button{position:relative;overflow:hidden;font-family:Tajawal,system-ui,sans-serif;',
    'font-size:.87rem;letter-spacing:.03em;color:#e9dfcc;background:transparent;',
    'border:1px solid rgba(184,157,106,.55);border-radius:2px;padding:.62rem 1.45rem;cursor:pointer;',
    'transition:border-color .3s,color .3s,transform .3s}',
    '#verse-bar button:hover,#verse-bar button:focus-visible{border-color:#d4af37;color:#f5ecd8;outline:none;transform:translateY(-1px)}',
    '#verse-bar button.primary{color:#171208;font-weight:700;border-color:#c9a45c;',
    'background:linear-gradient(160deg,#e3c476,#c9a45c 55%,#a9823f)}',
    /* اللمعة داخل طبقة مقصوصة بدائرة الزر نفسها، حتى لا تهرب فوق جيرانها
       (الزر overflow:visible من أجل التسمية، فالقصّ على الطبقة الداخلية) */
    '#verse-bar .ia-clip{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none}',
    '#verse-bar .ia-shine{position:absolute;top:0;bottom:0;width:45%;left:-60%;',
    'background:linear-gradient(105deg,transparent,rgba(255,248,225,.55),transparent);',
    'transform:skewX(-18deg);transition:left .65s ease}',
    '#verse-bar button.primary:hover .ia-shine,#verse-bar button.primary:focus-visible .ia-shine{left:115%}',

    '#verse-bar button.ia-dl{position:relative;overflow:visible;width:48px;height:48px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:50%}',
    '#verse-bar button.ia-dl svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    '#verse-bar .ia-tip{position:absolute;bottom:calc(100% + 12px);left:50%;transform:translate(-50%,5px) scale(.96);background:#171208;color:#f5ecd8;border:1px solid rgba(212,175,55,.65);border-radius:2px;padding:.38rem .75rem;font-family:Tajawal,system-ui,sans-serif;font-size:.8rem;font-weight:400;white-space:nowrap;opacity:0;pointer-events:none;box-shadow:0 14px 34px rgba(0,0,0,.5);transition:opacity .35s ease,transform .45s cubic-bezier(.19,1,.22,1);z-index:70}',
    '#verse-bar .ia-tip::after{content:"";position:absolute;top:100%;left:50%;width:8px;height:8px;background:#171208;border-right:1px solid rgba(212,175,55,.65);border-bottom:1px solid rgba(212,175,55,.65);transform:translate(-50%,-4px) rotate(45deg)}',
    '#verse-bar button.ia-dl:hover .ia-tip,#verse-bar button.ia-dl:focus-visible .ia-tip{opacity:1;transform:translate(-50%,0) scale(1)}',
    '@media (prefers-reduced-motion:reduce){',
    '.verse-line,.verse-line::before,.verse-line::after,#verse-bar,#verse-bar button{transition:none!important}',
    'body.reveal-on .verse-line{opacity:1;transform:none;filter:none;transition:none}',
    '#verse-bar .vb-count.pop{animation:none}#verse-bar .ia-shine{display:none}#verse-bar .ia-tip{transition:none}}'
  ].join('');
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

  /* ظهور الأبيات بيت بيت مع الاسكرول، بتتابع هادئ داخل كل مقطع */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('reveal-on');
    document.querySelectorAll('main > p:not([class])').forEach(function (p) {
      p.querySelectorAll('.verse-line').forEach(function (el, i) {
        el.style.setProperty('--rd', (i * 0.14) + 's');
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.verse-line').forEach(function (el) { io.observe(el); });
  }

  var bar = document.createElement('div');
  bar.id = 'verse-bar';
  bar.innerHTML = '<span class="vb-count" aria-live="polite"></span>' +
    '<button type="button" class="primary ia-dl" id="vb-card" aria-label="نزّلها بطاقة"><span class="ia-clip" aria-hidden="true"><span class="ia-shine"></span></span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 20.5h15"/></svg><span class="ia-tip" aria-hidden="true">نزّلها بطاقة</span></button>' +
    '<button type="button" id="vb-copy">انسخ الأبيات</button>' +
    '<button type="button" id="vb-clear">امسح الاختيار</button>';
  document.body.appendChild(bar);
  var countEl = bar.querySelector('.vb-count');

  function refresh(pop) {
    selected = Array.prototype.slice.call(document.querySelectorAll('.verse-line.sel'));
    countEl.textContent = selected.length === 1 ? 'بيت واحد مختار'
      : selected.length + ' أبيات مختارة';
    bar.classList.toggle('show', selected.length > 0);
    if (pop && selected.length) {
      countEl.classList.remove('pop');
      void countEl.offsetWidth;
      countEl.classList.add('pop');
    }
  }
  function toggle(el) {
    el.classList.toggle('sel');
    el.setAttribute('aria-pressed', el.classList.contains('sel') ? 'true' : 'false');
    refresh(true);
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
        { title: title.trim(), filename: 'ila-ayn-abyat.png', verseCount: selected.length });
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
    refresh(false);
  });

  var hint = document.querySelector('.hint');
  if (hint) hint.textContent = 'دوس على أي بيت أو مجموعة أبيات عشان تختارها وتنزّلها بطاقة.';
})();
