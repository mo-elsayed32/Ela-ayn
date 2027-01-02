/* ── cursor ── */
const curEl = document.getElementById('cur');
const curR  = document.getElementById('cur-r');
const isMob = window.matchMedia('(hover:none)').matches;
let mx=0,my=0,rx=0,ry=0;

// Fallback: لو فشل أي حاجة في الـ cursor system، نرجع cursor الافتراضي
function activateCursorFallback() {
  document.body.classList.add('cursor-fallback');
}

if (!isMob) {
  try {
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      curEl.style.left = mx+'px'; curEl.style.top = my+'px';
    });

    (function loop() {
      rx += (mx-rx)*.1; ry += (my-ry)*.1;
      curR.style.left = rx+'px'; curR.style.top = ry+'px';
      requestAnimationFrame(loop);
    })();

    // الـ interactive selector موسّع ليشمل كل العناصر القابلة للتفاعل
    const INTERACTIVE = '[onclick], .text-item, .next-poem, .btn, .footer-links a, a, button, input, textarea, select, label, .cm-btn, .disc-btn-read, .disc-btn-again, .env-btn-read, .env-btn-again, .env-envelope, .env-close, .glass-disc-btn, .flash-expandable, #flash-close, .disc-close, #theme-toggle, .n-logo, .n-back';

    document.addEventListener('mouseover', e => {
      if (e.target.closest(INTERACTIVE)) {
        curEl.style.transform = 'translate(-50%,-50%) scale(3)';
        curR.style.opacity = '.15';
        curR.style.transform = 'translate(-50%,-50%) scale(1.4)';
      }
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(INTERACTIVE)) {
        curEl.style.transform = 'translate(-50%,-50%) scale(1)';
        curR.style.opacity = '.5';
        curR.style.transform = 'translate(-50%,-50%) scale(1)';
      }
    });

  } catch(err) {
    activateCursorFallback();
  }
}

// لو المؤشر اختفى عن الـ window بالكامل (edge case)
document.addEventListener('mouseleave', () => {
  curEl.style.opacity = '0'; curR.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  curEl.style.opacity = '1'; curR.style.opacity = '.5';
});

/* ── floating letters ── */
const lbox = document.getElementById('h-ltrs');

// Rasterize one decorative glyph before breaking it into dust. No reflowing
// letter spans, and no fixed lifetime that cuts off a still-visible animation.
// The dissolve starts at the alpha the glyph already has: the letter is
// replaced by its own dust in the same frame, so a boost, a floor, or particles
// wider than the sample grid all read as an opacity step on the first frame.
// One particle per sampled pixel, at the sample size, makes frame 0 identical
// to the letter; from there the alpha only falls, as the particles move.
function dustFloatingLetter(el) {
  if (!el.isConnected) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.remove(); return; }
  const r=el.getBoundingClientRect(), box=lbox.getBoundingClientRect(), cs=getComputedStyle(el);
  if (!r.width || !r.height || +cs.opacity<.005 || r.bottom<box.top || r.top>box.bottom) { el.remove(); return; }
  const source=document.createElement('canvas'), scale=2;
  source.width=Math.ceil(r.width*scale);source.height=Math.ceil(r.height*scale);
  const sx=source.getContext('2d');sx.scale(scale,scale);sx.font=cs.font;sx.fillStyle=cs.color;
  sx.textAlign='center';sx.textBaseline='middle';const matrix=new DOMMatrix(cs.transform);sx.translate(r.width/2,r.height/2);sx.rotate(Math.atan2(matrix.b,matrix.a));sx.fillText(el.textContent,0,0);
  const pixels=sx.getImageData(0,0,source.width,source.height).data, dust=[];
  for(let y=0;y<source.height;y+=2)for(let x=0;x<source.width;x+=2){
    const a=pixels[(y*source.width+x)*4+3];if(a<25)continue;
    dust.push({x:x/scale,y:y/scale,a:a/255,dx:8+Math.random()*36,dy:-12-Math.random()*48,delay:(x/source.width)*.35+Math.random()*.08});
  }
  const canvas=document.createElement('canvas');canvas.className='floating-dust';
  canvas.width=Math.ceil((r.width+100)*scale);canvas.height=Math.ceil((r.height+130)*scale);
  canvas.style.cssText=`position:absolute;left:${r.left-box.left-40}px;top:${r.top-box.top-90}px;width:${r.width+100}px;height:${r.height+130}px;pointer-events:none;`;
  lbox.appendChild(canvas);const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
  const color=cs.color,opacity=+cs.opacity,start=performance.now(),life=1.9; /* the letter's own alpha, unchanged: read the style before el.remove(), because a detached element's computed style is empty and once made the dust black on the dark page */
  const duration=parseFloat(cs.animationDuration)||18,velocityY=-1.15*innerHeight/duration;
  el.remove();
  function frame(now){
    const t=(now-start)/1000;canvas.style.transform=`translateY(${velocityY*t}px)`;ctx.clearRect(0,0,canvas.width/scale,canvas.height/scale);ctx.fillStyle=color;
    for(const q of dust){const v=Math.max(0,Math.min(1,(t-q.delay)/1.35));if(v>=1)continue;ctx.globalAlpha=q.a*opacity*(1-v);const s=1+v*1.4;ctx.fillRect(q.x+40+q.dx*v,q.y+90+q.dy*v,s,s);}
    if(t<life && canvas.isConnected)requestAnimationFrame(frame);else canvas.remove();
  }
  frame(start);
}
function spawnLetter() {
  if (!lbox || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el=document.createElement('span');el.className='ltr';
  el.textContent=lchars[Math.floor(Math.random()*lchars.length)];
  const size=Math.random()*55+18,duration=Math.random()*14+12,delay=Math.random()*3;
  el.style.cssText=`right:${Math.random()*100}%;bottom:-${size}px;font-size:${size}px;animation-duration:${duration}s;animation-delay:${delay}s;animation-iteration-count:1;`;
  lbox.appendChild(el);
  setTimeout(()=>dustFloatingLetter(el),(delay+duration*.64)*1000);
}
setInterval(spawnLetter,1800);

/* ── progress bar ── */
const progBar = document.getElementById('prog');
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', scrollY > 75);
  const ap = document.querySelector('.page.active');
  if (ap && ap.id !== 'page-home') {
    const total = document.body.scrollHeight - innerHeight;
    progBar.style.width = (total > 0 ? (scrollY / total) * 100 : 0) + '%';
  } else {
    progBar.style.width = '0';
  }
}, { passive: true });

/* ── navigation ── */
const VALID_PAGES = new Set(['home', 'poem-teen', 'poem-lahyaa', 'poem-qadiya', 'poem-sejn']);
let navigationTimer = null;

// Let the SPA restore the exact scroll position stored on each history entry.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let scrollSavePending = false;
window.addEventListener('scroll', () => {
  if (scrollSavePending) return;
  scrollSavePending = true;
  requestAnimationFrame(() => {
    const state = history.state || {};
    history.replaceState({ ...state, page: pageFromHash(), scrollY: window.scrollY }, '', location.href);
    scrollSavePending = false;
  });
}, { passive: true });

