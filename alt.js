/* «إلى أين؟» — تحسينات النسخة البديلة: اكتشاف بالمزاج، بحث خفيف،
   ومضة اليوم، وبطاقة مشاركة ذهبية. بلا مكتبات وبلا خادم. */
(function () {
  'use strict';

  /* مزاج من عالم المشروع نفسه، لا تصنيفات عامة.
     القصائد: محطة + مزاج + زمن قراءة تقريبي. */
  var POEMS = [
    { slug: 'poem-teen',  title: 'مولود في الطين',          station: 'المحطة ١', moods: ['غضب', 'سؤال'],        minutes: 3, line: 'الكتابة مش هروب. هنا قررت أتكلم.' },
    { slug: 'poem-lahyaa', title: 'لا حياء لمن تنادي',        station: 'المحطة ٢', moods: ['غضب', 'سخرية'],       minutes: 3, line: 'اخترت الغضب على الصمت. فسألني: إلى أين؟' },
    { slug: 'poem-qadiya', title: 'تلك قضية، ولسا العهد حي', station: 'المحطة ٣', moods: ['حنين', 'سؤال'],        minutes: 4, line: 'السؤال مش عني بس.' },
    { slug: 'poem-sejn',  title: 'سجن العيون',               station: 'المحطة ٤', moods: ['خوف', 'غربة'],         minutes: 2, line: 'كأني حافظ دوري.. في مسرحية بلا جمهور' }
  ];
  /* ربط الومضات بالمزاج بكلمات من نصها نفسه */
  var MOOD_WORDS = {
    'خوف':   ['خوف', 'مخنوقة', 'ألم', 'وجع', 'مقت'],
    'غربة':  ['ضيع', 'غربة', 'وحيد', 'تايه', 'ضلّ', 'يضل'],
    'غضب':   ['غضب', 'جرأة', 'اتهام', 'كره', 'أقبح'],
    'سؤال':  ['سؤال', 'أسئلة', 'إلى أين', 'معنى', 'طريق', 'سبب'],
    'حنين':  ['حنين', 'ذكرى', 'سعيدة', 'حاضر', 'قطط', 'لطيف'],
    'سخرية': ['رسام', 'عربية فول', 'مثالي', 'أهبل', 'rule']
  };

  function flashLines(entry) {
    if (Array.isArray(entry) && entry[0] && typeof entry[0] === 'object') {
      return entry[0].quote ? [entry[0].quote] : [];
    }
    return Array.isArray(entry) ? entry : [];
  }
  function allFlashes() {
    return (typeof flashTexts !== 'undefined' ? flashTexts : [])
      .map(flashLines).filter(function (l) { return l.length; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var resultsEl = document.getElementById('mood-results');
  var searchEl = document.getElementById('mood-search');
  var activeMood = null;

  function poemCard(p) {
    return '<article class="mood-card"><div class="mc-kind">' + esc(p.station) +
      ' · ' + esc(p.moods.join(' / ')) + ' · قراءة ' + p.minutes + ' دقائق تقريبًا</div>' +
      '<div class="mc-title">' + esc(p.title) + '</div>' +
      '<p class="mc-lines">' + esc(p.line) + '</p>' +
      '<a href="' + p.slug + '/">اقرأ النص في صفحته ←</a></article>';
  }
  function flashCard(lines) {
    return '<article class="mood-card"><div class="mc-kind">ومضة من الطريق</div>' +
      '<p class="mc-lines">' + lines.map(esc).join('<br>') + '</p></article>';
  }

  function render() {
    if (!resultsEl) return;
    var q = (searchEl && searchEl.value || '').trim();
    var html = '';
    var poems = POEMS.filter(function (p) {
      if (activeMood && p.moods.indexOf(activeMood) === -1) return false;
      if (q && (p.title + ' ' + p.line + ' ' + p.moods.join(' ')).indexOf(q) === -1) return false;
      return true;
    });
    html += poems.map(poemCard).join('');
    var words = activeMood ? (MOOD_WORDS[activeMood] || []) : [];
    var flashes = allFlashes().filter(function (lines) {
      var text = lines.join(' ');
      if (activeMood && !words.some(function (w) { return text.indexOf(w) !== -1; })) return false;
      if (q && text.indexOf(q) === -1) return false;
      return true;
    }).slice(0, 6);
    html += flashes.map(flashCard).join('');
    if (!html) {
      html = '<p class="mood-empty">مفيش نص بيرد عليك هنا دلوقتي.<br>جرّب شعور تاني، أو افتح ظرفًا وخلّي الصدفة تختار.</p>';
    }
    resultsEl.innerHTML = html;
  }

  document.querySelectorAll('.mood-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var mood = chip.getAttribute('data-mood');
      activeMood = (activeMood === mood) ? null : mood;
      document.querySelectorAll('.mood-chip').forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-mood') === activeMood ? 'true' : 'false');
      });
      render();
    });
  });
  if (searchEl) searchEl.addEventListener('input', render);
  render();

  /* ١٢) ومضة اليوم — تدوير ثابت بالتاريخ من المخزون الموجود */
  var dailyEl = document.getElementById('daily-flash-text');
  var flashes = allFlashes();
  var dailyLines = [];
  if (dailyEl && flashes.length) {
    var now = new Date();
    var dayNum = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    dailyLines = flashes[dayNum % flashes.length];
    dailyEl.innerHTML = dailyLines.map(esc).join('<br>');
  }

  function copyText(text, btn) {
    function done() {
      var old = btn.textContent; btn.textContent = 'اتنسخت ✓';
      setTimeout(function () { btn.textContent = old; }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    }
  }
  var copyBtn = document.getElementById('daily-copy');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(dailyLines.join('\n') + '\n— محمد السيد | إلى أين؟', copyBtn);
  });

  /* ١٦) بطاقة مشاركة ذهبية للومضة — تُولّد في المتصفح، بلا خادم */
  var cardBtn = document.getElementById('daily-card');
  if (cardBtn) cardBtn.addEventListener('click', function () {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d');
    x.fillStyle = '#14110e'; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = 'rgba(184,157,106,.55)'; x.lineWidth = 2;
    x.strokeRect(48, 48, 984, 1254);
    x.textAlign = 'center'; x.direction = 'rtl';
    x.fillStyle = '#b89d6a'; x.font = '700 44px Amiri, serif';
    x.fillText('إلى أين؟', 540, 190);
    x.fillStyle = '#e9dfcc'; x.font = '400 54px Amiri, serif';
    var y = 560 - (dailyLines.length - 1) * 55;
    dailyLines.forEach(function (line) { x.fillText(line, 540, y); y += 110; });
    x.fillStyle = '#b89d6a'; x.font = '400 36px Amiri, serif';
    x.fillText('محمد السيد', 540, 1180);
    var a = document.createElement('a');
    a.download = 'ila-ayn-wamda.png';
    a.href = c.toDataURL('image/png');
    a.click();
  });

  /* ٣) تحميل كسول لخلفيات المحطات بعد الأولى */
  var wash = document.querySelectorAll('.station-wash div[data-bg]');
  if ('IntersectionObserver' in window && wash.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          wash.forEach(function (d) { d.style.backgroundImage = 'url(' + d.getAttribute('data-bg') + ')'; });
          io.disconnect();
        }
      });
    }, { rootMargin: '600px' });
    var stage = document.querySelector('.station-journey');
    if (stage) io.observe(stage);
  } else {
    wash.forEach(function (d) { d.style.backgroundImage = 'url(' + d.getAttribute('data-bg') + ')'; });
  }
})();
