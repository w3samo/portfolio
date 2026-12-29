(function(){
  var lang = 'en';
  var arBtn = document.getElementById('langAr');
  var enBtn = document.getElementById('langEn');
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2800);
  }

  function setLang(next){
    lang = next;
    var isAr = lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.title = isAr
      ? (document.documentElement.getAttribute('data-title-ar') || 'وسام عوكل — مطوّر Full-Stack · أنظمة بيانات')
      : (document.documentElement.getAttribute('data-title-en') || 'Wesam Oukal (وسام عوكل) — Full-Stack Developer · Data Systems');
    arBtn.setAttribute('aria-pressed', String(isAr));
    enBtn.setAttribute('aria-pressed', String(!isAr));
    var nodes = document.querySelectorAll('[data-ar]');
    for (var i = 0; i < nodes.length; i++){
      var val = nodes[i].getAttribute(isAr ? 'data-ar' : 'data-en');
      if (val !== null) nodes[i].innerHTML = val;
    }
    var fields = document.querySelectorAll('[data-ar-ph]');
    for (var j = 0; j < fields.length; j++){
      var ph = fields[j].getAttribute(isAr ? 'data-ar-ph' : 'data-en-ph');
      if (ph !== null) fields[j].setAttribute('placeholder', ph);
    }
    var imgs = document.querySelectorAll('[data-ar-alt]');
    for (var k = 0; k < imgs.length; k++){
      var alt = imgs[k].getAttribute(isAr ? 'data-ar-alt' : 'data-en-alt');
      if (alt !== null) imgs[k].setAttribute('alt', alt);
    }
  }
  function chooseLang(next){
    setLang(next);
    try { localStorage.setItem('wesam-lang', next); } catch(e){}
    var url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState(null, '', url);
  }
  arBtn.addEventListener('click', function(){ chooseLang('ar'); });
  enBtn.addEventListener('click', function(){ chooseLang('en'); });
  var initialLang = new URLSearchParams(window.location.search).get('lang');
  if (!initialLang) { try { initialLang = localStorage.getItem('wesam-lang'); } catch(e){} }
  if (initialLang === 'ar') setLang('ar');

  /* Dark mode */
  var themeBtn=document.getElementById('themeBtn');
  function syncTheme(){
    var dark=document.documentElement.dataset.theme==='dark';
    themeBtn.textContent=dark?'☀':'☾';
    themeBtn.setAttribute('aria-pressed',String(dark));
  }
  themeBtn.addEventListener('click',function(){
    var dark=document.documentElement.dataset.theme==='dark';
    if(dark){delete document.documentElement.dataset.theme;}else{document.documentElement.dataset.theme='dark';}
    try{localStorage.setItem('wesam-theme',dark?'light':'dark');}catch(e){}
    syncTheme();
  });
  syncTheme();

  /* Mobile menu */
  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  menuBtn.addEventListener('click', function(){
    var open = mobileMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')){
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus();
    }
  });
  document.addEventListener('click', function(e){
    if (mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && !menuBtn.contains(e.target)){
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  mobileMenu.addEventListener('click', function(e){
    if (e.target.closest('a')){
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* Header shadow on scroll */
  var header = document.getElementById('siteHeader');
  function onScroll(){ header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Project filters */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('[data-cat]');
  var conceptIntro = document.getElementById('conceptIntro');
  var nextCard = document.getElementById('nextCard');
  filterBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function(b){ b.setAttribute('aria-pressed', String(b === btn)); });
      var anyConcept = false;
      cards.forEach(function(card){
        var cats = (card.getAttribute('data-cat') || '').split(' ');
        var show = f === 'all' || cats.indexOf(f) !== -1;
        card.hidden = !show;
        if (show && cats.indexOf('concept') !== -1) anyConcept = true;
        if (show) card.classList.add('in');
      });
      if (conceptIntro) conceptIntro.style.display = anyConcept ? '' : 'none';
      if (nextCard) nextCard.hidden = f !== 'all';
      if (f === 'all' && nextCard) nextCard.classList.add('in');
    });
  });

  /* Copy email */
  var copyEmailBtn = document.getElementById('copyEmail');
  if (copyEmailBtn) copyEmailBtn.addEventListener('click', function(){
    var text = 'obwesam02@gmail.com';
    function done(){ showToast(lang === 'ar' ? 'تم نسخ البريد الإلكتروني' : 'Email copied to clipboard'); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); }
      catch(e){ showToast(text); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
  });

  /* Contact form -> mailto */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    var name = document.getElementById('fName').value.trim();
    var email = document.getElementById('fEmail').value.trim();
    var msg = document.getElementById('fMsg').value.trim();
    if (!name || !email || !msg || email.indexOf('@') === -1){
      showToast(lang === 'ar'
        ? 'يرجى تعبئة الاسم والبريد والرسالة'
        : 'Please fill in your name, email and message');
      return;
    }
    var subject = (lang === 'ar' ? 'مشروع جديد من ' : 'New project inquiry from ') + name;
    var body = msg + '\n\n—\n' + name + '\n' + email;
    var a = document.createElement('a');
    a.href = 'mailto:obwesam02@gmail.com'
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(lang === 'ar' ? 'يُفتح تطبيق البريد لديك…' : 'Opening your email app…');
  });

  /* Scroll reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* Active nav link */
  var navLinks = document.querySelectorAll('nav.links a');
  if ('IntersectionObserver' in window){
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){
          navLinks.forEach(function(a){
            a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-38% 0px -55% 0px' });
    ['work','services','process','skills','about','contact'].forEach(function(id){
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  document.getElementById('year').textContent = String(new Date().getFullYear());
  if (initialLang !== 'ar') setLang('en');

  /* Screenshot lightbox */
  var lb=document.getElementById('lightbox'),lbImg=document.getElementById('lbImg'),lbCap=document.getElementById('lbCap');
  var shots=Array.prototype.slice.call(document.querySelectorAll('.shot-strip a'));
  var lbIndex=0;
  function showShot(i){
    lbIndex=(i+shots.length)%shots.length;
    lbImg.src=shots[lbIndex].getAttribute('href');
    lbCap.textContent=shots[lbIndex].textContent.trim();
  }
  shots.forEach(function(a,i){
    a.addEventListener('click',function(e){e.preventDefault();lb.hidden=false;showShot(i);document.getElementById('lbClose').focus();});
  });
  function closeLb(){lb.hidden=true;}
  var lbClose=document.getElementById('lbClose'); if(lbClose) lbClose.addEventListener('click',closeLb);
  var lbPrev=document.getElementById('lbPrev'); if(lbPrev) lbPrev.addEventListener('click',function(){showShot(lbIndex-1);});
  var lbNext=document.getElementById('lbNext'); if(lbNext) lbNext.addEventListener('click',function(){showShot(lbIndex+1);});
  if(lb) lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});
  document.addEventListener('keydown',function(e){
    if(!lb || lb.hidden)return;
    if(e.key==='Escape')closeLb();
    if(e.key==='ArrowLeft')showShot(lbIndex-1);
    if(e.key==='ArrowRight')showShot(lbIndex+1);
  });
})();

/* Client reviews: auto-scroll with user control (drag, swipe, buttons) */
(function () {
  var box = document.getElementById('reviewsMarquee');
  if (!box) return;
  var track = box.querySelector('.reviews-track');
  var paused = false, resumeTimer = null, dragging = false, startX = 0, startScroll = 0, moved = false;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function half() { return track.scrollWidth / 2; }
  function wrap() {
    var h = half();
    if (box.scrollLeft >= h) box.scrollLeft -= h;
    if (box.scrollLeft < 0) box.scrollLeft += h;
  }
  function pause(ms) {
    paused = true;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(function () { paused = false; }, ms || 4000);
  }
  if (!reduced) {
    (function step() {
      if (!paused && !dragging) { box.scrollLeft += 0.6; wrap(); }
      requestAnimationFrame(step);
    })();
  }
  box.addEventListener('pointerdown', function (e) {
    dragging = true; moved = false; startX = e.clientX; startScroll = box.scrollLeft;
    box.classList.add('dragging'); pause(6000);
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX;
    if (Math.abs(dx) > 3) moved = true;
    box.scrollLeft = startScroll - dx; wrap();
  });
  window.addEventListener('pointerup', function () {
    dragging = false; box.classList.remove('dragging'); pause(4000);
  });
  box.addEventListener('wheel', function () { pause(4000); }, { passive: true });
  box.addEventListener('touchstart', function () { pause(6000); }, { passive: true });
  box.addEventListener('mouseenter', function () { paused = true; });
  box.addEventListener('mouseleave', function () { pause(1500); });
  box.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);

  function jump(dir) {
    pause(6000);
    box.scrollBy({ left: dir * 450, behavior: 'smooth' });
    setTimeout(wrap, 650);
  }
  var prev = document.getElementById('reviewsPrev');
  var next = document.getElementById('reviewsNext');
  if (prev) prev.addEventListener('click', function () { jump(-1); });
  if (next) next.addEventListener('click', function () { jump(1); });
})();
