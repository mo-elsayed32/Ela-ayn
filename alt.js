/* «إلى أين؟» — تحسينات النسخة البديلة: اكتشاف بالمزاج، بحث خفيف،
   ومضة اليوم، وبطاقة مشاركة ذهبية. بلا مكتبات وبلا خادم. */
(function () {
  'use strict';

  /* مزاج من عالم المشروع نفسه، لا تصنيفات عامة.
     القصائد: محطة + مزاج + زمن قراءة تقريبي. */
  var POEMS = [
    { slug: 'poem-teen',  title: 'مولود في الطين',          station: 'المحطة ١', num: '١', plate: 'assets/painting-teen.webp', pos: 'center 18%', moods: ['غضب', 'سؤال'],        minutes: 3, line: 'الكتابة مش هروب. هنا قررت أتكلم.', verse: ['زرعونا في الوحل وقالوا طيروا', 'كأن الطين جناح من خيرهم'] },
    { slug: 'poem-lahyaa', title: 'لا حياء لمن تنادي',        station: 'المحطة ٢', num: '٢', plate: 'assets/painting-lahyaa.webp', moods: ['غضب', 'سخرية'],       minutes: 3, line: 'اخترت الغضب على الصمت. فسألني: إلى أين؟', verse: ['بنادي في زمن كله ماشي بوشّين', 'الضحك في وشّك.. والغلّ مالي العين'] },
    { slug: 'poem-qadiya', title: 'تلك قضية، ولسا العهد حي', station: 'المحطة ٣', num: '٣', plate: 'assets/painting-qadiya.webp', pos: '18% center', moods: ['حنين', 'سؤال'],        minutes: 4, line: 'السؤال مش عني بس.', verse: ['في طفل نام بدري', 'من غير ما يشوف العيد'] },
    { slug: 'poem-sejn',  title: 'سجن العيون',               station: 'المحطة ٤', num: '٤', plate: 'assets/painting-sejn.webp', moods: ['خوف', 'غربة'],         minutes: 2, line: 'كأني حافظ دوري.. في مسرحية بلا جمهور', verse: ['بمِد إيدي للنور.. ترجّعني ألف ظنون', 'وألقى روحي وحدي.. في سجن العيون'] }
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
  /* الومضة الموسّعة: الاقتباس في الكارت، والتكملة كاملة من مصدرها حرفيًا */
  function flashDetail(idx) {
    var entry = (typeof flashTexts !== 'undefined' ? flashTexts : [])[idx];
    return (Array.isArray(entry) && entry[0] && entry[0].expanded && entry[0].detail)
      ? entry[0].detail : '';
  }
  function flashFullLines(idx) {
    var lines = allFlashes()[idx] || [];
    var detail = flashDetail(idx);
    return detail ? lines.concat(detail.split('\n')) : lines;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var resultsEl = document.getElementById('mood-results');
  var searchEl = document.getElementById('mood-search');
  var activeMood = null;

  /* كروت الاكتشاف — لغة Editorial واحدة، وتكوين خاص لكل نص */
  function poemCard(p, i) {
    var v = 'v' + ((i % 4) + 1);
    return '<article class="mood-card poem-line ' + p.slug + ' ' + v + '" style="--plate:url(' + p.plate + ');--pos:' + (p.pos || 'center 32%') + ';--size:' + (p.size || 'cover') + '">' +
      '<div class="mc-kicker"><span>' + esc(p.station) + '</span><span class="mc-rule"></span><span>' + esc(p.moods.join(' / ')) + '</span></div>' +
      '<p class="mc-lines">' + p.verse.map(esc).join('<br>') + '</p>' +
      '<div class="mc-foot"><a class="mc-attr" href="' + p.slug + '/">من «' + esc(p.title) + '»</a>' +
      '<button type="button" class="mc-card-btn ia-dl" data-poem-card="' + i + '" aria-label="نزّلها بطاقة"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 20.5h15"/></svg><span class="ia-tip" aria-hidden="true">نزّلها بطاقة</span></button>' +
      '<a class="mc-go" href="' + p.slug + '/" aria-label="اقرأ ' + esc(p.title) + '">←</a></div>' +
      '<span class="mc-index" aria-hidden="true">' + esc(p.num) + '</span></article>';
  }
  function flashCard(item, i) {
    var v = 'f' + ((i % 3) + 1);
    var dl = '<button type="button" class="mc-card-btn ia-dl" data-flash-card="' + item.idx + '" aria-label="نزّلها بطاقة"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 20.5h15"/></svg><span class="ia-tip" aria-hidden="true">نزّلها بطاقة</span></button>';
    if (!item.detail) {
      return '<article class="mood-card flash ' + v + '">' +
        '<div class="mc-kicker"><span>ومضة من الطريق</span><span class="mc-rule"></span></div>' +
        '<p class="mc-lines">' + item.lines.map(esc).join('<br>') + '</p>' +
        '<div class="mc-foot">' + dl + '</div></article>';
    }
    var cid = 'flash-continuation-' + item.idx;
    var paras = item.detail.split('\n').map(function (line) {
      return '<p>' + esc(line) + '</p>';
    }).join('');
    return '<article class="mood-card flash has-continuation ' + v + '">' +
      '<div class="mc-kicker"><span>ومضة من الطريق</span><span class="mc-rule"></span>' +
      '<span class="mc-cont-badge">لها تكملة</span></div>' +
      '<p class="mc-lines">' + item.lines.map(esc).join('<br>') + '</p>' +
      '<div class="mc-continuation" id="' + cid + '" aria-hidden="true"><div class="mc-cont-inner">' +
      '<span class="mc-cont-rule" aria-hidden="true"><i></i></span>' + paras + '</div></div>' +
      '<div class="mc-foot mc-foot-cont">' +
      '<button type="button" class="mc-expand" data-flash-expand aria-expanded="false" aria-controls="' + cid + '">' +
      '<span class="mc-expand-label">اقرأ التكملة</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9.5 6 6 6-6"/></svg></button>' +
      dl + '</div></article>';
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
    var flashes = allFlashes().map(function (lines, idx) { return { lines: lines, idx: idx, detail: flashDetail(idx) }; })
      .filter(function (item) {
      var text = item.lines.join(' ') + ' ' + item.detail;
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

  /* بطاقة لأي ومضة أو بيت ظاهر في كروت الاكتشاف */
  if (resultsEl) resultsEl.addEventListener('click', function (e) {
    var xb = e.target.closest('[data-flash-expand]');
    if (xb) {
      var card = xb.closest('.has-continuation');
      var region = card && card.querySelector('.mc-continuation');
      if (card && region) {
        var open = card.classList.toggle('is-open');
        xb.setAttribute('aria-expanded', open ? 'true' : 'false');
        region.setAttribute('aria-hidden', open ? 'false' : 'true');
        xb.querySelector('.mc-expand-label').textContent = open ? 'اطوِ التكملة' : 'اقرأ التكملة';
      }
      return;
    }
    var fb = e.target.closest('[data-flash-card]');
    if (fb && window.IlaAynCard) {
      var fi = +fb.getAttribute('data-flash-card');
      window.IlaAynCard(flashFullLines(fi), { filename: 'ila-ayn-wamda.png', splitAt: (allFlashes()[fi] || []).length });
      return;
    }
    var pb = e.target.closest('[data-poem-card]');
    if (pb && window.IlaAynCard) {
      var p = POEMS[+pb.getAttribute('data-poem-card')];
      window.IlaAynCard(p.verse, { title: p.title, filename: 'ila-ayn-' + p.slug + '.png', verseCount: 1 });
    }
  });
  /* بطاقة ومضة الظرف */
  var envBtn = document.getElementById('flash-card-btn');
  if (envBtn) envBtn.addEventListener('click', function () {
    var el = document.getElementById('flash-text');
    if (el && window.IlaAynCard) {
      window.IlaAynCard(el.innerText.split('\n'), { filename: 'ila-ayn-wamda.png' });
    }
  });

  /* ١٢) ومضة اليوم — تدوير ثابت بالتاريخ من المخزون الموجود */
  var dailyEl = document.getElementById('daily-flash-text');
  var flashes = allFlashes();
  var dailyLines = [];
  if (dailyEl && flashes.length) {
    var now = new Date();
    var dayNum = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    /* ومضة الجمعة ١ يناير ٢٠٢٧ مثبّتة ليومها وليلتها (آخر ومضة في المخزون) */
    var pinned = { '2027-0-1': true, '2027-0-2': true };
    var dateKey = now.getFullYear() + '-' + now.getMonth() + '-' + now.getDate();
    dailyLines = pinned[dateKey] ? flashes[flashes.length - 1] : flashes[dayNum % flashes.length];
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

  /* ١٦) بطاقة ومضة اليوم — نفس مولّد البطاقات المشترك */
  var cardBtn = document.getElementById('daily-card');
  if (cardBtn) cardBtn.addEventListener('click', function () {
    if (window.IlaAynCard) window.IlaAynCard(dailyLines, { filename: 'ila-ayn-wamda.png' });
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
