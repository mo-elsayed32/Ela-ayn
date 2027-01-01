/* «إلى أين؟» — نظام بطاقات المشاركة.
   كومبوزيشنات: «إلى أين؟» الأصلي، «المحطة» لوحة كاملة، «الظرف» رسالة
   مختومة، «الهمس» فراغ وعلامة، «المخطوطة» هوامش ومسطرة، «البيت الواحد».
   معاينة بمصغّرات ومقاسات (بوست/ستوري/مربع) ومشاركة ونسخ وتنزيل،
   والحركة تسكن مع تقليل الحركة. التكملة بلون سكّري مكسور للأبيض.
   «البيت الواحد» لبيت واحد حرفيًا أو ومضة صغيرة فقط. */
(function () {
  'use strict';
  var base = document.currentScript && document.currentScript.src
    ? document.currentScript.src.replace(/card\.js(\?.*)?$/, '') : '';
  var CONT_COLOR = '#f8ecd7';
  var BASE_COLOR = '#e6d9bd';
  var COMPS = [
    { id: 'ilaayn', label: 'إلى أين؟' },
    { id: 'station', label: 'المحطة' },
    { id: 'envelope', label: 'الظرف' },
    { id: 'whisper', label: 'الهمس' },
    { id: 'manuscript', label: 'المخطوطة' },
    { id: 'verse', label: 'البيت الواحد' }
  ];
  var SIZES = [
    { id: 'post', label: 'بوست', h: 1350 },
    { id: 'story', label: 'ستوري', h: 1920 },
    { id: 'square', label: 'مربع', h: 1080 }
  ];

  var style = document.createElement('style');
  style.textContent = [
    '.ia-overlay{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:1rem .8rem;',
    'background:rgba(8,6,5,.86);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
    'opacity:0;transition:opacity .45s ease;font-family:Tajawal,system-ui,sans-serif;overflow-y:auto}',
    '.ia-overlay.on{opacity:1}',
    '.ia-stage{position:relative;text-align:center;width:min(94vw,440px);margin:auto}',
    '.ia-frame{position:relative;padding:10px;width:fit-content;margin:0 auto}',
    '.ia-frame::before,.ia-frame::after{content:"";position:absolute;inset:0;pointer-events:none;',
    'border:1px solid rgba(212,175,55,.55);transform:scale(.96);opacity:0;',
    'transition:transform .9s cubic-bezier(.19,1,.22,1) .15s,opacity .9s ease .15s}',
    '.ia-frame::after{inset:5px;border-color:rgba(212,175,55,.25);transition-delay:.3s}',
    '.ia-overlay.on .ia-frame::before,.ia-overlay.on .ia-frame::after{transform:scale(1);opacity:1}',
    '.ia-img{display:block;width:auto;max-width:min(88vw,400px);max-height:56vh;height:auto;margin:0 auto;',
    'box-shadow:0 34px 90px rgba(0,0,0,.75),0 0 0 1px rgba(212,175,55,.18);touch-action:pan-y;',
    'opacity:0;transform:translateY(26px) scale(.965) rotate(-.6deg);',
    'transition:opacity .8s ease,transform .95s cubic-bezier(.19,1,.22,1)}',
    '.ia-overlay.on .ia-img{opacity:1;transform:none}',
    '.ia-overlay.on .ia-img.swap-l{opacity:0;transform:translateX(-22px) scale(.985);transition:opacity .2s ease,transform .2s ease}',
    '.ia-overlay.on .ia-img.swap-r{opacity:0;transform:translateX(22px) scale(.985);transition:opacity .2s ease,transform .2s ease}',
    '.ia-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:40px;height:40px;',
    'border-radius:50%;border:1px solid rgba(184,157,106,.5);background:rgba(14,11,8,.72);color:#e9dfcc;',
    'font-size:1.15rem;line-height:1;cursor:pointer;transition:border-color .3s,color .3s}',
    '.ia-nav:hover,.ia-nav:focus-visible{border-color:#d4af37;color:#f0e6d2;outline:none}',
    '.ia-nav.prev{inset-inline-start:-6px}.ia-nav.next{inset-inline-end:-6px}',
    /* الكلمة تحت الكارت: شفافية أخيرة ثابتة .78 من أول ظهورها — لا دروب */
    '.ia-cap{margin:.75rem 0 0;color:#f0e6d2;font-family:Amiri,serif;font-size:1rem;min-height:1.5em;',
    'opacity:0;transform:translateY(10px);transition:opacity .6s ease .45s,transform .6s ease .45s}',
    '.ia-overlay.on .ia-cap{opacity:.78;transform:none}',
    '.ia-cap b{color:#d4af37;font-weight:700}',
    '.ia-thumbs{display:flex;gap:.55rem;justify-content:flex-start;overflow-x:auto;padding:.9rem .2rem .3rem;',
    'scroll-snap-type:x mandatory;scrollbar-width:none}',
    '.ia-thumbs::-webkit-scrollbar{display:none}',
    '.ia-thumb{flex:0 0 auto;scroll-snap-align:center;background:none;border:none;padding:0;cursor:pointer;',
    'font-family:Tajawal,system-ui,sans-serif;color:rgba(233,223,204,.7);font-size:.72rem;text-align:center}',
    '.ia-thumb img{display:block;width:58px;height:73px;object-fit:cover;margin:0 auto .3rem;',
    'border:1px solid rgba(184,157,106,.35);transition:border-color .3s,transform .3s,box-shadow .3s}',
    '.ia-thumb:hover img,.ia-thumb:focus-visible img{border-color:#d4af37;transform:translateY(-2px)}',
    '.ia-thumb:focus-visible{outline:none}',
    '.ia-thumb[aria-pressed="true"]{color:#f0e6d2}',
    '.ia-thumb[aria-pressed="true"] img{border-color:#d4af37;box-shadow:0 0 0 1px #d4af37,0 8px 22px rgba(0,0,0,.55)}',
    '.ia-sizes{display:inline-flex;gap:0;margin-top:.8rem;border:1px solid rgba(184,157,106,.45);border-radius:999px;',
    'overflow:hidden}',
    '.ia-size{font-family:Tajawal,system-ui,sans-serif;font-size:.8rem;color:rgba(233,223,204,.75);',
    'background:transparent;border:none;padding:.45rem 1.05rem;cursor:pointer;transition:background .3s,color .3s}',
    '.ia-size:hover,.ia-size:focus-visible{color:#f0e6d2;outline:none}',
    '.ia-size[aria-pressed="true"]{color:#171208;background:linear-gradient(160deg,#e3c476,#c9a45c);font-weight:700}',
    '.ia-actions{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin-top:1rem}',
    '.ia-btn{position:relative;overflow:hidden;font-family:Tajawal,system-ui,sans-serif;font-size:.88rem;',
    'letter-spacing:.03em;color:#e9dfcc;background:transparent;border:1px solid rgba(184,157,106,.55);',
    'border-radius:2px;padding:.68rem 1.35rem;cursor:pointer;transition:border-color .3s,color .3s,transform .3s}',
    '.ia-btn:hover,.ia-btn:focus-visible{border-color:#d4af37;color:#f0e6d2;outline:none;transform:translateY(-1px)}',
    '.ia-btn.primary{color:#171208;background:linear-gradient(160deg,#e3c476,#c9a45c 55%,#a9823f);',
    'border-color:#c9a45c;font-weight:700;padding-inline:1.8rem}',
    '.ia-btn.primary::after{content:"";position:absolute;top:0;bottom:0;width:45%;left:-60%;',
    'background:linear-gradient(105deg,transparent,rgba(255,248,225,.55),transparent);',
    'transform:skewX(-18deg);transition:left .65s ease}',
    '.ia-btn.primary:hover::after{left:115%}',
    '.ia-btn.done{border-color:#d4af37;color:#d4af37}',
    '.ia-close{position:absolute;top:-.4rem;inset-inline-end:0;width:38px;height:38px;border-radius:50%;',
    'border:1px solid rgba(184,157,106,.5);background:rgba(14,11,8,.72);color:#e9dfcc;font-size:1rem;cursor:pointer}',
    '.ia-close:hover,.ia-close:focus-visible{border-color:#d4af37;outline:none}',
    '@media (prefers-reduced-motion:reduce){',
    '.ia-overlay,.ia-img,.ia-frame::before,.ia-frame::after,.ia-cap,.ia-thumbs,.ia-sizes,.ia-actions,.ia-btn,.ia-thumb img{transition:none!important}',
    '.ia-img,.ia-cap,.ia-thumbs,.ia-sizes,.ia-actions{transform:none}.ia-btn.primary::after{display:none}}'
  ].join('');
  document.head.appendChild(style);

  function prefs() {
    try { return JSON.parse(localStorage.getItem('ia-card-prefs') || '{}'); } catch (e) { return {}; }
  }
  function savePrefs(p) {
    try { localStorage.setItem('ia-card-prefs', JSON.stringify(p)); } catch (e) {}
  }

  /* render(compId, sizeId) -> canvas ; thumb(compId) -> dataURL صغيرة */
  function showPreview(render, thumb, filenameBase, comps) {
    comps = comps && comps.length ? comps : COMPS;
    var saved = prefs();
    /* لو آخر اختيار كان «البيت الواحد» والنص أطول من حدّه، نرجع للأصلي
       في هذه المعاينة فقط، ونحتفظ بالتفضيل لما ييجي بيت/ومضة صغيرة. */
    var forcedFallback = saved.comp === 'verse' &&
      !comps.some(function (c) { return c.id === 'verse'; });
    var current = comps.some(function (c) { return c.id === saved.comp; }) ? saved.comp : 'ilaayn';
    var size = SIZES.some(function (s) { return s.id === saved.size; }) ? saved.size : 'post';
    var cache = {};
    function dataUrl() {
      var key = current + ':' + size;
      if (!cache[key]) cache[key] = render(current, size).toDataURL('image/png');
      return cache[key];
    }
    function compLabel() { return comps.filter(function (c) { return c.id === current; })[0].label; }
    function sizeObj() { return SIZES.filter(function (s) { return s.id === size; })[0]; }

    var ov = document.createElement('div');
    ov.className = 'ia-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'معاينة البطاقة');
    ov.innerHTML =
      '<div class="ia-stage">' +
      '<button type="button" class="ia-close" data-act="close" aria-label="إغلاق">✕</button>' +
      '<div class="ia-frame">' +
      '<button type="button" class="ia-nav prev" data-nav="-1" aria-label="التكوين السابق">›</button>' +
      '<img class="ia-img" alt="بطاقة «إلى أين؟» الذهبية" draggable="false">' +
      '<button type="button" class="ia-nav next" data-nav="1" aria-label="التكوين التالي">‹</button>' +
      '</div>' +
      '<p class="ia-cap" aria-live="polite"></p>' +
      '<div class="ia-thumbs" role="group" aria-label="اختر تكوين البطاقة">' +
      comps.map(function (c) {
        return '<button type="button" class="ia-thumb" data-comp="' + c.id +
          '" aria-pressed="' + (c.id === current) + '"><img alt="" src="' + thumb(c.id) + '">' +
          c.label + '</button>';
      }).join('') + '</div>' +
      '<div class="ia-sizes" role="group" aria-label="اختر مقاس البطاقة">' +
      SIZES.map(function (s) {
        return '<button type="button" class="ia-size" data-size="' + s.id +
          '" aria-pressed="' + (s.id === size) + '">' + s.label + '</button>';
      }).join('') + '</div>' +
      '<div class="ia-actions">' +
      '<button type="button" class="ia-btn primary" data-act="dl">نزّل البطاقة</button>' +
      '<button type="button" class="ia-btn" data-act="share">شارك</button>' +
      '<button type="button" class="ia-btn" data-act="copy">انسخ الصورة</button>' +
      '<button type="button" class="ia-btn" data-act="close">ارجع للقراءة</button>' +
      '</div></div>';
    var img = ov.querySelector('.ia-img');
    var cap = ov.querySelector('.ia-cap');
    img.src = dataUrl();
    function setCap(msg) {
      cap.innerHTML = msg || ('تكوين <b>«' + compLabel() + '»</b> · ' +
        sizeObj().label + ' 1080×' + sizeObj().h);
    }
    setCap();
    document.body.appendChild(ov);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { ov.classList.add('on'); });
    });
    var prevFocus = document.activeElement;
    ov.querySelector('[data-act="dl"]').focus();

    function close() {
      ov.classList.remove('on');
      setTimeout(function () { ov.remove(); }, 460);
      document.removeEventListener('keydown', onKey, true);
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    }
    function swap(dir) {
      img.classList.add(dir < 0 ? 'swap-r' : 'swap-l');
      setTimeout(function () {
        img.src = dataUrl();
        img.classList.remove('swap-l', 'swap-r');
      }, 200);
      setCap();
      savePrefs({ comp: forcedFallback ? saved.comp : current, size: size });
    }
    function setComp(id) {
      if (id === current || !comps.some(function (c) { return c.id === id; })) return;
      forcedFallback = false;
      var from = comps.findIndex(function (c) { return c.id === current; });
      var to = comps.findIndex(function (c) { return c.id === id; });
      current = id;
      ov.querySelectorAll('.ia-thumb').forEach(function (b) {
        var on = b.getAttribute('data-comp') === current;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      });
      swap(to > from ? 1 : -1);
    }
    function step(d) {
      var i = comps.findIndex(function (c) { return c.id === current; });
      setComp(comps[(i + d + comps.length) % comps.length].id);
    }
    function feedback(btn, text) {
      var old = btn.textContent;
      btn.textContent = text; btn.classList.add('done');
      setTimeout(function () { btn.textContent = old; btn.classList.remove('done'); }, 2200);
    }
    function fileName() { return filenameBase + '-' + current + '-' + size + '.png'; }
    function blob(cb) { render(current, size).toBlob(cb, 'image/png'); }

    function onKey(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
      if (e.key === 'Tab') {
        var f = ov.querySelectorAll('button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey, true);

    var touchX = null;
    img.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX; touchX = null;
      if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
    }, { passive: true });

    ov.addEventListener('click', function (e) {
      if (e.target === ov) { close(); return; }
      var nav = e.target.closest && e.target.closest('[data-nav]');
      if (nav) { step(parseInt(nav.getAttribute('data-nav'), 10)); return; }
      var th = e.target.closest && e.target.closest('[data-comp]');
      if (th) { setComp(th.getAttribute('data-comp')); return; }
      var sz = e.target.closest && e.target.closest('[data-size]');
      if (sz && sz.getAttribute('data-size') !== size) {
        size = sz.getAttribute('data-size');
        ov.querySelectorAll('.ia-size').forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-size') === size ? 'true' : 'false');
        });
        swap(1);
        return;
      }
      var btn = e.target.closest && e.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      if (act === 'close') close();
      if (act === 'dl') {
        var a = document.createElement('a');
        a.download = fileName(); a.href = dataUrl();
        document.body.appendChild(a); a.click(); a.remove();
        feedback(btn, 'تم التنزيل ✓');
        setCap('نزلت بطاقة <b>«' + compLabel() + '»</b>، من الطريق إليك.');
      }
      if (act === 'share') {
        blob(function (b) {
          var f = new File([b], fileName(), { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [f] })) {
            navigator.share({ files: [f], title: 'إلى أين؟' }).catch(function () {});
          } else if (navigator.share) {
            navigator.share({ title: 'إلى أين؟', url: location.href }).catch(function () {});
          } else {
            setCap('المشاركة مش متاحة هنا، نزّل البطاقة وشاركها من جهازك.');
          }
        });
      }
      if (act === 'copy') {
        if (navigator.clipboard && window.ClipboardItem) {
          blob(function (b) {
            navigator.clipboard.write([new ClipboardItem({ 'image/png': b })])
              .then(function () { feedback(btn, 'اتنسخت ✓'); })
              .catch(function () { setCap('النسخ اترفض، جرّب التنزيل.'); });
          });
        } else setCap('نسخ الصورة مش متاح في المتصفح ده، جرّب التنزيل.');
      }
    });
  }

  window.IlaAynCard = function (lines, opts) {
    opts = opts || {};
    lines = (lines || []).map(function (l) { return String(l).trim(); }).filter(Boolean);
    if (!lines.length) return;
    var splitAt = (typeof opts.splitAt === 'number' && opts.splitAt > 0 && opts.splitAt < lines.length)
      ? opts.splitAt : lines.length;
    /* «البيت الواحد» حرفيًا: بيت واحد من قصيدة (verseCount من موضع
       الاختيار؛ بيت الاكتشاف شطران)، أو ومضة صغيرة: حتى ٤ أسطر
       و١٢٠ حرفًا و٢٠ كلمة — وده يشمل أغلب الومضات، ويستبعد الطويلة
       والموسّعة بتكملتها. غير كده التكوين يختفي من المعاينة أصلًا. */
    function verseCompAllowed() {
      if (typeof opts.verseCount === 'number') return opts.verseCount === 1;
      if (opts.title) return lines.length <= 2;
      var text = lines.join(' ');
      return lines.length <= 4 && text.length <= 120 &&
        text.split(/\s+/).filter(Boolean).length <= 20;
    }
    function availableComps() {
      return verseCompAllowed() ? COMPS
        : COMPS.filter(function (c) { return c.id !== 'verse'; });
    }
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
    function drawText(x, fit, top, align, tx, baseColor) {
      var y = top + (fit.avail - (fit.wrapped.length - 1) * fit.lh) / 2 + fit.size * .35;
      x.textAlign = align; x.direction = 'rtl';
      fit.wrapped.forEach(function (line) {
        x.fillStyle = line.cont ? CONT_COLOR : (baseColor || BASE_COLOR);
        x.fillText(line.text, tx, y);
        y += fit.lh;
      });
      return y;
    }
    function bg(x) {
      var g = x.createRadialGradient(W/2, 180, 60, W/2, 180, 1100);
      g.addColorStop(0, '#241c12'); g.addColorStop(.55, '#14110e'); g.addColorStop(1, '#0b0908');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    var TREAT = {
      'مولود في الطين':          { fx: .50, fy: .20, alpha: .20, shade: .58, dy: 190 },
      'لا حياء لمن تنادي':        { fx: .50, fy: .26, alpha: .17, shade: .64, dy: 0 },
      'تلك قضية، ولسا العهد حي':  { fx: .30, fy: .44, alpha: .19, shade: .60, dy: 0 },
      'سجن العيون':               { fx: .42, fy: .32, alpha: .15, shade: .66, dy: 0 }
    };
    function treat() { return TREAT[opts.title] || { fx: .5, fy: .35, alpha: .16, shade: .62, dy: 0 }; }
    function cover(x, plate, alpha, dy) {
      var tr = treat();
      var sc = Math.max(W / plate.width, H / plate.height) * 1.08;
      var pw = plate.width * sc, ph = plate.height * sc;
      x.save(); x.globalAlpha = alpha;
      x.drawImage(plate, (W - pw) * tr.fx, (H - ph) * tr.fy + (dy || 0), pw, ph);
      x.restore();
    }
    function plateLayer(x, plate) {
      if (plate) {
        var tr = treat();
        cover(x, plate, tr.alpha, tr.dy);
        if (tr.dy) {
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
      diamond(x, cx, ly, 7, '#c9a45c');
    }
    function diamond(x, cx, cy, s, color) {
      x.save(); x.translate(cx, cy); x.rotate(Math.PI/4);
      x.fillStyle = color; x.fillRect(-s, -s, s * 2, s * 2); x.restore();
    }
    function kickerText(x, cx, y, align) {
      x.textAlign = align || 'center'; x.direction = 'rtl';
      x.fillStyle = 'rgba(201,164,92,.92)'; x.font = '400 34px Amiri, serif';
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
    function footerLine(x) { /* سطر واحد هادئ أسفل الكارت */
      x.textAlign = 'center'; x.direction = 'rtl';
      x.fillStyle = 'rgba(201,164,92,.95)'; x.font = '700 36px Amiri, serif';
      x.fillText('محمد السيد', W/2, H - 96);
      x.fillStyle = 'rgba(233,223,204,.5)'; x.font = '400 25px Cairo, sans-serif';
      x.direction = 'ltr';
      x.fillText('mo-elsayed32.github.io/Ela-ayn', W/2, H - 56);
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
    function compStation(x, cal, logo, plate) { /* المحطة: اللوحة هي المسرح كله */
      bg(x);
      if (plate) cover(x, plate, .92, 0);
      else {
        x.save(); x.font = '400 760px Amiri, serif'; x.textAlign = 'center';
        x.fillStyle = 'rgba(212,175,55,.08)'; x.fillText('؟', W/2, H * .52); x.restore();
      }
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(8,6,5,.62)');
      g.addColorStop(.34, 'rgba(8,6,5,.08)');
      g.addColorStop(.58, 'rgba(8,6,5,.55)');
      g.addColorStop(1, 'rgba(8,6,5,.94)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      var cy = calligraphy(x, cal, W/2, 64, 300);
      kickerText(x, W/2, cy + 44);
      var top = Math.max(H * .46, cy + 120);
      drawText(x, fitText(x, top, H - 210, W - 220, 66, 1.9), top, 'center', W/2, '#f3ead6');
      footerLine(x);
    }
    function compEnvelope(x, cal, logo, plate) { /* الظرف: البيت هو بطل المشهد، والظرف إطار يتراجع */
      bg(x);
      /* اللوحة همس بعيد جدًا حتى لا تنافس النص */
      if (plate) { cover(x, plate, .07, 0);
        x.fillStyle = 'rgba(11,9,8,.72)'; x.fillRect(0, 0, W, H); }
      var px = 72, py = 72, pw = W - 144, ph = H - 144;
      var pg = x.createLinearGradient(px, py, px, py + ph);
      pg.addColorStop(0, '#191309'); pg.addColorStop(1, '#100c07');
      x.fillStyle = pg; x.fillRect(px, py, pw, ph);
      x.strokeStyle = 'rgba(184,157,106,.38)'; x.lineWidth = 1.5;
      x.strokeRect(px, py, pw, ph);
      /* طيّة علوية ضحلة فقط — لا خطوط تعبر منطقة النص */
      var flapY = py + Math.min(190, ph * .15);
      x.strokeStyle = 'rgba(184,157,106,.16)'; x.lineWidth = 1.25;
      x.beginPath();
      x.moveTo(px, py); x.lineTo(W/2, flapY); x.lineTo(px + pw, py);
      x.stroke();
      /* ختم صغير متراجع في الركن، لا في قلب المشهد */
      var sealX = px + 86, sealY = py + 86;
      var sg = x.createRadialGradient(sealX - 8, sealY - 10, 5, sealX, sealY, 40);
      sg.addColorStop(0, 'rgba(236,210,138,.85)'); sg.addColorStop(.65, 'rgba(201,164,92,.8)'); sg.addColorStop(1, 'rgba(138,106,51,.8)');
      x.fillStyle = sg;
      x.beginPath(); x.arc(sealX, sealY, 38, 0, Math.PI * 2); x.fill();
      x.strokeStyle = 'rgba(23,18,8,.4)'; x.lineWidth = 1.5;
      x.beginPath(); x.arc(sealX, sealY, 30, 0, Math.PI * 2); x.stroke();
      x.fillStyle = 'rgba(36,26,12,.9)'; x.font = '700 38px Amiri, serif';
      x.textAlign = 'center'; x.direction = 'rtl';
      x.fillText('؟', sealX, sealY + 14);
      /* ترويسة صغيرة هادئة أعلى اليمين */
      var cy = calligraphy(x, cal, px + pw - 170, py + 44, 190);
      x.textAlign = 'right'; x.direction = 'rtl';
      x.fillStyle = 'rgba(201,164,92,.62)'; x.font = '400 28px Amiri, serif';
      x.fillText(kicker, px + pw - 76, cy + 34);
      /* مسرح النص: بقعة ضوء دافئة ولوح داخلي أفتح يفصله عن كل ما حوله */
      var top = Math.max(flapY + 56, H * .24), bottom = H - 250;
      var spot = x.createRadialGradient(W/2, (top + bottom) / 2, 60, W/2, (top + bottom) / 2, pw * .72);
      spot.addColorStop(0, 'rgba(240,214,150,.14)');
      spot.addColorStop(.62, 'rgba(240,214,150,.05)');
      spot.addColorStop(1, 'rgba(240,214,150,0)');
      x.fillStyle = spot; x.fillRect(px + 36, top - 70, pw - 72, bottom - top + 140);
      x.strokeStyle = 'rgba(212,175,55,.28)'; x.lineWidth = 1;
      x.strokeRect(px + 44, top - 58, pw - 88, bottom - top + 116);
      diamond(x, W/2, top - 58, 6, 'rgba(212,175,55,.75)');
      diamond(x, W/2, bottom + 58, 6, 'rgba(212,175,55,.75)');
      /* النص أكبر وأفتح وبظل خفيف — هو البطل */
      x.save();
      x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = 18; x.shadowOffsetY = 3;
      drawText(x, fitText(x, top, bottom, pw - 170, 88, 1.88), top, 'center', W/2, '#f7efdb');
      x.restore();
      /* توقيع ورابط صغيران متراجعان في الأسفل */
      x.textAlign = 'right'; x.direction = 'rtl';
      x.fillStyle = 'rgba(201,164,92,.78)'; x.font = '700 34px Amiri, serif';
      x.fillText('محمد السيد', px + pw - 76, H - 132);
      x.textAlign = 'left'; x.direction = 'ltr';
      x.fillStyle = 'rgba(233,223,204,.38)'; x.font = '400 23px Cairo, sans-serif';
      x.fillText('mo-elsayed32.github.io/Ela-ayn', px + 76, H - 132);
      x.direction = 'rtl';
    }
    function compWhisper(x, cal, logo, plate) { /* الهمس: فراغ، خط، علامة مقصوصة */
      bg(x);
      x.save();
      x.font = '400 980px Amiri, serif'; x.textAlign = 'center';
      x.fillStyle = 'rgba(212,175,55,.055)';
      x.fillText('؟', W + 60, H * .72);
      x.restore();
      var lineX = W - 128;
      x.strokeStyle = 'rgba(212,175,55,.55)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(lineX, 190); x.lineTo(lineX, H - 210); x.stroke();
      diamond(x, lineX, 190, 7, '#d4af37');
      calligraphy(x, cal, 235, 96, 250);
      kickerText(x, lineX - 52, 252, 'right');
      var top = Math.max(330, H * .26);
      drawText(x, fitText(x, top, H - 320, W - 360, 72, 1.95), top, 'right', lineX - 52);
      x.textAlign = 'left'; x.direction = 'rtl';
      x.fillStyle = '#c9a45c'; x.font = '700 38px Amiri, serif';
      x.fillText('محمد السيد', 110, H - 140);
      x.direction = 'ltr';
      x.fillStyle = 'rgba(233,223,204,.5)'; x.font = '400 25px Cairo, sans-serif';
      x.fillText('mo-elsayed32.github.io/Ela-ayn', 110, H - 98);
      x.direction = 'rtl';
    }
    function compManuscript(x, cal, logo, plate) { /* المخطوطة: هوامش ومسطرة خافتة */
      bg(x);
      if (plate) { cover(x, plate, .09, 0);
        x.fillStyle = 'rgba(11,9,8,.55)'; x.fillRect(0, 0, W, H); }
      frame(x);
      x.strokeStyle = 'rgba(184,157,106,.28)'; x.lineWidth = 1;
      [150, W - 150].forEach(function (mx) {
        x.beginPath(); x.moveTo(mx, 96); x.lineTo(mx, H - 96); x.stroke();
      });
      var cy = calligraphy(x, cal, W/2, 104, 260);
      divider(x, W/2, cy + 30, 190);
      kickerText(x, W/2, cy + 84);
      var top = cy + 130, bottom = H - 300;
      x.strokeStyle = 'rgba(184,157,106,.07)';
      for (var ry = top + 40; ry < bottom; ry += 66) {
        x.beginPath(); x.moveTo(176, ry); x.lineTo(W - 176, ry); x.stroke();
      }
      drawText(x, fitText(x, top, bottom, W - 420, 60, 1.92), top, 'right', W - 196);
      diamond(x, W/2, H - 262, 7, '#c9a45c');
      footerLine(x);
    }
    function compVerse(x, cal, logo, plate) { /* البيت الواحد — احذف لتكتب */
      bg(x); plateLayer(x, plate);
      x.strokeStyle = 'rgba(184,157,106,.35)'; x.lineWidth = 1;
      x.strokeRect(58, 58, W - 116, H - 116);
      calligraphy(x, cal, W/2, 110, 250);
      kickerText(x, W/2, 300);
      diamond(x, W/2, 352, 6, 'rgba(201,164,92,.8)');
      drawText(x, fitText(x, 400, H - 330, W - 220, 92, 1.95), 400, 'center', W/2);
      footer(x, logo);
    }
    var RENDER = { ilaayn: compIlaAyn, station: compStation, envelope: compEnvelope,
      whisper: compWhisper, manuscript: compManuscript, verse: compVerse };

    var PLATES = { 'مولود في الطين': 'painting-teen.webp', 'لا حياء لمن تنادي': 'painting-lahyaa.webp',
      'تلك قضية، ولسا العهد حي': 'painting-qadiya.webp', 'سجن العيون': 'painting-sejn.webp' };
    var cal = new Image(), lgImg = new Image(), plateImg = new Image(), pending = 3;
    function ready() {
      if (--pending > 0) return;
      var go = function () {
        var calI = cal.naturalWidth ? cal : null;
        var lgI = lgImg.naturalWidth ? lgImg : null;
        var plI = plateImg.naturalWidth ? plateImg : null;
        function render(comp, sizeId) {
          H = SIZES.filter(function (s) { return s.id === sizeId; })[0].h;
          var c = document.createElement('canvas'); c.width = W; c.height = H;
          RENDER[comp](c.getContext('2d'), calI, lgI, plI);
          return c;
        }
        function thumb(comp) {
          var full = render(comp, 'post');
          var t = document.createElement('canvas'); t.width = 162; t.height = 203;
          t.getContext('2d').drawImage(full, 0, 0, 162, 203);
          return t.toDataURL('image/jpeg', .82);
        }
        var nameBase = (opts.filename || 'ila-ayn-card.png').replace(/\.png$/i, '');
        showPreview(render, thumb, nameBase, availableComps());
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
