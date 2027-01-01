/* «إلى أين؟» — نظام بطاقات المشاركة.
   صورة الكارت بهويتها الأصلية: خط الهيرو، إطار مزدوج بزوايا ممتدة،
   كيكر تحت العنوان، توقيع ولوجو. معاينة متحركة قبل التنزيل.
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

    function draw(calligraphy, logo, plate) {
      var g = x.createRadialGradient(W/2, 180, 60, W/2, 180, 900);
      g.addColorStop(0, '#241c12'); g.addColorStop(.55, '#14110e'); g.addColorStop(1, '#0b0908');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      /* لمسة خلفية محسوبة: لوحة القصيدة بشفافية، أو «؟» همس للومضة */
      if (plate) {
        /* معاملة خاصة لكل قصيدة: بؤرة اللوحة وشفافيتها وتظليلها */
        var TREAT = {
          'مولود في الطين':          { fx: .50, fy: .20, alpha: .20, shade: .58 },
          'لا حياء لمن تنادي':        { fx: .50, fy: .26, alpha: .17, shade: .64 },
          'تلك قضية، ولسا العهد حي':  { fx: .30, fy: .44, alpha: .19, shade: .60 },
          'سجن العيون':               { fx: .42, fy: .32, alpha: .15, shade: .66 }
        };
        var tr = TREAT[opts.title] || { fx: .5, fy: .35, alpha: .16, shade: .62 };
        var sc = Math.max(W / plate.width, H / plate.height) * 1.08;
        var pw = plate.width * sc, ph = plate.height * sc;
        x.save(); x.globalAlpha = tr.alpha;
        x.drawImage(plate, (W - pw) * tr.fx, (H - ph) * tr.fy, pw, ph);
        x.restore();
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
      if (calligraphy) {
        var cw = 430, ch = cw * calligraphy.height / calligraphy.width;
        x.save(); x.globalCompositeOperation = 'screen';
        x.drawImage(calligraphy, (W - cw) / 2, 96, cw, ch); x.restore();
      } else {
        x.fillStyle = '#c9a45c'; x.font = '700 54px Amiri, serif';
        x.fillText('إلى أين؟', W/2, 190);
      }
      var ly = 372;
      x.strokeStyle = 'rgba(184,157,106,.45)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(330, ly); x.lineTo(505, ly);
      x.moveTo(575, ly); x.lineTo(750, ly); x.stroke();
      x.save(); x.translate(W/2, ly); x.rotate(Math.PI/4);
      x.fillStyle = '#c9a45c'; x.fillRect(-7, -7, 14, 14); x.restore();

      /* النص: حجم يتكيّف مع عدد الأسطر وطولها، ويلتف عند الحاجة */
      var top = 470, bottom = H - 300, avail = bottom - top;
      var size = 64, wrapped = [];
      while (size >= 30) {
        x.font = '400 ' + size + 'px Amiri, serif';
        wrapped = [];
        lines.forEach(function (l) { wrapped = wrapped.concat(wrap(x, l, W - 260)); });
        if (wrapped.length * size * 1.9 <= avail) break;
        size -= 4;
      }
      x.font = '400 ' + size + 'px Amiri, serif';
      var lh = size * 1.9;
      var y = top + (avail - (wrapped.length - 1) * lh) / 2 + size * .35;
      x.fillStyle = '#f0e6d2';
      wrapped.forEach(function (line) { x.fillText(line, W/2, y); y += lh; });

      x.fillStyle = 'rgba(201,164,92,.9)'; x.font = '400 34px Amiri, serif';
      x.fillText(opts.title ? 'من «' + opts.title + '»' : 'ومضة من الطريق', W/2, 428);
      if (logo) x.drawImage(logo, W/2 - 34, H - 252, 68, 68);
      x.fillStyle = '#c9a45c'; x.font = '700 40px Amiri, serif';
      x.fillText('محمد السيد', W/2, H - 138);
      x.fillStyle = 'rgba(233,223,204,.55)'; x.font = '400 27px Cairo, sans-serif';
      x.direction = 'ltr';
      x.fillText('mo-elsayed32.github.io/Ela-ayn', W/2, H - 92);
      showPreview(c.toDataURL('image/png'), opts.filename || 'ila-ayn-card.png');
    }

    var PLATES = { 'مولود في الطين': 'painting-teen.webp', 'لا حياء لمن تنادي': 'painting-lahyaa.webp',
      'تلك قضية، ولسا العهد حي': 'painting-qadiya.webp', 'سجن العيون': 'painting-sejn.webp' };
    var cal = new Image(), lgImg = new Image(), plateImg = new Image(), pending = 3;
    function ready() {
      if (--pending > 0) return;
      var go = function () { draw(cal.naturalWidth ? cal : null, lgImg.naturalWidth ? lgImg : null, plateImg.naturalWidth ? plateImg : null); };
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