/* standalone poem redirect: أُلغي عرض القصيدة داخل الرحلة، الصفحة المستقلة هي الأصل */
(function(){var m=location.hash.match(/^#\/?(poem-(?:teen|lahyaa|qadiya|sejn))/);if(m)location.replace(m[1]+'/');})();
function pageFromHash() {
  const candidate = window.location.hash.replace(/^#\/?/, '').split(/[?&]/)[0];
  return VALID_PAGES.has(candidate) ? candidate : 'home';
}

/* عنوان التبويب يتبع الصفحة: اسم النص في صفحات النصوص، وعنوان المشروع في الرئيسية. */
function setPageTitle(page) {
  if (page === 'home') { document.title = 'إلى أين؟'; return; }
  const t = document.querySelector('#page-' + page + ' .pc-title');
  const name = t ? (t.innerText || t.textContent).replace(/\s+/g, ' ').trim() : '';
  document.title = name ? name + ' | إلى أين؟' : 'إلى أين؟';
}

function goTo(page, options = {}) {
  if(page!=='home'&&VALID_PAGES.has(page)){location.href=page+'/';return;}
  if (page !== 'home' && typeof finishHeroEntrance === 'function') finishHeroEntrance();
  if (!VALID_PAGES.has(page)) return;
  if(page!=='home')stopSnapCycle();
  setFlashPageActive(page === 'home');
  const { updateHistory = true, immediate = false, restoreScrollY = null } = options;
  if (updateHistory) {
    const nextHash = '#/' + page;
    if (window.location.hash !== nextHash) {
      const currentState = history.state || {};
      history.replaceState({ ...currentState, page: pageFromHash(), scrollY: window.scrollY }, '', location.href);
      window.history.pushState({ page, scrollY: 0 }, '', nextHash);
    }
  }

  const current = document.querySelector('.page.active');
  // تذكّر عنصر التركيز الحالي قبل الخروج: لو كان جوّه صفحة هتتخفّى،
  // التركيز ونقطة بداية الـ Tab هيبقوا مدفونين معاها بعد التنقّل.
  const prevFocus = document.activeElement;
  // Returning during the outgoing transition must cancel its pending activation.
  const canceledNavigation = navigationTimer !== null;
  if (canceledNavigation) {
    clearTimeout(navigationTimer);
    navigationTimer = null;
  }
  if (current && current.id === 'page-' + page) {
    if (canceledNavigation) {
      current._enterToken = null;
      current.style.transition = '';
      current.style.transform = '';
      current.style.opacity = '1';
    }
    setNav(page);
    setPageTitle(page);
    if(page==='home' && snapCycleStarted)startSnapCycle();
    if (Number.isFinite(restoreScrollY)) window.scrollTo({ top: restoreScrollY, behavior: 'instant' });
    return;
  }
  cleanPainting();

  const activate = () => {
    document.querySelectorAll('.page').forEach(p => {
      p.classList.remove('active');
      p.style.cssText = '';
      p._enterToken = null;
    });
    const target = document.getElementById('page-' + page);
    if (!target) return;
    target.classList.add('active');
    if (!immediate) {
      target.style.opacity = '0';
      target.style.transform = 'translateY(10px)';
      target.style.transition = 'opacity .38s ease, transform .38s ease';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        target.style.opacity = '1';
        target.style.transform = 'translateY(0)';
      }));
      /* بعد نهاية حركة الدخول امسح الـ transition والـ transform المؤقتين:
         translateY(0) المحفوظ بيخلي الصفحة containing block لأي عنصر fixed
         جواها (نافذة «اكتشف نصّك» وزرارها وعلامة الاستفهام)، فبتتموضع بالنسبة
         لجسم الصفحة الطويل بدل الشاشة وبتختفي من مجال الرؤية.
         التنضيف مربوط بـ token لكل تنشيط عشان تنضيف متأخر من تنقل أقدم
         ميأثرش على حركة أحدث لنفس الصفحة (خروج ورجوع سريع). */
      const enterToken = {};
      target._enterToken = enterToken;
      const clearEnterStyles = () => {
        if (target._enterToken !== enterToken) return;
        target._enterToken = null;
        target.style.transition = '';
        target.style.transform = '';
      };
      const onEnterTransitionEnd = (e) => {
        if (e.target !== target || e.propertyName !== 'transform') return;
        target.removeEventListener('transitionend', onEnterTransitionEnd);
        clearEnterStyles();
      };
      target.addEventListener('transitionend', onEnterTransitionEnd);
      setTimeout(() => {
        target.removeEventListener('transitionend', onEnterTransitionEnd);
        clearEnterStyles();
      }, 500);
    }
    const destinationY = Number.isFinite(restoreScrollY) ? restoreScrollY : 0;
    // Wait for the newly activated page to participate in layout before restoring scroll.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.scrollTo({ top: destinationY, behavior: 'instant' });
    }));
    setNav(page);
    setPageTitle(page);
    // لو التركيز كان جوّه الصفحة اللي خرجنا منها، انقله لحاوية الصفحة الجديدة
    // (tabindex=-1 موجود) عشان أول Tab بعد التنقّل يبدأ من قمتها بدل ما يضيع
    // في عنصر مخفي. التركيز البرمجي مش بيبيّن إطار focus-visible، فمفيش
    // أثر بصري على مستخدمي الماوس. التحميل الأول (focus على body) مش بيتأثر.
    if (prevFocus && prevFocus !== document.body && prevFocus.closest('.page')) {
      target.focus({ preventScroll: true });
    }
    if(page==='home' && snapCycleStarted)startSnapCycle();
    if (progBar) progBar.style.width = '0';
    setTimeout(() => {
      initReveals();
      const pkey = page.replace('poem-', '');
      if (paintings[pkey]) initPainting(pkey);
    }, immediate ? 0 : 500);
    navigationTimer = null;
  };

  if (immediate || !current) activate();
  else {
    /* أبطل أي تنضيف معلّق من حركة دخول سابقة لنفس الصفحة قبل بدء خروجها،
       عشان مهلة احتياطية أو مستمع قديم ميمسحش ستايلات الخروج في نص حركتها. */
    current._enterToken = null;
    current.style.transition = 'opacity .28s ease, transform .28s ease';
    current.style.opacity = '0';
    current.style.transform = 'translateY(-8px)';
    navigationTimer = setTimeout(activate, 280);
  }
}

window.addEventListener('popstate', event => {
  const savedY = event.state && Number.isFinite(event.state.scrollY) ? event.state.scrollY : 0;
  goTo(pageFromHash(), { updateHistory: false, restoreScrollY: savedY });
});

function goToSection(page, id) {
  goTo(page);
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, 680);
}

/* رابط «تجاوز إلى المحتوى»: جوّه صفحات النصوص هدف #about كان بيغيّر الـ hash
   فيفعّل popstate ويرجّع المستخدم للرئيسية بدل محتوى النص. هنا بنوقف تغيير
   الـ hash وننقل التركيز والتمرير لجسم النص المفتوح. في الرئيسية يفضل سلوك
   الرابط الأصلي (#about) كما هو. */
document.querySelector('.skip-link').addEventListener('click', (e) => {
  const active = document.querySelector('.page.active');
  if (!active || active.id === 'page-home') return;
  const target = active.querySelector('.poem-body');
  if (!target) return;
  e.preventDefault();
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
});

/* تبديل القراءة المتصلة داخل صفحات النصوص: يُظهر كل المقاطع فورًا ويوقف
   انتظار كشف التمرير. إعادة الزر ترجع الإيقاع التأملي الحالي. */
document.querySelectorAll('.poem-reading-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const page = btn.closest('.page');
    const on = page.classList.toggle('continuous-reading');
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'قراءة تأملية' : 'قراءة متصلة';
  });
});

/* ── nav ── */


function setNav(page) {
  const nl = document.getElementById('nav-l');
  const nc = document.getElementById('nav-c');
  const nr = document.getElementById('nav-r');
  const nav = document.getElementById('nav');
  nav.classList.remove('scrolled');

  if (page === 'home') {
    nav.classList.add('was-on-poem');
    nav.classList.remove('on-poem');
    nl.innerHTML = `<button type="button" class="n-logo" onclick="goTo('home')"><img class="n-logo-art n-logo-dark" src="assets/navbar-logo-dark.png" alt="" width="38" height="38"><img class="n-logo-art n-logo-light" src="assets/navbar-logo-light.png" alt="" width="38" height="38">إلى أين؟</button>`;
    nc.textContent = '';
    nr.innerHTML = `<div style="display:flex;align-items:center;gap:1.5rem;"><ul class="n-links"><li><a href="#texts" onclick="event.preventDefault();goToSection('home','texts')">النصوص</a></li><li><a href="#about" onclick="event.preventDefault();goToSection('home','about')">عن المشروع</a></li><li><a href="#contact" onclick="event.preventDefault();goToSection('home','contact')">تواصل</a></li></ul>${toggleBtnHTML}</div>`;
  } else {
    nav.classList.add('on-poem');
    nav.classList.remove('was-on-poem');

    nl.innerHTML = `<button type="button" class="n-back" onclick="goTo('home')" aria-label="الرئيسية"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg></button>`;
    nc.textContent = poemTitles[page] || '';
    nr.innerHTML = `<div style="display:flex;align-items:center;gap:1.2rem;"><span class="n-num">${poemNums[page]||''}</span>${toggleBtnHTML}</div>`;
  }
}

/* ── scroll reveal ── */
function initReveals() {
  const els = document.querySelectorAll('.page.active .reveal, .page.active .stanza');
  els.forEach(el => el.classList.remove('on'));

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const d = parseInt(e.target.dataset.d || 0);
        setTimeout(() => e.target.classList.add('on'), d);
        io.unobserve(e.target);
      }
    });
  }, { threshold: .08, rootMargin: '0px 0px -20px 0px' });
  els.forEach(el => io.observe(el));

  ['sig-teen','sig-lahyaa','sig-qadiya','sig-sejn'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('on');
    new IntersectionObserver(ens => {
      ens.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); });
    }, { threshold: .2 }).observe(el);
  });
}

/* ── touch feedback ── */
document.querySelectorAll('.text-item, .next-poem').forEach(el => {
  el.addEventListener('touchstart', () => el.style.background = 'rgba(200,184,152,.05)', { passive: true });
  el.addEventListener('touchend',   () => setTimeout(() => el.style.background = '', 300), { passive: true });
});

