/* «إلى أين؟» — نظام بطاقات المشاركة.
   كومبوزيشنات قابلة للاختيار في المعاينة: «إلى أين؟» الأصلي، «اللوحة»،
   «البيت الواحد»، «الطريق». معاينة متحركة قبل التنزيل، والحركة تسكن
   مع تقليل الحركة. التكملة بلون سكّري مكسور للأبيض يفرّقها عن الأساس. */
(function () {
  'use strict';
  var base = document.currentScript && document.currentScript.src
    ? document.currentScript.src.replace(/card\.js(\?.*)?$/, '') : '';
  var CONT_COLOR = '#f8ecd7';   /* سكّري مكسور للأبيض — لون التكملة */
  var BASE_COLOR = '#e6d9bd';

  var style = document.createElement('style');
  style.textContent = [
    '.ia-overlay{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:1.2rem;',
    'background:rgba(8,6,5,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
    'opacity:0;transition:opacity .45s ease;font-family:Tajawal,system-ui,sans-serif;overflow-y:auto}',
    '.ia-overlay.on{opacity:1}',
    '.ia-stage{position:relative;text-align:center;max-width:min(92vw,430px);margin:auto}',
    '.ia-frame{position:relative;padding:10px}',
    '.ia-frame::before,.ia-frame::after{content:"";position:absolute;inset:0;pointer-events:none;',
    'border:1px solid rgba(212,175,55,.55);transform:scale(.96);opacity:0;',
    'transition:transform .9s cubic-bezier(.19,1,.22,1) .15s,opacity .9s ease .15s}',
    '.ia-frame::after{inset:5px;border-color:rgba(212,175,55,.25);transition-delay:.3s}',
    '.ia-overlay.on .ia-frame::before,.ia-overlay.on .ia-frame::after{transform:scale(1);opacity:1}',
    '.ia-img{display:block;width:100%;height:auto;box-shadow:0 34px 90px rgba(0,0,0,.75),0 0 0 1px rgba(212,175,55,.18);',
    'opacity:0;transform:translateY(26px) scale(.965) rotate(-.6deg);',
    'transition:opacity .8s ease,transform .95s cubic-bezier(.19,1,.22,1)}',
    '.ia-overlay.on .ia-img{opacity:1;transform:none}',
    '.ia-overlay.on .ia-img.swap{opacity:.25;transform:scale(.985);transition:opacity .18s ease,transform .18s ease}',
    /* الكلمة تحت الكارت: شفافية أخيرة ثابتة .78 من أول ظهورها لآخره —
       لا تصعد لواحد ثم تهبط، فلا دروب مفاجئ يؤذي العين */
    '.ia-cap{margin:.9rem 0 0;color:#f0e6d2;font-family:Amiri,serif;font-size:1.02rem;',
    'opacity:0;transform:translateY(10px);transition:opacity .6s ease .5s,transform .6s ease .5s}',
    '.ia-overlay.on .ia-cap{opacity:.78;transform:none}',
    '.ia-comps{display:flex;gap:.45rem;justify-content:center;flex-wrap:wrap;margin-top:1rem;',
    'opacity:0;transform:translateY(10px);transition:opacity .6s ease .42s,transform .6s ease .42s}',
    '.ia-overlay.on .ia-comps{opacity:1;transform:none}',
    '.ia-comp{font-family:Tajawal,system-ui,sans-serif;font-size:.8rem;letter-spacing:.03em;',
    'color:rgba(233,223,204,.75);background:transparent;border:1px solid rgba(184,157,106,.4);',
    'border-radius:999px;padding:.42rem 1rem;cursor:pointer;transition:border-color .3s,color .3s,background .3s}',
    '.ia-comp:hover,.ia-comp:focus-visible{border-color:#d4af37;color:#f0e6d2;outline:none}',
    '.ia-comp[aria-pressed="true"]{color:#171208;background:linear-gradient(160deg,#e3c476,#c9a45c);',
    'border-color:#c9a45c;font-weight:700}',
    '.ia-actions{display:flex;gap:.7rem;justify-content:center;margin-top:1rem;',
    'opacity:0;transform:translateY(10px);transition:opacity .6s ease .58s,transform .6s ease .58s}',
    '.ia-overlay.on .ia-actions{opacity:1;transform:none}',
    '.ia-btn{position:relative;overflow:hidden;font-family:Tajawal,system-ui,sans-serif;font-size:.88rem;',
    'letter-spacing:.04em;color:#e9dfcc;background:transparent;border:1px solid rgba(184,157,106,.55);',
    'border-radius:2px;padding:.68rem 1.7rem;cursor:pointer;transition:border-color .3s,color .3s,transform .3s}',
    '.ia-btn:hover,.ia-btn:focus-visible{border-color:#d4af37;color:#f0e6d2;outline:none;transform:translateY(-1px)}',
    '.ia-btn.primary{color:#171208;background:linear-gradient(160deg,#e3c476,#c9a45c 55%,#a9823f);',
    'border-color:#c9a45c;font-weight:700}',
    '.ia-btn.primary::after{content:"";position:absolute;top:0;bottom:0;width:45%;left:-60%;',
    'background:linear-gradient(105deg,transparent,rgba(255,248,225,.55),transparent);',
    'transform:skewX(-18deg);transition:left .65s ease}',
    '.ia-btn.primary:hover::after{left:115%}',
    '@media (prefers-reduced-motion:reduce){',
    '.ia-overlay,.ia-img,.ia-frame::before,.ia-frame::after,.ia-cap,.ia-comps,.ia-actions,.ia-btn{transition:none!important}',
    '.ia-img,.ia-cap,.ia-comps,.ia-actions{transform:none}.ia-btn.primary::after{display:none}}'
  ].join('');
  document.head.appendChild(style);

  var COMPS = [
    { id: 'ilaayn', label: 'إلى أين؟' },
    { id: 'plate', label: 'اللوحة' },
    { id: 'verse', label: 'البيت الواحد' },
    { id: 'road', label: 'الطريق' }
  ];

  function showPreview(render, filename) {
    var current = 'ilaayn';
    var dataUrl = render(current);
    var ov = document.createElement('div');
    ov.className = 'ia-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'معاينة البطاقة');
    ov.innerHTML =
      '<div class="ia-stage"><div class="ia-frame">' +
      '<img class="ia-img" alt="بطاقة «إلى أين؟» الذهبية">' +
      '</div>' +
      '<div class="ia-comps" role="group" aria-label="اختر تكوين البطاقة">' +
      COMPS.map(function (c) {
        return '<button type="button" class="ia-comp" data-comp="' + c.id +
          '" aria-pressed="' + (c.id === current) + '">' + c.label + '</button>';
      }).join('') + '</div>' +
      '<p class="ia-cap">بطاقتك جاهزة، من الطريق إليك.</p>' +
      '<div class="ia-actions">' +
      '<button type="button" class="ia-btn primary" data-act="dl">نزّل البطاقة</button>' +
      '<button type="button" class="ia-btn" data-act="close">ارجع للقراءة</button>' +
      '</div></div>';
    var img = ov.querySelector('.ia-img');
    img.src = dataUrl;
    document.body.appendChild(ov);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { ov.classList.add('on'); });
    });
    var prevFocus = document.activeElement;
    ov.querySelector('[data-act="dl"]').focus();
    function close() {
      ov.classList.remove('on');
      setTimeout(function () { ov.remove(); }, 460);
      document.removeEventListener('keydown', onKey);
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { close(); return; }
      var chip = e.target.closest && e.target.closest('[data-comp]');
      if (chip && chip.getAttribute('data-comp') !== current) {
        current = chip.getAttribute('data-comp');
        ov.querySelectorAll('.ia-comp').forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-comp') === current ? 'true' : 'false');
        });
        dataUrl = render(current);
        img.classList.add('swap');
        setTimeout(function () { img.src = dataUrl; img.classList.remove('swap'); }, 180);
        return;
      }
      var act = e.target.getAttribute && e.target.getAttribute('data-act');
      if (act === 'close') close();
      if (act === 'dl') {
        var a = document.createElement('a');
        a.download = filename; a.href = dataUrl;
        document.body.appendChild(a); a.click(); a.remove();
      }
    });
  }

  window.IlaAynCard = function (lines, opts) {
    opts = opts || {};
    lines = (lines || []).map(function (l) { return String(l).trim(); }).filter(Boolean);
    if (!lines.length) return;
    var splitAt = (typeof opts.splitAt === 'number' && opts.splitAt > 0 && opts.splitAt < lines.length)
      ? opts.splitAt : lines.length;
    var W = 1080, H = 1350;
    var kicker = opts.title ? 'من «' + opts.title + '»' : 'ومضة من الطريق';

    function wrap(x, line, maxW) {
      if (x.measureText(line).width <= maxW) return [line];
      var words = line.split(/\s+/), out = [], cur = '';
      words.forEach(function (w) {
        var t = cur ? cur + ' ' + w : w;
        if (cur && x.measureText(t).width > maxW) { out.push(cur); cur = w; }
        else cur = t;
      });
      if (cur) out.push(cur);
      return out;
    }
    /* أسطر ملفوفة مع علم التكملة لكل سطر */
    function wrappedLines(x, maxW) {
      var out = [];
      lines.forEach(function (l, i) {
        wrap(x, l, maxW).forEach(function (w) { out.push({ text: w, cont: i >= splitAt }); });
      });
      return out;
    }
    function fitText(x, top, bottom, maxW, startSize, lhFactor) {
      var avail = bottom - top, size = startSize, wrapped = [];
      while (size >= 28) {
        x.font = '400 ' + size + 'px Amiri, serif';
        wrapped = wrappedLines(x, maxW);
        if (wrapped.length * size * lhFactor <= avail) break;
        size -= 4;
      }
      x.font = '400 ' + size + 'px Amiri, serif';
      return { wrapped: wrapped, size: size, lh: size * lhFactor, avail: avail };
    }
    function drawText(x, fit, top, align, tx) {
      var y = top + (fit.avail - (fit.wrapped.length - 1) * fit.lh) / 2 + fit.size * .35;
      x.textAlign = align;
      fit.wrapped.forEach(function (line) {
        x.fillStyle = line.cont ? CONT_COLOR : BASE_COLOR;
        x.fillText(line.text, tx, y);
        y += fit.lh;
      });
      return y;
    }
    function bg(x) {
      var g = x.createRadialGradient(W/2, 180, 60, W/2, 180, 900);
      g.addColorStop(0, '#241c12'); g.addColorStop(.55, '#14110e'); g.addColorStop(1, '#0b0908');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    /* معاملة خاصة لكل قصيدة: بؤرة اللوحة وشفافيتها وتظليلها وإزاحتها.
       «مولود في الطين»: اللوحة تنزل لتحت فقط، فالوجه يخرج من تحت
       عنوان «إلى أين؟» والكيكر يفضل مكانه. */
    var TREAT = {
      'مولود في الطين':          { fx: .50, fy: .20, alpha: .20, shade: .58, dy: 190 },
      'لا حياء لمن تنادي':        { fx: .50, fy: .26, alpha: .17, shade: .64, dy: 0 },
      'تلك قضية، ولسا العهد حي':  { fx: .30, fy: .44, alpha: .19, shade: .60, dy: 0 },
      'سجن العيون':               { fx: .42, fy: .32, alpha: .15, shade: .66, dy: 0 }
    };
    function plateLayer(x, plate) {
      if (plate) {
        var tr = TREAT[opts.title] || { fx: .5, fy: .35, alpha: .16, shade: .62, dy: 0 };
        var sc = Math.max(W / plate.width, H / plate.height) * 1.08;
        var pw = plate.width * sc, ph = plate.height * sc;
        x.save(); x.globalAlpha = tr.alpha;
        x.drawImage(plate, (W - pw) * tr.fx, (H - ph) * tr.fy + tr.dy, pw, ph);
        x.restore();
        if (tr.dy) { /* ذوبان حافة اللوحة العليا في الخلفية */
          var fade = x.createLinearGradient(0, 0, 0, tr.dy + 150);
          fade.addColorStop(0, 'rgba(11,9,8,.95)');
          fade.addColorStop(1, 'rgba(11,9,8,0)');
          x.fillStyle = fade; x.fillRect(0, 0, W, tr.dy + 150);
        }
        var shade = x.createRadialGradient(W/2, H/2, H * .16, W/2, H/2, H * .74);
        shade.addColorStop(0, 'rgba(11,9,8,' + tr.shade + ')');
        shade.addColorStop(1, 'rgba(11,9,8,.90)');
        x.fillStyle = shade; x.fillRect(0, 0, W, H);
      } else {
        x.save();
        x.font = '400 720px Amiri, serif'; x.textAlign = 'center';
        x.fillStyle = 'rgba(212,175,55,.04)';
        x.fillText('؟', W * .82, H * .78);
        x.restore();
      }
    }
    function frame(x) {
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
    }
    function calligraphy(x, img, cx, top, cw) {
      x.textAlign = 'center'; x.direction = 'rtl';
      if (img) {
        var ch = cw * img.height / img.width;
        x.save(); x.globalCompositeOperation = 'screen';
        x.drawImage(img, cx - cw / 2, top, cw, ch); x.restore();
        return top + ch;
      }
      x.fillStyle = '#c9a45c'; x.font = '700 54px Amiri, serif';
      x.fillText('إلى أين؟', cx, top + 70);
      return top + 90;
    }
    function divider(x, cx, ly, half) {
      x.strokeStyle = 'rgba(184,157,106,.45)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(cx - half, ly); x.lineTo(cx - 35, ly);
      x.moveTo(cx + 35, ly); x.lineTo(cx + half, ly); x.stroke();
      x.save(); x.translate(cx, ly); x.rotate(Math.PI/4);
      x.fillStyle = '#c9a45c'; x.fillRect(-7, -7, 14, 14); x.restore();
    }
    function kickerText(x, cx, y) {
      x.textAlign = 'center'; x.direction = 'rtl';
      x.fillStyle = 'rgba(201,164,92,.9)'; x.font = '400 34px Amiri, serif';
      x.fillText(kicker, cx, y);
    }
    function footer(x, logo) {
      if (logo) x.drawImage(logo, W/2 - 34, H - 252, 68, 68);
      x.textAlign = 'center'; x.direction = 'rtl';
      x.fillStyle = '#c9a45c'; x.font = '700 40px Amiri, serif';
      x.fillText('محمد السيد', W/2, H - 138);
      x.fillStyle = 'rgba(233,223,204,.55)'; x.font = '400 27px Cairo, sans-serif';
      x.direction = 'ltr';
      x.fillText('mo-elsayed32.github.io/Ela-ayn', W/2, H - 92);
      x.direction = 'rtl';
    }

    /* ── الكومبوزيشنات ── */
    function compIlaAyn(x, cal, logo, plate) { /* الأصلي كما هو */
      bg(x); plateLayer(x, plate); frame(x);
      calligraphy(x, cal, W/2, 96, 430);
      divider(x, W/2, 372, 210);
      kickerText(x, W/2, 428);
      drawText(x, fitText(x, 470, H - 300, W - 260, 64, 1.9), 470, 'center', W/2);
      footer(x, logo);
    }
    function compPlate(x, cal, logo, plate) { /* اللوحة أكبر في الأعلى والنص تحتها */
      bg(x);
      var bandH = lines.length > 4 ? 380 : 540;
      if (plate) {
        var tr = TREAT[opts.title] || { fx: .5, fy: .3 };
        x.save();
        x.beginPath(); x.rect(44, 44, W - 88, bandH); x.clip();
        var sc = Math.max((W - 88) / plate.width, bandH / plate.height) * 1.04;
        var pw = plate.width * sc, ph = plate.height * sc;
        x.drawImage(plate, 44 + (W - 88 - pw) * tr.fx, 44 + (bandH - ph) * Math.min(tr.fy, .3), pw, ph);
        var fade = x.createLinearGradient(0, 44 + bandH - 190, 0, 44 + bandH);
        fade.addColorStop(0, 'rgba(11,9,8,0)'); fade.addColorStop(1, 'rgba(11,9,8,.96)');
        x.fillStyle = fade; x.fillRect(44, 44, W - 88, bandH);
        x.restore();
      } else {
        x.save();
        x.font = '400 560px Amiri, serif'; x.textAlign = 'center';
        x.fillStyle = 'rgba(212,175,55,.07)';
        x.fillText('؟', W/2, 44 + bandH - 40);
        x.restore();
      }
      frame(x);
      var cy = calligraphy(x, cal, W/2, 44 + bandH + 6, lines.length > 4 ? 250 : 300);
      divider(x, W/2, cy + 26, 170);
      kickerText(x, W/2, cy + 78);
      var top = cy + 108;
      drawText(x, fitText(x, top, H - 290, W - 240, 58, 1.85), top, 'center', W/2);
      footer(x, logo);
    }
    function compVerse(x, cal, logo, plate) { /* بيت ضخم وفراغ كبير — احذف لتكتب */
      bg(x); plateLayer(x, plate);
      x.strokeStyle = 'rgba(184,157,106,.35)'; x.lineWidth = 1;
      x.strokeRect(58, 58, W - 116, H - 116);
      calligraphy(x, cal, W/2, 110, 250);
      kickerText(x, W/2, 300);
      drawText(x, fitText(x, 360, H - 330, W - 220, 92, 1.95), 360, 'center', W/2);
      footer(x, logo);
    }
    function compRoad(x, cal, logo, plate) { /* خط ذهبي عمودي والأبيات محطات على جنبه */
      bg(x); plateLayer(x, plate); frame(x);
      calligraphy(x, cal, W/2 - 60, 92, 360);
      kickerText(x, W/2 - 60, 338);
      var roadX = W - 150, top = 420, bottom = H - 300;
      var fit = fitText(x, top, bottom, W - 360, 56, 1.9);
      var firstY = top + (fit.avail - (fit.wrapped.length - 1) * fit.lh) / 2;
      x.strokeStyle = 'rgba(212,175,55,.5)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(roadX, firstY - 30);
      x.lineTo(roadX, firstY + (fit.wrapped.length - 1) * fit.lh + 30); x.stroke();
      var y = firstY + fit.size * .35;
      x.textAlign = 'right';
      fit.wrapped.forEach(function (line, i) {
        x.save(); x.translate(roadX, y - fit.size * .32); x.rotate(Math.PI/4);
        x.fillStyle = i === 0 ? '#d4af37' : 'rgba(201,164,92,.75)';
        var s = i === 0 ? 9 : 6; x.fillRect(-s/2, -s/2, s, s); x.restore();
        x.fillStyle = line.cont ? CONT_COLOR : BASE_COLOR;
        x.fillText(line.text, roadX - 44, y);
        y += fit.lh;
      });
      footer(x, logo);
    }
    var RENDER = { ilaayn: compIlaAyn, plate: compPlate, verse: compVerse, road: compRoad };

    var PLATES = { 'مولود في الطين': 'painting-teen.webp', 'لا حياء لمن تنادي': 'painting-lahyaa.webp',
      'تلك قضية، ولسا العهد حي': 'painting-qadiya.webp', 'سجن العيون': 'painting-sejn.webp' };
    var cal = new Image(), lgImg = new Image(), plateImg = new Image(), pending = 3;
    function ready() {
      if (--pending > 0) return;
      var go = function () {
        var calI = cal.naturalWidth ? cal : null;
        var lgI = lgImg.naturalWidth ? lgImg : null;
        var plI = plateImg.naturalWidth ? plateImg : null;
        showPreview(function (comp) {
          var c = document.createElement('canvas'); c.width = W; c.height = H;
          RENDER[comp](c.getContext('2d'), calI, lgI, plI);
          return c.toDataURL('image/png');
        }, opts.filename || 'ila-ayn-card.png');
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
    }
    cal.onload = cal.onerror = ready;
    lgImg.onload = lgImg.onerror = ready;
    plateImg.onload = plateImg.onerror = ready;
    cal.src = base + 'assets/hero-calligraphy.jpg';
    lgImg.src = base + 'assets/navbar-logo-dark.png';
    if (PLATES[opts.title]) plateImg.src = base + 'assets/' + PLATES[opts.title]; else ready();
  };
})();
