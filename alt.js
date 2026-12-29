/* «إلى أين؟» — تحسينات النسخة البديلة: اكتشاف بالمزاج، بحث خفيف،
   ومضة اليوم، وبطاقة مشاركة ذهبية. بلا مكتبات وبلا خادم. */
(function () {
  'use strict';

  /* مزاج من عالم المشروع نفسه، لا تصنيفات عامة.
     القصائد: محطة + مزاج + زمن قراءة تقريبي. */
  var POEMS = [
    { slug: 'poem-teen',  title: 'مولود في الطين',          station: 'المحطة ١', num: '١', plate: 'assets/card-teen-wide.webp', pos: 'center 38%', moods: ['غضب', 'سؤال'],        minutes: 3, line: 'الكتابة مش هروب. هنا قررت أتكلم.', verse: ['زرعونا في الوحل وقالوا طيروا', 'كأن الطين جناح من خيرهم'] },
    { slug: 'poem-lahyaa', title: 'لا حياء لمن تنادي',        station: 'المحطة ٢', num: '٢', plate: 'assets/painting-lahyaa.webp', moods: ['غضب', 'سخرية'],       minutes: 3, line: 'اخترت الغضب على الصمت. فسألني: إلى أين؟', verse: ['بنادي في زمن كله ماشي بوشّين', 'الضحك في وشّك.. والغلّ مالي العين'] },
    { slug: 'poem-qadiya', title: 'تلك قضية، ولسا العهد حي', station: 'المحطة ٣', num: '٣', plate: 'assets/painting-qadiya.webp', pos: '18% center', moods: ['حنين', 'سؤال'],        minutes: 4, line: 'السؤال مش عني بس.', verse: ['في طفل نام بدري', 'من غير ما يشوف العيد'] },
    { slug: 'poem-sejn',  title: 'سجن العيون',               station: 'المحطة ٤', num: '٤', plate: 'assets/painting-sejn.webp', moods: ['خوف', 'غربة'],         minutes: 2, line: 'كأني حافظ دوري.. في مسرحية بلا جمهور', verse: ['بمد إيدي للنور.. ترجعني ألف ظنون', 'والقى روحي وحدي.. في سجن العيون'] }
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

  /* كروت الاكتشاف — لغة Editorial واحدة، وتكوين خاص لكل نص */
  function poemCard(p, i) {
    var v = 'v' + ((i % 4) + 1);
    return '<article class="mood-card poem-line ' + v + '" style="--plate:url(' + p.plate + ');--pos:' + (p.pos || 'center 32%') + ';--size:' + (p.size || 'cover') + '">' +
      '<div class="mc-kicker"><span>' + esc(p.station) + '</span><span class="mc-rule"></span><span>' + esc(p.moods.join(' / ')) + '</span></div>' +
      '<p class="mc-lines">' + p.verse.map(esc).join('<br>') + '</p>' +
      '<div class="mc-foot"><a class="mc-attr" href="' + p.slug + '/">من «' + esc(p.title) + '»</a>' +
      '<a class="mc-go" href="' + p.slug + '/" aria-label="اقرأ ' + esc(p.title) + '">←</a></div>' +
      '<span class="mc-index" aria-hidden="true">' + esc(p.num) + '</span></article>';
  }
  function flashCard(lines, i) {
    var v = 'f' + ((i % 3) + 1);
    return '<article class="mood-card flash ' + v + '">' +
      '<div class="mc-kicker"><span>ومضة من الطريق</span><span class="mc-rule"></span></div>' +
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

  /* ١٦) بطاقة مشاركة «إلى أين؟» — هوية الموقع: خط الهيرو الذهبي، اللوجو، إطار مزدوج */
  var cardBtn = document.getElementById('daily-card');
  if (cardBtn) cardBtn.addEventListener('click', function () {
    var W = 1080, H = 1350;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');

    function finish() {
      var a = document.createElement('a');
      a.download = 'ila-ayn-wamda.png';
      a.href = c.toDataURL('image/png');
      a.click();
    }
    function draw(calligraphy, logo) {
      /* خلفية داكنة بتدرّج دافئ وتوهّج ذهبي خفيف من أعلى */
      var g = x.createRadialGradient(W/2, 180, 60, W/2, 180, 900);
      g.addColorStop(0, '#241c12'); g.addColorStop(.55, '#14110e'); g.addColorStop(1, '#0b0908');
      x.fillStyle = g; x.fillRect(0, 0, W, H);

      /* إطار مزدوج رفيع بزوايا ممتدة */
      x.strokeStyle = 'rgba(184,157,106,.5)'; x.lineWidth = 2;
      x.strokeRect(44, 44, W - 88, H - 88);
      x.strokeStyle = 'rgba(184,157,106,.22)'; x.lineWidth = 1;
      x.strokeRect(58, 58, W - 116, H - 116);
      x.strokeStyle = 'rgba(212,175,55,.85)'; x.lineWidth = 3;
      [[44,44,1,1],[W-44,44,-1,1],[44,H-44,1,-1],[W-44,H-44,-1,-1]].forEach(function (k) {
        x.beginPath();
        x.moveTo(k[0] + 54 * k[2], k[1]); x.lineTo(k[0], k[1]); x.lineTo(k[0], k[1] + 54 * k[3]);
        x.stroke();
      });

      x.textAlign = 'center'; x.direction = 'rtl';

      /* كلمة «إلى أين؟» بخط الهيرو نفسه — الأسود يختفي بمزج screen */
      if (calligraphy) {
        var cw = 430, ch = cw * calligraphy.height / calligraphy.width;
        x.save();
        x.globalCompositeOperation = 'screen';
        x.drawImage(calligraphy, (W - cw) / 2, 96, cw, ch);
        x.restore();
      } else {
        x.fillStyle = '#c9a45c'; x.font = '700 54px Amiri, serif';
        x.fillText('إلى أين؟', W/2, 190);
      }

      /* خط ذهبي فاصل بنقطة وسطية */
      var ly = 372;
      x.strokeStyle = 'rgba(184,157,106,.45)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(330, ly); x.lineTo(505, ly);
      x.moveTo(575, ly); x.lineTo(750, ly); x.stroke();
      x.save(); x.translate(W/2, ly); x.rotate(Math.PI/4);
      x.fillStyle = '#c9a45c'; x.fillRect(-7, -7, 14, 14); x.restore();

      /* نص الومضة — حجم يتكيّف مع طول السطر */
      var lines = dailyLines.slice();
      var size = 64;
      x.font = '400 ' + size + 'px Amiri, serif';
      while (size > 40 && lines.some(function (l) { return x.measureText(l).width > W - 260; })) {
        size -= 4; x.font = '400 ' + size + 'px Amiri, serif';
      }
      var lh = size * 1.9;
      var y = H/2 + 40 - ((lines.length - 1) * lh) / 2;
      x.fillStyle = '#f0e6d2';
      lines.forEach(function (line) { x.fillText(line, W/2, y); y += lh; });

      /* التوقيع واللوجو والرابط */
      if (logo) x.drawImage(logo, W/2 - 34, H - 252, 68, 68);
      x.fillStyle = '#c9a45c'; x.font = '700 40px Amiri, serif';
      x.fillText('محمد السيد', W/2, H - 138);
      x.fillStyle = 'rgba(233,223,204,.55)'; x.font = '400 27px Cairo, sans-serif';
      x.direction = 'ltr';
      x.fillText('mo-elsayed32.github.io/Ela-ayn', W/2, H - 92);
      finish();
    }
    var cal = new Image(), lg = new Image(), pending = 2;
    function ready() { if (--pending === 0) draw(cal.naturalWidth ? cal : null, lg.naturalWidth ? lg : null); }
    cal.onload = cal.onerror = ready;
    lg.onload = lg.onerror = ready;
    cal.src = 'assets/hero-calligraphy.jpg';
    lg.src = 'assets/navbar-logo-dark.png';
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
