/* «إلى أين؟» — بطاقة مشاركة ذهبية لأي ومضة أو بيت أو أبيات مختارة.
   نفس هوية كارت ومضة اليوم: خط الهيرو، إطار مزدوج، توقيع ولوجو. */
(function () {
  'use strict';
  var base = document.currentScript && document.currentScript.src
    ? document.currentScript.src.replace(/card\.js(\?.*)?$/, '') : '';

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

  window.IlaAynCard = function (lines, opts) {
    opts = opts || {};
    lines = (lines || []).map(function (l) { return String(l).trim(); }).filter(Boolean);
    if (!lines.length) return;
    var W = 1080, H = 1350;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');

    function finish() {
      var a = document.createElement('a');
      a.download = opts.filename || 'ila-ayn-card.png';
      a.href = c.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
    }
    function draw(calligraphy, logo) {
      var g = x.createRadialGradient(W/2, 180, 60, W/2, 180, 900);
      g.addColorStop(0, '#241c12'); g.addColorStop(.55, '#14110e'); g.addColorStop(1, '#0b0908');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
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
      var top = opts.title ? 470 : 430, bottom = H - 300, avail = bottom - top;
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

      if (opts.title) {
        x.fillStyle = 'rgba(201,164,92,.9)'; x.font = '400 34px Amiri, serif';
        x.fillText('من «' + opts.title + '»', W/2, 428);
      }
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
    cal.src = base + 'assets/hero-calligraphy.jpg';
    lg.src = base + 'assets/navbar-logo-dark.png';
  };
})();