/* ── contact form ── */
const cform = document.getElementById('contact-form');
if (cform) {

  // ── validation helpers ──
  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
  }

  function showFormMsg(msg, color, btn, btnLabel) {
    const msgEl = document.getElementById('form-msg');
    msgEl.textContent = msg;
    msgEl.style.color = color;
    msgEl.style.opacity = '1';
    if (btn && btnLabel) btn.textContent = btnLabel;
    return msgEl;
  }

  let successOverlayTimer = null;
  let successOverlayFadeTimer = null;

  function closeSuccessOverlay() {
    const overlay = document.getElementById('form-success-overlay');
    clearTimeout(successOverlayTimer);
    clearTimeout(successOverlayFadeTimer);
    if (overlay) {
      overlay.style.opacity = '0';
      successOverlayFadeTimer = setTimeout(() => overlay.remove(), 560);
    }
    cform.style.opacity = '1';
    cform.style.pointerEvents = '';
  }

  function showSuccessOverlay() {
    const existing = document.getElementById('form-success-overlay');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'form-success-overlay';
    overlay.style.cssText = [
      'position:absolute;inset:0;display:flex;flex-direction:column',
      'align-items:center;justify-content:center;gap:1.2rem',
      'background:var(--bg);opacity:0',
      'transition:opacity .55s cubic-bezier(.16,1,.3,1)',
      'z-index:10;text-align:center;padding:2rem',
    ].join(';');
    overlay.innerHTML = `
      <div style="font-family:'Amiri',serif;font-size:2rem;color:var(--gold);opacity:.8;animation:breathe 3s ease-in-out infinite;">✦</div>
      <p style="font-family:'Amiri',serif;font-size:1.15rem;color:var(--text);line-height:2;">وصلت الرسالة</p>
      <p style="font-family:'Amiri',serif;font-style:italic;font-size:.88rem;color:var(--text3);line-height:1.9;">شكراً على تواصلك — هردّ عليك في أقرب وقت.</p>
      <div style="width:32px;height:1px;background:var(--gold);opacity:.4;margin:.4rem 0;"></div>
      <button type="button" class="form-success-close" style="font-family:'Tajawal',sans-serif;font-size:.72rem;letter-spacing:.16em;color:var(--text3);background:transparent;border:none;cursor:pointer;opacity:.7;margin-top:.4rem;transition:opacity .3s;">إغلاق</button>
    `;
    overlay.querySelector('.form-success-close').addEventListener('click', closeSuccessOverlay);
    const wrap = cform.parentElement;
    wrap.style.position = 'relative';
    wrap.appendChild(overlay);
    requestAnimationFrame(() => requestAnimationFrame(() => { overlay.style.opacity = '1'; }));
    cform.style.opacity = '0';
    cform.style.pointerEvents = 'none';
    successOverlayTimer = setTimeout(closeSuccessOverlay, 6000);
  }

  cform.addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn    = document.getElementById('btn-txt');
    const msgEl  = document.getElementById('form-msg');
    const cmEl   = document.getElementById('cm');   // textarea الرسالة

    // ── 1. التحقق من حقل الرسالة ──
    if (!cmEl || !cmEl.value.trim()) {
      showFormMsg('اكتب رسالتك الأول 🙂', 'var(--text3)', btn, null);
      cmEl && cmEl.focus();
      setTimeout(() => { msgEl.style.opacity = '0'; }, 3500);
      return;
    }

    // ── 2. التحقق من البريد الإلكتروني (لو اختار email كطريقة تواصل) ──
    const channelEl = document.getElementById('contact_channel');
    const ceEl      = document.getElementById('ce');
    if (channelEl && channelEl.value === 'email' && ceEl && ceEl.value.trim()) {
      if (!isValidEmail(ceEl.value)) {
        showFormMsg('البريد الإلكتروني مش صحيح', 'var(--text3)', btn, null);
        ceEl.focus();
        setTimeout(() => { msgEl.style.opacity = '0'; }, 3500);
        return;
      }
    }

    // ── 3. إرسال ──
    btn.textContent = '..';
    btn.disabled = true;
    msgEl.style.opacity = '0';

    try {
      const res = await fetch(cform.action, {
        method: 'POST',
        body: new FormData(cform),
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        btn.textContent = '✓';
        cform.reset();
        showSuccessOverlay();
        btn.textContent = 'ابعت';
        btn.disabled = false;
      } else {
        throw new Error();
      }
    } catch {
      btn.disabled = false;
      showFormMsg('في مشكلة، حاول تاني', 'var(--text3)', btn, 'ابعت');
      setTimeout(() => { msgEl.style.opacity = '0'; }, 4000);
    }
  });
}

/* ── painting parallax ── */
function initPaintings() {
  for (const k in paintings) paintings[k].el = document.getElementById('painting-' + k);
}
function initPainting(key) {
  const p = paintings[key]; if (!p || !p.el) return;

  // Decode the complete image before revealing it. This prevents the browser's
  // progressive/partial paint from looking like a broken image-loading effect.
  const revealPainting = () => {
    const activePage = document.getElementById('page-poem-' + key);
    if (!activePage || !activePage.classList.contains('active')) return;

    if (!p.el.dataset.paintingLoaded && p._decodedSrc) {
      p.el.style.backgroundImage = `url("${p._decodedSrc}")`;
      p.el.style.backgroundPositionY = p.pos;
      p.el.dataset.paintingLoaded = 'true';
    }

    requestAnimationFrame(() => {
      p.el.style.transition = 'opacity 2.2s ease';
      p.el.style.opacity = '0.85';
    });
  };

  if (p.el.dataset.paintingLoaded) {
    revealPainting();
  } else if (p.el.dataset.paintingSrc) {
    if (!p._decodePromise) {
      p._decodePromise = new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = async () => {
          try {
            if (image.decode) await image.decode();
            resolve(p.el.dataset.paintingSrc);
          } catch (error) {
            // onload means the image is usable even if decode() is unavailable.
            resolve(p.el.dataset.paintingSrc);
          }
        };
        image.onerror = reject;
        image.src = p.el.dataset.paintingSrc;
        if (image.complete && image.naturalWidth > 0) {
          if (image.decode) image.decode().then(() => resolve(p.el.dataset.paintingSrc)).catch(() => resolve(p.el.dataset.paintingSrc));
          else resolve(p.el.dataset.paintingSrc);
        }
      });
    }

    p._decodePromise.then(src => {
      p._decodedSrc = src;
      revealPainting();
    }).catch(() => {
      // Keep the existing gradient background visible if the image cannot load.
      console.warn('Could not load poem painting:', key);
    });
  }

  if (!p._scrollHandler) {
    p._scrollHandler = () => onPaintingScroll(key);
    window.addEventListener('scroll', p._scrollHandler, { passive: true });
  }
}
function onPaintingScroll(key) {
  const p = paintings[key]; if (!p || !p.el) return;
  const cover = document.getElementById('cover-' + key);
  if (!cover) return;
  const rect = cover.getBoundingClientRect();
  const progress = -rect.top / window.innerHeight;
  const y = Math.min(Math.max(progress * 28, 0), 40);
  p.el.style.backgroundPositionY = 'calc(' + p.pos + ' + ' + y + 'px)';
}

// Keep the teen hero framing tied to the desktop breakpoint live: when the
// viewport crosses 1100px in either direction, re-apply the base position at
// the current parallax offset (amplitude and formula unchanged).
if (typeof teenPosMq !== 'undefined') {
  const syncTeenPos = e => { paintings.teen.pos = e.matches ? '12%' : '30%'; onPaintingScroll('teen'); };
  if (teenPosMq.addEventListener) teenPosMq.addEventListener('change', syncTeenPos);
  else if (teenPosMq.addListener) teenPosMq.addListener(syncTeenPos);
}
function cleanPainting() {
  for (const k in paintings) {
    if (paintings[k].el) {
      paintings[k].el.style.transition = 'opacity 0.15s ease';
      paintings[k].el.style.opacity = '0';
    }
  }
}


/* ── من الطريق — flash cards ── */

let flashCard, flashTextEl;
let flashUsed = [];
let flashActive = false;
let flashHomeEnabled = false;
let flashTimers = Object.create(null);
let flashTimersPaused = false;
let flashHideTransition = null;
let flashInteractionBound = false;
let flashHasStarted = false;

