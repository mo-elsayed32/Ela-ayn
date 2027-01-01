/* «إلى أين؟» — نظام بطاقات المشاركة.
   كارت محرري داكن/ذهبي: خط الهيرو، إطار مزدوج بزخارف زوايا،
   ملمس ورقي خفيف، وعلامة «؟» همس في الخلفية. معاينة متحركة قبل التنزيل.
   الأنيميشن: دخول المعاينة، رسم الإطار، لمعة الزر — وكلها تسكن مع تقليل الحركة. */
(function () {
  'use strict';
  var base = document.currentScript && document.currentScript.src
    ? document.currentScript.src.replace(/card\.js(\?.*)?$/, '') : '';

  /* ── أنماط المعاينة ونظام الحركة ── */
  var style = document.createElement('style');
  style.textContent = [
    '.ia-overlay{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:1.2rem;',
    'background:rgba(8,6,5,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
    'opacity:0;transition:opacity .45s ease;font-family:Tajawal,system-ui,sans-serif}',
    '.ia-overlay.on{opacity:1}',
    '.ia-stage{position:relative;text-align:center;max-width:min(92vw,430px)}',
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
    '.ia-cap{margin:1.1rem 0 0;color:rgba(233,223,204,.72);font-family:Amiri,serif;font-size:1.02rem;',
    'opacity:0;transform:translateY(10px);transition:opacity .7s ease .45s,transform .7s ease .45s}',
    '.ia-overlay.on .ia-cap{opacity:1;transform:none}',
    '.ia-actions{display:flex;gap:.7rem;justify-content:center;margin-top:1rem;',
    'opacity:0;transform:translateY(10px);transition:opacity .7s ease .58s,transform .7s ease .58s}',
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
    '.ia-overlay,.ia-img,.ia-frame::before,.ia-frame::after,.ia-cap,.ia-actions,.ia-btn{transition:none!important}',
    '.ia-img,.ia-cap,.ia-actions{transform:none}.ia-btn.primary::after{display:none}}'
  ].join('');
  document.head.appendChild(style);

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

  function showPreview(dataUrl, filename) {
    var ov = document.createElement('div');
    ov.className = 'ia-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'معاينة البطاقة');
    ov.innerHTML =
      '<div class="ia-stage"><div class="ia-frame">' +
      '<img class="ia-img" alt="بطاقة «إلى أين؟» الذهبية">' +
      '</div><p class="ia-cap">بطاقتك جاهزة، من الطريق إليك.</p>' +
      '<div class="ia-actions">' +
      '<button type="button" class="ia-btn primary" data-act="dl">نزّل البطاقة</button>' +
      '<button type="button" class="ia-btn" data-act="close">ارجع للقراءة</button>' +
      '</div></div>';
    ov.querySelector('.ia-img').src = dataUrl;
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
      if (e.target === ov) close();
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
    var W = 1080, H = 1350;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');

    function grain() {
      var seed = 987654321;
      function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
      for (var i = 0; i < 5200; i++) {
        x.fillStyle = rnd() > .5 ? 'rgba(240,230,210,.028)' : 'rgba(0,0,0,.05)';
        x.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
      }
    }
    function diamond(cx, cy, r, fill) {
      x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4);
      x.fillStyle = fill; x.fillRect(-r, -r, r * 2, r * 2); x.restore();
    }
    function draw(calligraphy, logo) {
      /* الخلفية: داكن دافئ بتوهج علوي وملمس ورقي */
      var g = x.createRadialGradient(W / 2, 150, 40, W / 2, 150, 980);
      g.addColorStop(0, '#2a2013'); g.addColorStop(.45, '#171310'); g.addColorStop(1, '#0a0807');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      var vg = x.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .78);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
      grain();
      /* علامة الاستفهام همسًا في الخلفية */
      x.save();
      x.font = '400 760px Amiri, serif'; x.textAlign = 'center';
      x.fillStyle = 'rgba(212,175,55,.045)';
      x.fillText('؟', W * .78, H * .72);
      x.restore();

      /* الإطار المزدوج بزخارف الزوايا */
      x.strokeStyle = 'rgba(201,164,92,.62)'; x.lineWidth = 2;
      x.strokeRect(46, 46, W - 92, H - 92);
      x.strokeStyle = 'rgba(201,164,92,.24)'; x.lineWidth = 1;
      x.strokeRect(62, 62, W - 124, H - 124);
      [[46, 46, 1, 1], [W - 46, 46, -1, 1], [46, H - 46, 1, -1], [W - 46, H - 46, -1, -1]]
        .forEach(function (k) {
          x.strokeStyle = 'rgba(227,196,118,.95)'; x.lineWidth = 3.5;
          x.beginPath();
          x.moveTo(k[0] + 72 * k[2], k[1]); x.lineTo(k[0], k[1]); x.lineTo(k[0], k[1] + 72 * k[3]);
          x.stroke();
          diamond(k[0] + 96 * k[2], k[1], 5, 'rgba(227,196,118,.9)');
          diamond(k[0], k[1] + 96 * k[3], 5, 'rgba(227,196,118,.9)');
        });

      x.textAlign = 'center'; x.direction = 'rtl';
      /* خط الهيرو بتوهج ذهبي خفيف */
      if (calligraphy) {
        var cw = 400, ch = cw * calligraphy.height / calligraphy.width;
        x.save();
        x.shadowColor = 'rgba(212,175,55,.45)'; x.shadowBlur = 34;
        x.globalCompositeOperation = 'screen';
        x.drawImage(calligraphy, (W - cw) / 2, 92, cw, ch);
        x.restore();
      } else {
        x.fillStyle = '#c9a45c'; x.font = '700 56px Amiri, serif';
        x.fillText('إلى أين؟', W / 2, 196);
      }

      /* كيكر وفاصل مزخرف */
      var kicker = opts.title ? 'من «' + opts.title + '»' : 'ومضة من الطريق';
      x.fillStyle = 'rgba(227,196,118,.92)';
      x.font = '400 33px Amiri, serif';
      x.fillText(kicker, W / 2, 356);
      var ly = 392;
      var lg = x.createLinearGradient(250, 0, W - 250, 0);
      lg.addColorStop(0, 'rgba(201,164,92,0)');
      lg.addColorStop(.5, 'rgba(201,164,92,.75)');
      lg.addColorStop(1, 'rgba(201,164,92,0)');
      x.strokeStyle = lg; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(250, ly); x.lineTo(W / 2 - 26, ly);
      x.moveTo(W / 2 + 26, ly); x.lineTo(W - 250, ly); x.stroke();
      diamond(W / 2, ly, 8, '#d4af37');
      diamond(W / 2 - 44, ly, 4, 'rgba(212,175,55,.65)');
      diamond(W / 2 + 44, ly, 4, 'rgba(212,175,55,.65)');

      /* النص: حجم يتكيّف، ومسافة أسطر مريحة للعين العربية */
      var top = 452, bottom = H - 316, avail = bottom - top;
      var size = lines.length <= 2 ? 72 : 64, wrapped = [];
      while (size >= 30) {
        x.font = '400 ' + size + 'px Amiri, serif';
        wrapped = [];
        lines.forEach(function (l) { wrapped = wrapped.concat(wrap(x, l, W - 300)); });
        if (wrapped.length * size * 2.02 <= avail) break;
        size -= 4;
      }
      x.font = '400 ' + size + 'px Amiri, serif';
      var lh = size * 2.02;
      var y = top + (avail - (wrapped.length - 1) * lh) / 2 + size * .34;
      x.save();
      x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = 18; x.shadowOffsetY = 3;
      wrapped.forEach(function (line, i) {
        x.fillStyle = i === 0 && wrapped.length > 1 ? '#f5ecd8' : '#eee2cb';
        x.fillText(line, W / 2, y); y += lh;
      });
      x.restore();

      /* التوقيع */
      var fy = H - 268;
      x.strokeStyle = lg; x.lineWidth = 1;
      x.beginPath(); x.moveTo(360, fy); x.lineTo(W - 360, fy); x.stroke();
      diamond(W / 2, fy, 5, 'rgba(212,175,55,.8)');
      if (logo) x.drawImage(logo, W / 2 - 31, fy + 26, 62, 62);
      x.fillStyle = '#e3c476'; x.font = '700 42px Amiri, serif';
      x.fillText('محمد السيد', W / 2, fy + 146);
      x.fillStyle = 'rgba(233,223,204,.5)';
      x.font = '400 25px Tajawal, Cairo, sans-serif'; x.direction = 'ltr';
      x.fillText('mo-elsayed32.github.io/Ela-ayn', W / 2, fy + 192);

      showPreview(c.toDataURL('image/png'), opts.filename || 'ila-ayn-card.png');
    }

    var cal = new Image(), lgImg = new Image(), pending = 2;
    function ready() {
      if (--pending > 0) return;
      var go = function () { draw(cal.naturalWidth ? cal : null, lgImg.naturalWidth ? lgImg : null); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
    }
    cal.onload = cal.onerror = ready;
    lgImg.onload = lgImg.onerror = ready;
    cal.src = base + 'assets/hero-calligraphy.jpg';
    lgImg.src = base + 'assets/navbar-logo-dark.png';
  };
})();