function initFlash() {
  flashCard = document.getElementById('flash-card');
  flashTextEl = document.getElementById('flash-text');
  if (!flashCard || flashInteractionBound) return;
  flashInteractionBound = true;

  // Hover is a real reading interaction only on devices that support it.
  // Touch browsers can synthesize pointerenter and leave it stuck indefinitely.
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const resumeWhenIdle = () => {
    requestAnimationFrame(() => {
      const hovering = canHover && flashCard.matches(':hover');
      const focused = flashCard.contains(document.activeElement);
      if (!hovering && !focused) resumeFlashTimers();
    });
  };

  if (canHover) {
    flashCard.addEventListener('pointerenter', pauseFlashTimers);
    flashCard.addEventListener('pointerleave', resumeWhenIdle);
  }
  flashCard.addEventListener('focusin', pauseFlashTimers);
  flashCard.addEventListener('focusout', resumeWhenIdle);

  // Bind explicitly; do not rely on an inline handler or a focus state.
  const closeButton = document.getElementById('flash-close');
  if (closeButton) {
    closeButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      hideFlash(true);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') pauseFlashTimers();
    else if (flashHomeEnabled) resumeFlashTimers();
  });
}

function clearFlashTimer(name) {
  const timer = flashTimers[name];
  if (timer) clearTimeout(timer.id);
  delete flashTimers[name];
}

function clearAllFlashTimers() {
  Object.keys(flashTimers).forEach(clearFlashTimer);
}

function setFlashTimer(name, callback, delay) {
  clearFlashTimer(name);
  const timer = { callback, remaining: Math.max(0, delay), due: 0, id: null };
  flashTimers[name] = timer;
  if (!flashTimersPaused && document.visibilityState !== 'hidden') {
    runFlashTimer(name, timer);
  }
}

function runFlashTimer(name, timer) {
  timer.due = Date.now() + timer.remaining;
  timer.id = setTimeout(() => {
    if (flashTimers[name] !== timer) return;
    delete flashTimers[name];
    timer.callback();
  }, timer.remaining);
}

function pauseFlashTimers() {
  if (flashTimersPaused) return;
  flashTimersPaused = true;
  Object.values(flashTimers).forEach(timer => {
    clearTimeout(timer.id);
    timer.remaining = Math.max(0, timer.due - Date.now());
    timer.id = null;
  });
}

function resumeFlashTimers() {
  if (!flashTimersPaused && document.visibilityState !== 'hidden') return;
  if (document.visibilityState === 'hidden') return;
  if (flashCard && (flashCard.matches(':hover') || flashCard.contains(document.activeElement))) return;
  flashTimersPaused = false;
  Object.entries(flashTimers).forEach(([name, timer]) => {
    if (timer.id === null) runFlashTimer(name, timer);
  });
}

function scheduleNextFlash(delay) {
  if (!flashHomeEnabled || !flashCard) return;
  setFlashTimer('next', showFlash, delay);
}

function setFlashPageActive(isHome) {
  const wasEnabled = flashHomeEnabled;
  flashHomeEnabled = Boolean(isHome);
  if (!flashHomeEnabled) {
    clearAllFlashTimers();
    flashTimersPaused = false;
    dismissFlashImmediately();
    return;
  }
  // The flash-card markup is placed after app.js in index.html. Do not mark
  // the first visit as scheduled until the DOM element actually exists.
  if (!wasEnabled || !flashTimers.next) {
    const delay = flashHasStarted ? 65000 + Math.random() * 25000 : 35000;
    scheduleNextFlash(delay);
    if (flashTimers.next) flashHasStarted = true;
  }
  if (document.visibilityState === 'hidden') pauseFlashTimers();
  else resumeFlashTimers();
}

function showFlash() {
  if (!flashHomeEnabled || document.visibilityState === 'hidden') return;
  if (!flashCard) flashCard = document.getElementById('flash-card');
  if (!flashTextEl) flashTextEl = document.getElementById('flash-text');
  if (!flashCard || !flashTextEl || flashActive) return;
  if (!Array.isArray(flashTexts) || !flashTexts.length) return;
  if (flashUsed.length >= flashTexts.length) flashUsed = [];

  let idx;
  do { idx = Math.floor(Math.random() * flashTexts.length); }
  while (flashUsed.includes(idx));
  flashUsed.push(idx);

  const entry = flashTexts[idx];
  const isExpanded = Array.isArray(entry) && entry[0] && entry[0].expanded;
  if (isExpanded) {
    const e = entry[0];
    flashTextEl.innerHTML =
      '<button type="button" class="flash-expandable" onclick="expandFlash(this)" data-detail="' +
      e.detail.replace(/"/g, '&quot;') + '">' +
      e.quote +
      '<span class="flash-expand-hint" aria-hidden="true">↓</span></button>';
  } else {
    flashTextEl.innerHTML = entry.map((line, i) =>
      i === 0 ? line : '<em>' + line + '</em>'
    ).join('<br>');
  }

  const corner = flashCorners[Math.floor(Math.random() * flashCorners.length)];
  Object.assign(flashCard.style, { top: '', bottom: '', left: '', right: '' });
  Object.assign(flashCard.style, corner);

  flashCard.classList.remove('hiding');
  flashCard.classList.add('visible');
  flashActive = true;

  const textLen = flashTextEl.innerText.length;
  const duration = Math.min(24000, Math.max(9000, textLen * 100));
  setFlashTimer('hide', hideFlash, duration);

  // The card may appear underneath the stationary pointer or retain focus
  // after a keyboard interaction; pause immediately rather than waiting for
  // an enter/focus event that may not fire again.
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if ((canHover && flashCard.matches(':hover')) || flashCard.contains(document.activeElement)) {
    pauseFlashTimers();
  }
}

function expandFlash(el) {
  if (!flashActive || !flashHomeEnabled || el.dataset.expanded === 'true') return;
  const detail = el.getAttribute('data-detail') || '';
  el.dataset.expanded = 'true';
  const hint = el.querySelector('.flash-expand-hint');
  if (hint) hint.remove();
  const detailDiv = document.createElement('div');
  detailDiv.className = 'flash-detail';
  detailDiv.innerHTML = detail.replace(/\n/g, '<br>');
  el.parentNode.appendChild(detailDiv);
  el.onclick = null;
  el.style.cursor = 'default';
  // Give the reader a fresh, generous reading window after expanding.
  setFlashTimer('hide', hideFlash, Math.min(30000, Math.max(18000, detail.length * 90)));
}

function hideFlash(force = false) {
  if (!flashCard || !flashActive) return;

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isHovered = canHover && flashCard.matches(':hover');
  const isFocused = flashCard.contains(document.activeElement);

  if (!force && (isHovered || isFocused)) {
    setFlashTimer('hide', hideFlash, 2500);
    return;
  }

  clearFlashTimer('hide');

  // Closing is an explicit user action: release focus and the paused timer
  // state so the next flash can be scheduled even on touch devices.
  if (force) {
    if (isFocused && document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    flashTimersPaused = false;
  }

  flashCard.classList.add('hiding');
  if (flashHideTransition) clearTimeout(flashHideTransition);
  flashHideTransition = setTimeout(() => {
    flashCard.classList.remove('visible', 'hiding');
    flashActive = false;
    flashHideTransition = null;
    if (flashHomeEnabled) scheduleNextFlash(65000 + Math.random() * 25000);
  }, 650);
}

function dismissFlashImmediately() {
  clearFlashTimer('hide');
  if (flashCard && flashCard.contains(document.activeElement)) document.activeElement.blur();
  if (flashHideTransition) clearTimeout(flashHideTransition);
  flashHideTransition = null;
  if (flashCard) flashCard.classList.remove('visible', 'hiding');
  flashActive = false;
}
/* ── INTRO SEQUENCE ── */
function runIntro() {
  const overlay   = document.getElementById('intro-overlay');
  const typer     = document.getElementById('intro-typewriter');
  const skipBtn   = document.getElementById('intro-skip');
  let introDone = false;
  // المقدمة مرة واحدة كل يوم حسب تاريخ جهاز الزائر المحلي
  const now = new Date();
  const todayKey = now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');
  function finishIntro(fast) {
    if (introDone) return; introDone = true;
    try { localStorage.setItem('ilayna-intro-seen-date', todayKey); } catch (e) {}
    overlay.style.transition = 'opacity ' + (fast ? 250 : 1100) + 'ms cubic-bezier(.4,0,.2,1)';
    overlay.style.opacity = '0';
    setTimeout(() => { overlay.style.display = 'none'; playHeroEntrance(); }, fast ? 260 : 1100);
  }
  // زر «ابدأ من الأول» في آخر الرئيسية: إعادة فتح صريحة بالمقدمة
  let forceIntro = false;
  try {
    forceIntro = sessionStorage.getItem('ilayna-intro-force') === '1';
    if (forceIntro) sessionStorage.removeItem('ilayna-intro-force');
  } catch (e) {}
  if (forceIntro) window.scrollTo(0, 0);
  // من شافها النهاردة أو يفضّل تقليل الحركة: لا مقدمة كاملة
  let seenIntroToday = false;
  try { seenIntroToday = localStorage.getItem('ilayna-intro-seen-date') === todayKey; } catch (e) {}
  if (!forceIntro && (seenIntroToday || matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    overlay.style.display = 'none';
    if (typeof finishHeroEntrance === 'function') finishHeroEntrance();
    return;
  }
  if (skipBtn) skipBtn.addEventListener('click', () => finishIntro(true));
  document.addEventListener('keydown', function escSkip(e) {
    if (e.key === 'Escape') { finishIntro(true); document.removeEventListener('keydown', escSkip); }
  });
  // Full intro text (typewriter)
  const line1 = 'في زمن كلّه ماشي';
  const line2 = 'حد لسا بيسأل..';
  const fullText = line1 + '\n' + line2;

  let charIdx = 0;
  let blinkCount = 0;
  const CHAR_DELAY = 72; // ms per character

  function typeChar() {
    if (charIdx < fullText.length) {
      const ch = fullText[charIdx];
      if (ch === '\n') {
        typer.innerHTML += '<br>';
      } else {
        typer.innerHTML += ch;
      }
      charIdx++;
      setTimeout(typeChar, ch === '\n' ? CHAR_DELAY * 4 : CHAR_DELAY);
    } else {
      // Typing done — blink the last dot
      startBlink();
    }
  }

  function startBlink() {
    const html_before = typer.innerHTML;
    // Remove last char (.) and wrap in blink span
    const last = typer.innerHTML.slice(-1);
    typer.innerHTML = typer.innerHTML.slice(0, -1) +
      '<span id="blink-dot" style="opacity:1;">' + last + '</span>';
    const dot = document.getElementById('blink-dot');
    let visible = true;
    let count = 0;
    const blink = setInterval(() => {
      visible = !visible;
      dot.style.opacity = visible ? '1' : '0';
      count++;
      if (count >= 5) {
        clearInterval(blink);
        dot.style.opacity = '1';
        // Small pause then reveal title
        setTimeout(revealHero, 400);
      }
    }, 280);
  }

  function revealHero() { finishIntro(false); }

  // Start typing after brief pause
  setTimeout(typeChar, 500);
}

/* ── init ── */
/* ── CONTACT METHOD SELECTOR ── */
function selectMethod(method) {
  document.querySelectorAll('.cm-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });
  const btn = document.querySelector('.cm-btn[data-method="' + method + '"]');
  if (btn) {
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  }

  const wrap  = document.getElementById('cm-input-wrap');
  const input = document.getElementById('ce');
  const label = document.getElementById('cm-input-label');
  const chan  = document.getElementById('contact_channel');

  const labels = {
    whatsapp: 'رقم الواتساب',
    telegram: 'يوزر التليجرام',
    email:    'البريد الإلكتروني'
  };
  const types = { whatsapp:'tel', telegram:'text', email:'email' };

  chan.value   = method;
  label.textContent = labels[method];
  input.type   = types[method];
  input.value  = '';
  wrap.style.display = 'block';
}

/* ── THEME TOGGLE + VIEW TRANSITION RIPPLE ── */
function toggleTheme() {
  const btn     = document.getElementById('theme-toggle');
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next    = (current === 'light') ? 'dark' : 'light';

  const rect = btn ? btn.getBoundingClientRect() : { left: window.innerWidth/2, top: 60, width: 32, height: 32 };
  const cx   = rect.left + rect.width  / 2;
  const cy   = rect.top  + rect.height / 2;
  const maxR = Math.hypot(
    Math.max(cx, window.innerWidth  - cx),
    Math.max(cy, window.innerHeight - cy)
  );

  const EXPAND_MS = 1280;

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ilayna-theme', next);
  }

  function showHint() {
    if (next !== 'light') return;
    setTimeout(function() {
      var hint = document.getElementById('theme-hint');
      var tb   = document.getElementById('theme-toggle');
      if (!hint || !tb) return;
      var r = tb.getBoundingClientRect();
      hint.style.top   = (r.bottom + 10) + 'px';
      hint.style.left  = (r.left + r.width/2 - 20) + 'px';
      hint.style.right = 'auto';
      hint.classList.add('visible');
      clearTimeout(hint._hideTimer);
      function dismissHint() {
        hint.classList.remove('visible');
        clearTimeout(hint._hideTimer);
      }
      document.addEventListener('click', dismissHint, { once: true });
      hint._hideTimer = setTimeout(dismissHint, 6000);
    }, 1000);
  }

  /* ── View Transitions API — الحل الصح:
     بياخد snapshot للصفحة القديمة والجديدة،
     والـ clip-path بيشتغل على الـ snapshot نفسه —
     فكل عنصر بيظهر بلونه الجديد لما الدايرة تعدي عليه بالظبط ── */
  if (!document.startViewTransition) {
    /* fallback للمتصفحات اللي مش بتدعم View Transitions */
    applyTheme();
    showHint();
    return;
  }

  /* نحط الـ clip-path keyframes في CSS قبل الـ transition */
  const style = document.createElement('style');
  style.id = '__theme-ripple-style';
  style.textContent = `
    ::view-transition-old(root) {
      animation: none;
      mix-blend-mode: normal;
    }
    ::view-transition-new(root) {
      animation: theme-ripple-in ${EXPAND_MS}ms cubic-bezier(.22,1,.36,1) both;
      mix-blend-mode: normal;
    }
    @keyframes theme-ripple-in {
      from { clip-path: circle(0px at ${cx}px ${cy}px); }
      to   { clip-path: circle(${maxR}px at ${cx}px ${cy}px); }
    }
  `;
  document.head.appendChild(style);

  const transition = document.startViewTransition(() => {
    applyTheme();
  });

  transition.finished.then(() => {
    const s = document.getElementById('__theme-ripple-style');
    if (s) s.remove();
    showHint();
  });
}

// تطبيق الثيم المحفوظ عند الفتح — الافتراضي dark
(function(){
  const saved = localStorage.getItem('ilayna-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
})();

  /* ══════════════════════════════════
   اكتشف نصًا — Discovery Modal
══════════════════════════════════ */
/* ═══════════════════════════════════════════════
   ENVELOPE DISCOVER EXPERIENCE
   ═══════════════════════════════════════════════ */



/* أيقونة لكل نوع */
function envIcon(item) {
  if (item.type === 'poem') return '✦';
  return '◦';
}

/* state */
let envSessionItems = [];
let envOpenedSet    = new Set();
let envChosenIdx    = -1;
let envAnimating    = false;
let envFirstOpen    = true;
let envEntryTimers  = [];
let envPocketItems  = [];
let envPocketOpen   = false;

function buildEnvSession() {
  const pool = [...discoverPool];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  envSessionItems = pool.slice(0, 7);
  envOpenedSet.clear();
  envChosenIdx = -1;
}

function buildEnvelopes(instant) {
  envEntryTimers.forEach(clearTimeout);
  envEntryTimers = [];

  const stage = document.getElementById('env-stage');
  stage.innerHTML = '';

  const toShow = envSessionItems
    .map(function(item, i) { return { item: item, i: i }; })
    .filter(function(o) { return !envOpenedSet.has(o.i); });

  toShow.forEach(function(o, rank) {
    const dir = ENV_DIRECTIONS[o.i];
    const el  = document.createElement('button');
    el.type = 'button';
    el.className   = 'env-envelope';
    el.setAttribute('aria-label', 'افتح الظرف ' + (rank + 1));
    el.dataset.idx = o.i;
    el.innerHTML   = '<div class="env-body-wrap"><div class="env-icon">' + envIcon(o.item) + '</div></div><div class="env-flap"><div class="env-flap-inner"></div></div>';

    el.addEventListener('click', function() {
      /* إلغاء أي timers دخول معلّقة وظهور الباقي فوراً */
      envEntryTimers.forEach(clearTimeout);
      envEntryTimers = [];
      stage.querySelectorAll('.env-envelope').forEach(function(e) {
        if (parseFloat(e.style.opacity) < 1) {
          const d = ENV_DIRECTIONS[parseInt(e.dataset.idx)];
          e.style.transition = 'none';
          e.style.transform  = d.to;
          e.style.opacity    = '1';
        }
      });
      onEnvelopeClick(o.i);
    });
    stage.appendChild(el);

    if (instant) {
      el.style.transform  = dir.to;
      el.style.opacity    = '0';
      el.style.transition = 'none';
      const t = setTimeout(function() {
        el.style.transition = 'opacity .55s ease';
        el.style.opacity    = '1';
      }, rank * 80);
      envEntryTimers.push(t);
    } else {
      el.style.transform  = dir.from;
      el.style.opacity    = '0';
      el.style.transition = 'none';
      const t = setTimeout(function() {
        el.style.transition = 'transform .85s cubic-bezier(.16,1,.3,1), opacity .6s ease';
        el.style.transform  = dir.to;
        el.style.opacity    = '1';
      }, 800 + rank * 500);
      envEntryTimers.push(t);
      /* tagline بعد آخر ظرف */
      if (rank === toShow.length - 1) {
        const tagT = setTimeout(function() {
          const tl = document.getElementById('env-tagline');
          if (tl && !tl.classList.contains('hide')) tl.classList.add('show');
        }, 800 + rank * 500 + 700);
        envEntryTimers.push(tagT);
      }
    }
  });
}

function onEnvelopeClick(idx) {
  if (envAnimating) return;
  envAnimating = true;
  envChosenIdx = idx;
  envOpenedSet.add(idx);

  const tagline   = document.getElementById('env-tagline');
  const envScreen = document.getElementById('env-screen');
  const envelopes = envScreen.querySelectorAll('.env-envelope');

  tagline.classList.add('hide');
  tagline.classList.remove('show');

  envelopes.forEach(function(el) {
    if (parseInt(el.dataset.idx) !== idx) {
      const dir = ENV_DIRECTIONS[parseInt(el.dataset.idx)];
      el.style.transition = 'opacity .35s ease, transform .35s ease';
      el.style.opacity    = '0';
      el.style.transform  = dir.to + ' scale(.9)';
    }
  });

  const chosen = envScreen.querySelector('[data-idx="' + idx + '"]');
  if (!chosen) { envAnimating = false; return; }
  chosen.classList.add('opened');

  const r      = chosen.getBoundingClientRect();
  const startX = r.left + r.width  / 2;
  const startY = r.top  + r.height / 2;

  setTimeout(function() {
    chosen.style.position   = 'fixed';
    chosen.style.left       = startX + 'px';
    chosen.style.top        = startY + 'px';
    chosen.style.marginLeft = (-r.width  / 2) + 'px';
    chosen.style.marginTop  = (-r.height / 2) + 'px';
    chosen.style.transition = 'none';
    requestAnimationFrame(function() {
      const dx = window.innerWidth  / 2 - startX;
      const dy = window.innerHeight / 2 - startY;
      chosen.style.transition = 'transform .9s cubic-bezier(.16,1,.3,1), opacity .45s ease .45s';
      chosen.style.transform  = 'translate(' + dx + 'px,' + dy + 'px) scale(4)';
      chosen.style.opacity    = '0';
    });
  }, 300);

  setTimeout(function() {
    showEnvContent(envSessionItems[idx]);
    envAnimating = false;
  }, 950);
}

let envCurrentItem = null;
function downloadEnvCard() {
  const item = envCurrentItem;
  if (!item || !window.IlaAynCard) return;
  if (item.type === 'poem') {
    window.IlaAynCard(item.excerpt, { title: item.title, filename: 'ila-ayn-' + item.page + '.png' });
  } else {
    window.IlaAynCard(item.lines, { filename: 'ila-ayn-wamda.png' });
  }
}
const ENV_DL_BTN = '<button type="button" class="ia-dl" onclick="downloadEnvCard()" aria-label="نزّلها بطاقة"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 20.5h15"/></svg><span class="ia-tip" aria-hidden="true">نزّلها بطاقة</span></button>';

function showEnvContent(item) {
  envCurrentItem = item;
  const label      = document.getElementById('env-type-label');
  const body       = document.getElementById('env-body');
  const actions    = document.getElementById('env-actions');
  const envContent = document.getElementById('env-content');

  if (item.type === 'poem') {
    label.textContent = 'قصيدة';
    body.innerHTML = '<h2 class="env-poem-title">' + item.title + '</h2>' +
      '<div class="env-excerpt">' + item.excerpt.map(function(l){ return '<span>'+l+'</span>'; }).join('') + '</div>';
    actions.innerHTML =
      '<button class="env-btn-read" onclick="closeEnvScreen();goTo(\'' + item.page + '\')"><span>اقرأ القصيدة كاملاً</span></button>' +
      ENV_DL_BTN +
      '<button class="env-btn-again" onclick="onEnvAgain()">اكتشف نصًّا آخر ↩</button>';
  } else {
    label.textContent = 'من الطريق';
    body.innerHTML = '<div class="env-flash-text">' + item.lines.map(function(l,i){ return i===0?l:'<em>'+l+'</em>'; }).join('<br>') + '</div>';
    actions.innerHTML = ENV_DL_BTN + '<button class="env-btn-again" onclick="onEnvAgain()">اكتشف نصًّا آخر ↩</button>';
  }
  envContent.classList.add('show');
  envContent.setAttribute('aria-hidden', 'false');
  const firstAction = actions.querySelector('button');
  if (firstAction) requestAnimationFrame(() => firstAction.focus());
}

function collapseEnvelope(idx, cb) {
  document.getElementById('env-content').classList.remove('show');
  setTimeout(cb || function(){}, 480);
}

/* ── الجيب ── */
function renderEnvPocket(withGlow) {
  const pocket = document.getElementById('env-pocket');
  if (!pocket) return;

  if (!envPocketItems.length) {
    pocket.classList.remove('visible');
    setTimeout(function() { pocket.style.display = 'none'; }, 550);
    return;
  }

  pocket.innerHTML = '';

  const arrow = document.createElement('button');
  arrow.type = 'button';
  arrow.className = 'env-pocket-arrow';
  arrow.textContent = '‹';
  arrow.setAttribute('aria-label', 'فتح الظروف المحفوظة');
  arrow.setAttribute('aria-expanded', 'false');
  arrow.setAttribute('aria-controls', 'env-pocket-items');
  arrow.onclick = function() {
    envPocketOpen = !envPocketOpen;
    arrow.textContent = envPocketOpen ? '›' : '‹';
    arrow.setAttribute('aria-expanded', String(envPocketOpen));
    arrow.setAttribute('aria-label', envPocketOpen ? 'إغلاق الظروف المحفوظة' : 'فتح الظروف المحفوظة');
    itemsEl.inert = !envPocketOpen;
    itemsEl.style.maxHeight = envPocketOpen ? (envPocketItems.length * 52 + 16) + 'px' : '0';
    itemsEl.classList.toggle('open', envPocketOpen);
  };
  pocket.appendChild(arrow);

  const itemsEl = document.createElement('div');
  itemsEl.id = 'env-pocket-items';
  itemsEl.className = 'env-pocket-items';
  itemsEl.inert = !envPocketOpen;
  pocket.appendChild(itemsEl);

  envPocketItems.forEach(function(pItem) {
    const mini = document.createElement('button');
    mini.type = 'button';
    mini.className = 'env-pocket-item';
    mini.setAttribute('aria-label', 'افتح ' + (pItem.type === 'poem' ? pItem.title : 'ومضة من الطريق'));
    mini.title = pItem.type === 'poem' ? pItem.title : 'من الطريق';
    mini.innerHTML = '<div class="env-pocket-body"><div class="env-pocket-flap"></div><div class="env-pocket-icon">' + envIcon(pItem) + '</div></div>';
    mini.addEventListener('click', function() {
      if (envAnimating) return;
      envChosenIdx = -2;
      document.getElementById('env-stage').innerHTML = '';
      document.getElementById('env-tagline').classList.remove('show');
      showEnvContent(pItem);
    });
    itemsEl.appendChild(mini);
  });

  pocket.style.display = 'flex';
  requestAnimationFrame(function() { pocket.classList.add('visible'); });

  if (withGlow) {
    setTimeout(function() {
      /* فتح الجيب تلقائياً */
      envPocketOpen = true;
      arrow.textContent = '›';
      arrow.setAttribute('aria-expanded', 'true');
      arrow.setAttribute('aria-label', 'إغلاق الظروف المحفوظة');
      itemsEl.inert = false;
      itemsEl.style.maxHeight = (envPocketItems.length * 52 + 16) + 'px';
      itemsEl.classList.add('open');
      /* glow على آخر ظرف */
      setTimeout(function() {
        const minis = itemsEl.querySelectorAll('.env-pocket-item');
        const last  = minis[minis.length - 1];
        if (!last) return;
        last.classList.add('glow');
        setTimeout(function() { last.classList.remove('glow'); }, 1400);
      }, 300);
    }, 450);
  }
}

let envReturnFocus = null;

function openEnvScreen() {
  if (envAnimating) return;
  const screen  = document.getElementById('env-screen');
  envReturnFocus = document.activeElement;
  screen.setAttribute('aria-hidden', 'false');
  screen.setAttribute('role', 'dialog');
  screen.setAttribute('aria-modal', 'true');
  const instant = !envFirstOpen;

  buildEnvSession();
  buildEnvelopes(instant);
  screen.classList.add('open');
  document.body.style.overflow = 'hidden';
  const closeButton = document.getElementById('env-close');
  if (closeButton) requestAnimationFrame(() => closeButton.focus());

  if (envFirstOpen) envFirstOpen = false;

  /* الجيب */
  const pocket = document.getElementById('env-pocket');
  if (pocket) {
    if (envPocketItems.length) {
      pocket.style.display = 'flex';
      requestAnimationFrame(function() { pocket.classList.add('visible'); });
    } else {
      pocket.style.display = 'none';
      pocket.classList.remove('visible');
    }
  }

  /* instant — tagline يظهر بسرعة */
  if (instant) {
    setTimeout(function() {
      document.getElementById('env-tagline').classList.add('show');
    }, 300);
  }
}

function closeEnvScreen() {
  if (envAnimating) return;
  const screen     = document.getElementById('env-screen');
  const tagline    = document.getElementById('env-tagline');
  const envContent = document.getElementById('env-content');
  if (envChosenIdx >= 0) {
    collapseEnvelope(envChosenIdx, function() { exitEnvelopes(screen, tagline, envContent); });
  } else {
    exitEnvelopes(screen, tagline, envContent);
  }
}

function exitEnvelopes(screen, tagline, envContent) {
  envAnimating = true;
  tagline.classList.remove('show', 'hide');
  envContent.classList.remove('show');
  envContent.setAttribute('aria-hidden', 'true');

  const fixedEnv = screen.querySelector('.env-envelope[style*="position: fixed"], .env-envelope[style*="position:fixed"]');
  if (fixedEnv) fixedEnv.style.opacity = '0';

  const envelopes = screen.querySelectorAll('.env-envelope:not([style*="position: fixed"]):not([style*="position:fixed"])');
  envelopes.forEach(function(el, i) {
    const idx = parseInt(el.dataset.idx);
    const dir = ENV_DIRECTIONS[idx];
    setTimeout(function() {
      el.style.transition = 'transform 1s cubic-bezier(.4,0,.6,1), opacity .7s ease';
      el.style.transform  = dir.from;
      el.style.opacity    = '0';
    }, i * 150);
  });

  const delay = Math.max(envelopes.length, 1) * 150 + 1000;
  setTimeout(function() {
    screen.classList.remove('open');
    screen.setAttribute('aria-hidden', 'true');
    screen.removeAttribute('aria-modal');
    document.body.style.overflow = '';
    envAnimating = false;
    envChosenIdx = -1;
    if (envReturnFocus && typeof envReturnFocus.focus === 'function' && envReturnFocus.getClientRects().length) {
      envReturnFocus.focus();
    } else {
      const activePage = document.querySelector('.page.active[role="main"]');
      if (activePage) activePage.focus();
    }
    envReturnFocus = null;
  }, delay);
}

function onEnvAgain() {
  if (envAnimating) return;
  envAnimating = true;
  const envContent = document.getElementById('env-content');
  const tagline    = document.getElementById('env-tagline');
  const stage      = document.getElementById('env-stage');

  envContent.classList.remove('show');
  envContent.setAttribute('aria-hidden', 'true');

  /* كل الظروف تختفي */
  stage.querySelectorAll('.env-envelope').forEach(function(el) {
    el.style.transition = 'opacity .3s ease';
    el.style.opacity    = '0';
  });

  /* الظرف المختار للجيب */
  if (envChosenIdx >= 0 && envSessionItems[envChosenIdx]) {
    envPocketItems.push(envSessionItems[envChosenIdx]);
    renderEnvPocket(true);
  }

  /* ظروف جديدة بـ fade */
  setTimeout(function() {
    if (envOpenedSet.size >= 7) buildEnvSession();
    buildEnvelopes(false);
    envChosenIdx = -1;
    tagline.classList.remove('hide');
    envAnimating = false;
    const firstEnvelope = stage.querySelector('.env-envelope:not([disabled])');
    if (firstEnvelope) firstEnvelope.focus();
  }, 480);
}

/* backwards compat — لو في كود تاني بيستدعي openDiscover */
function openDiscover()  { openEnvScreen(); }
function closeDiscover() { closeEnvScreen(); }

document.addEventListener('keydown', function(e) {
  const screen = document.getElementById('env-screen');
  if (!screen || !screen.classList.contains('open')) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeEnvScreen();
    return;
  }
  if (e.key !== 'Tab') return;
  const focusable = Array.from(screen.querySelectorAll(
    'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]'));
  if (!focusable.length) return;
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && (document.activeElement === first || !screen.contains(document.activeElement))) {
    e.preventDefault(); last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault(); first.focus();
  }
});
  
/* ═══════════════════════════════════════════════
   TELEGRAM-STYLE CANVAS PARTICLE SYSTEM
   Physics loop: velocity + gravity + friction + glow
═══════════════════════════════════════════════ */
(function() {

  /* ── canvas setup ── */
  var cvs = document.createElement('canvas');
  cvs.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1000;';
  document.body.appendChild(cvs);
  var ctx = cvs.getContext('2d');
  var W, H;
  function resize() {
    W = cvs.width  = window.innerWidth;
    H = cvs.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* ── particle pool ── */
  var particles = [];

  /* ── RAF loop ── */
  var running = false;
  function loop() {
    ctx.clearRect(0, 0, W, H);
    var alive = false;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (p.life <= 0) continue;
      alive = true;

      /* physics */
      p.vx *= p.friction;
      p.vy *= p.friction;
      p.vy += p.gravity;
      p.x  += p.vx;
      p.y  += p.vy;
      p.life -= p.decay;
      p.size *= 0.992;

      var a = Math.max(0, p.life);

      /* glow pass */
      ctx.save();
      ctx.globalAlpha = a * 0.35;
      ctx.shadowBlur  = 8;
      ctx.shadowColor = p.glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = p.glow;
      ctx.fill();
      ctx.restore();

      /* core dot */
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      if (p.round) {
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillRect(-p.size, -p.size * 0.4, p.size * 2, p.size * 0.8);
        ctx.restore();
      }
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }

    if (alive) {
      requestAnimationFrame(loop);
    } else {
      running = false;
      ctx.clearRect(0, 0, W, H);
    }
  }

  /* ── burst — Telegram star-reaction style ── */
  window.tgBurst = function(x, y, count, big) {
    var palette = burstPalette;
    count = count || 38;
    for (var i = 0; i < count; i++) {
      var col = palette[Math.floor(Math.random() * palette.length)];
      var angle  = (Math.PI * 2 * i / count) + (Math.random() - 0.5) * 0.5;
      var speed  = big
        ? (3.5 + Math.random() * 5.5)
        : (1.8 + Math.random() * 3.2);
      var sz     = big
        ? (1.4 + Math.random() * 2.8)
        : (0.9 + Math.random() * 1.8);
      particles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (big ? 0.6 : 0.2),
        size:    sz,
        color:   col.c,
        glow:    col.g,
        life:    0.72 + Math.random() * 0.28,
        decay:   big ? (0.016 + Math.random() * 0.012) : (0.022 + Math.random() * 0.016),
        friction: 0.955,
        gravity:  big ? 0.055 : 0.028,
        round:   Math.random() > 0.35,
        angle:   Math.random() * Math.PI,
      });
    }
    if (!running) { running = true; requestAnimationFrame(loop); }
  };

})();


/* ─────────────────────────────────────────
   CHARACTER PHYSICS DISSOLVE  (Telegram-style)
   Each character flies off independently with
   velocity · gravity · rotation · fade
   + canvas sparkles per char
───────────────────────────────────────── */
function tgDissolveText(el, onDone) {
  const text=el.textContent.trim();
  if(!text){if(onDone)onDone();return;}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    el.style.opacity='0';if(onDone)onDone();return;
  }
  // Shape the complete Arabic word in a single draw. Never replace the DOM
  // word with character spans, which changes contextual forms and ligatures.
  const r=el.getBoundingClientRect(),cs=getComputedStyle(el),scale=2,pad=8;
  const source=document.createElement('canvas');
  source.width=Math.ceil((r.width+pad*2)*scale);source.height=Math.ceil((r.height+pad*2)*scale);
  const sx=source.getContext('2d');sx.scale(scale,scale);sx.font=cs.font;
  sx.fillStyle=cs.color;sx.textAlign='center';sx.textBaseline='middle';sx.direction='rtl';
  if('letterSpacing' in sx)sx.letterSpacing=cs.letterSpacing;
  sx.fillText(text,r.width/2+pad,r.height/2+pad);
  const pixels=sx.getImageData(0,0,source.width,source.height).data,dust=[];
  for(let y=0;y<source.height;y+=2)for(let x=0;x<source.width;x+=2){
    const a=pixels[(y*source.width+x)*4+3];if(a<20)continue;
    dust.push({x:x/scale,y:y/scale,a:a/255,delay:(1-x/source.width)*.32+Math.random()*.08,dx:(Math.random()-.35)*32,dy:-15-Math.random()*30});
  }
  const canvas=document.createElement('canvas');canvas.className='word-snap-dust';canvas.setAttribute('aria-hidden','true');
  canvas.width=Math.ceil((r.width+100)*scale);canvas.height=Math.ceil((r.height+130)*scale);
  canvas.style.cssText=`position:fixed;left:${r.left-50}px;top:${r.top-90}px;width:${r.width+100}px;height:${r.height+130}px;pointer-events:none;z-index:1001;`;
  document.body.appendChild(canvas);const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
  const start=performance.now();let done=false;
  function finish(){if(done)return;done=true;canvas.remove();if(onDone)onDone();}
  function frame(now){
    if(!canvas.isConnected){finish();return;}
    const t=(now-start)/1000,lift=Math.min(1,t/.9)*18;
    ctx.clearRect(0,0,canvas.width/scale,canvas.height/scale);ctx.fillStyle=cs.color;
    for(const q of dust){const v=Math.max(0,Math.min(1,(t-.15-q.delay)/.7));ctx.globalAlpha=q.a*(1-v);ctx.fillRect(q.x+50-pad+q.dx*v,q.y+90-pad-lift+q.dy*v,1,1);}
    if(t<1.25)requestAnimationFrame(frame);else finish();
  }
  frame(start);el.style.opacity='0';
}


/* ─────────────────────────────────────────
   SUBTITLE CYCLING
───────────────────────────────────────── */
var _snapIdx=0,snapCycleToken=0,snapCycleTimer=null,snapCycleStarted=false;
function stopSnapCycle(){
  snapCycleToken++;clearTimeout(snapCycleTimer);snapCycleTimer=null;
  document.querySelectorAll('.word-snap-dust').forEach(c=>c.remove());
  const el=document.getElementById('snap-sub-text');if(el)el.style.opacity='0';
}
function startSnapCycle(){
  stopSnapCycle();snapCycleStarted=true;_snapIdx=0;
  snapCycleSuspended=!snapHeroVisible();
  _runSnapStep(snapCycleToken);
}
function snapHeroVisible(){
  const hero=document.getElementById('question-journey');
  if(!hero||!document.getElementById('page-home').classList.contains('active'))return false;
  const r=hero.getBoundingClientRect();
  return r.top>-(hero.offsetHeight-innerHeight)*.18;
}
function syncSnapVisibility(){
  if(!snapCycleStarted)return;
  if(!snapHeroVisible()){if(!snapCycleSuspended){snapCycleSuspended=true;stopSnapCycle();}}
  else if(snapCycleSuspended){snapCycleSuspended=false;startSnapCycle();}
}
var snapCycleSuspended=false;
addEventListener('scroll',syncSnapVisibility,{passive:true});
addEventListener('resize',syncSnapVisibility,{passive:true});
function _runSnapStep(token){
  const valid=()=>token===snapCycleToken&&snapHeroVisible();
  const el=document.getElementById('snap-sub-text');if(!el||!valid())return;
  el.textContent=_snapTexts[_snapIdx++%_snapTexts.length];
  el.style.transition='none';el.style.opacity='0';el.style.transform='translateY(9px)';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!valid())return;
    el.style.transition='opacity .4s cubic-bezier(.16,1,.3,1), transform .48s cubic-bezier(.16,1,.3,1)';
    el.style.opacity='1';el.style.transform='translateY(0)';
    snapCycleTimer=setTimeout(()=>{
      if(!valid())return;
      tgDissolveText(el,()=>{
        if(!valid())return;
        el.style.opacity='0';el.style.transform='translateY(9px)';
        snapCycleTimer=setTimeout(()=>_runSnapStep(token),120);
      });
    },3800);
  }));
}

/* button entrance — single big burst centered on button */
window._btnBurst = function() {
  var btn = document.getElementById('glass-disc-btn');
  if (!btn) return;
  var r = btn.getBoundingClientRect();
  tgBurst(r.left + r.width / 2, r.top + r.height / 2, 52, true);
};

initPaintings();
// index.html loads app.js after the flash-card markup, so bind it immediately.
initFlash();
setNav('home');
initReveals();
const replayIntroBtn = document.getElementById('replay-intro');
if (replayIntroBtn) replayIntroBtn.addEventListener('click', () => {
  try { sessionStorage.setItem('ilayna-intro-force', '1'); } catch (e) {}
  window.location.href = window.location.pathname;
});
if (pageFromHash() === 'home') runIntro();
else finishHeroEntrance();
const initialPage = pageFromHash();
if (initialPage !== 'home') goTo(initialPage, { updateHistory: false, immediate: true });
else if (!window.location.hash) window.history.replaceState({ page: 'home', scrollY: 0 }, '', '#/home');
setFlashPageActive(initialPage === 'home');
history.replaceState({ ...(history.state || {}), page: initialPage, scrollY: window.scrollY }, '', location.href);

/* ── نسب المؤلف عند النسخ ── */
document.addEventListener('copy', function(e) {
  var sel = window.getSelection();
  if (!sel || sel.isCollapsed) return;
  var text = sel.toString();
  if (!text.trim()) return;
  e.clipboardData.setData('text/plain', text + '\n— محمد السيد');
  e.preventDefault();
});

/* ── نسخ نص الومضة ── */
function copyFlashText() {
  var el  = document.getElementById('flash-text');
  var btn = document.querySelector('.flash-copy');
  if (!el || !btn) return;

  var text = el.innerText.trim() + '\n— محمد السيد';

  var svgCopy = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  var svgDone = '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>';

  function onCopied() {
    btn.classList.add('copied');
    btn.innerHTML = svgDone;
    setTimeout(function() {
      btn.classList.remove('copied');
      btn.innerHTML = svgCopy;
    }, 2200);
  }

  function fallbackCopy() {
    try {
      var t = document.createElement('textarea');
      t.value = text;
      t.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
      document.body.appendChild(t);
      t.focus();
      t.select();
      document.execCommand('copy');
      t.remove();
      onCopied();
    } catch(e) {}
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onCopied, fallbackCopy);
  } else {
    fallbackCopy();
  }
}

/* ── cards entrance ready ── */

/* ════════════════════════════════════════════════════════
   QMARK LIVING LAYER — السؤال الكبير ككائن حي هادئ
   ──────────────────────────────────────────────────────
   حركة شبه غير مرئية: تتبع خفيف جداً للماوس (parallax)،
   واستجابة بطيئة جداً لتوقف الزائر دون حركة. لا تعمل على
   الموبايل، وتُعطَّل تماماً إذا فضّل الزائر تقليل الحركة.
   ════════════════════════════════════════════════════════ */
(function () {
  try {
    const qmark = document.querySelector('.h-qmark');
    if (!qmark) return;
    if (window.matchMedia('(max-width: 1099px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none)').matches) return;

    let qx = 0, qy = 0;       // الموضع الحالي (مُلَطَّف)
    let tx = 0, ty = 0;       // الموضع المستهدف (من الماوس)
    let idleTimer = null;
    let idleDepth = 0;        // يزيد كل ما الزائر فضل واقف بدون حركة

    window.addEventListener('mousemove', (e) => {
      // تتبّع خفيف جداً — أقصى إزاحة لا تتجاوز ٨px تقريباً
      const nx = (e.clientX / window.innerWidth  - 0.5);
      const ny = (e.clientY / window.innerHeight - 0.5);
      tx = nx * 10;
      ty = ny * 8;

      idleDepth = 0;
      clearTimeout(idleTimer);
      // لو الزائر وقف بدون حركة لفترة، السؤال "يلاحظ" ذلك
      // بانكماش/تمدد شبه غير محسوس — جزء يختفي ثم يعود بهدوء
      idleTimer = setTimeout(() => { idleDepth = 1; }, 3200);
    }, { passive: true });

    function loop() {
      qx += (tx - qx) * 0.02;
      qy += (ty - qy) * 0.02;
      const t = Date.now() / 1000;
      // تنفّس بطيء جداً (دورة ~26 ثانية) + استجابة خفيفة جداً للتوقف
      const breathe = Math.sin(t * (2 * Math.PI / 26)) * 0.012;
      const idleNudge = idleDepth ? Math.sin(t / 7) * 0.006 : 0;
      const scale = 1 + breathe + idleNudge;
      const opacity = 0.12 + breathe * 0.6;
      qmark.style.transform = `translate(${qx.toFixed(2)}px, ${qy.toFixed(2)}px) scale(${scale.toFixed(4)})`;
      qmark.style.opacity = opacity.toFixed(4);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  } catch (e) { /* فشل صامت — السؤال يبقى ثابتاً بحركة التنفس الأساسية فقط */ }
})();
