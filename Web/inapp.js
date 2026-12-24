/* מוזרק לכל דף של hakelim.com בתוך האפליקציה, לפני שהדף רץ. */
(function () {
  if (window.top !== window || window.__inapp) return;
  window.__inapp = 1;
  try { sessionStorage.setItem('kelim-in-app', '1'); } catch (e) {}

  function b64(blob) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(',')[1] || ''); };
      r.onerror = no;
      r.readAsDataURL(blob);
    });
  }
  // שיתוף קובץ (תמונת ההזמנה) – WebView לא תומך, מעבירים למעטפת
  navigator.canShare = function (d) { return !!(d && d.files && d.files.length); };
  navigator.share = function (d) {
    var f = d && d.files && d.files[0];
    if (!f) return Promise.reject(new Error('no file'));
    return b64(f).then(function (x) { window.HakelimApp.share(f.name, f.type || 'application/octet-stream', x, d.text || ''); });
  };
  // בחירה מאנשי הקשר – WebView לא תומך, בורר המערכת של הטלפון
  window.ContactsManager = window.ContactsManager || function () {};
  Object.defineProperty(navigator, 'contacts', { configurable: true, value: { select: function () {
    return new Promise(function (ok) { window.__picked = ok; window.HakelimApp.pickContacts(); });
  } } });
  // הורדות (blob/data) – שמירה בטלפון
  var blobs = {}, make = URL.createObjectURL;
  URL.createObjectURL = function (b) { var u = make.call(URL, b); blobs[u] = b; return u; };
  function grab(a) {
    var href = a.href || '';
    if (!a.hasAttribute('download') || !/^(blob|data):/.test(href)) return false;
    var name = a.getAttribute('download') || 'file';
    (blobs[href] ? Promise.resolve(blobs[href]) : fetch(href).then(function (r) { return r.blob(); })).then(function (b) {
      return b64(b).then(function (x) { window.HakelimApp.save(name, (b.type || 'application/octet-stream').split(';')[0], x); });
    });
    return true;
  }
  var click = HTMLAnchorElement.prototype.click, dispatch = HTMLAnchorElement.prototype.dispatchEvent;
  HTMLAnchorElement.prototype.click = function () { if (!grab(this)) click.call(this); };
  HTMLAnchorElement.prototype.dispatchEvent = function (e) { return e && e.type === 'click' && grab(this) ? true : dispatch.call(this, e); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[download]');
    if (a && grab(a)) e.preventDefault();
  }, true);

  // מראה של אפליקציה: בלי תפריט האתר, קידום ותוכן לגוגל; סרגל תחתון משלנו
  var hide = '.topbar,.crumbs,.hk-lang,.al-more,.dv-sec,.rel,.rel-sec,.tnav,.flw,.fb,.site-foot,.kurs-band,.founder-band,.hk-bnav,' +
    '.seo-txt,.seo-faq,.eh-text,.eh-faq,.yte-sec,.no-app,.k-favtop,.lead-form,.eh-soft,#eh-soft,#install-bar,[data-install-wrap],a[href*="/shutafim"],a[href*="/hakdasha"]';
  hide += ',.skip,#hk-search,.hk-search,.chesed,#main>section,#main>aside,#main>nav,.k-hero>:not(h1)';
  var css = hide.split(',').map(function (x) { return 'html body ' + x; }).join(',') + '{display:none!important}';
  // מראה אפליקציה בצבעי האפליקציה: כותרת, כרטיסים, כפתורים, שדות וסרגל תחתון
  var B = 'html body ';
  function r(sel, decl) { css += sel.split(',').map(function (x) { return B + x.trim(); }).join(',') + '{' + decl + '}'; }
  css += 'html,html body{background:#fbf1f7!important}html body{padding-bottom:88px!important}';
  r('.k-hero', 'background:linear-gradient(150deg,#7a1a62,#43082f)!important;border-radius:0 0 28px 28px!important;padding:16px 16px 18px!important;min-height:0!important;margin:0 0 14px!important;box-shadow:0 8px 20px rgba(67,8,47,.25)!important;text-align:center');
  r('.k-hero h1', 'color:#fff!important;font-size:23px!important;margin:0!important;text-shadow:none!important;-webkit-text-fill-color:#fff');
  r('.panel', 'background:#fff!important;border:1px solid #ecd3e3!important;border-radius:22px!important;box-shadow:0 5px 0 rgba(122,26,98,.10),0 12px 26px rgba(122,26,98,.08)!important;padding:18px 15px!important');
  r('.panel h2,.eh-form legend,.eh-wrap h2,.eh-wrap h3', 'color:#7a1a62!important;font-weight:800');
  r('.btn', 'border-radius:16px!important;min-height:50px;font-weight:800!important;transition:transform .12s,box-shadow .12s');
  r('.btn-gold', 'background:linear-gradient(135deg,#ff8a1f,#f76707)!important;color:#1a0d00!important;border:0!important;box-shadow:0 4px 0 #b4470a!important');
  r('.btn-line', 'background:#fff!important;color:#7a1a62!important;border:2px solid #7a1a62!important');
  r('.btn.eh-danger', 'color:#b91c1c!important;border-color:#b91c1c!important');
  r('.btn:active', 'transform:translateY(3px);box-shadow:none!important');
  r('.field input,.field select,.field textarea,#g-paste', 'background:#fff!important;color:#0f172a!important;border:2px solid #dbb8d0!important;border-radius:14px!important;min-height:50px');
  r('.field input:focus,.field select:focus,.field textarea:focus', 'border-color:#7a1a62!important;box-shadow:0 0 0 4px rgba(122,26,98,.18)!important;outline:none!important');
  r('.eh-kinds span', 'background:#fff!important;color:#3a0b2e!important;border:2px solid #dbb8d0!important;min-height:44px;display:inline-flex;align-items:center;font-weight:700;transition:transform .15s');
  r('.eh-kinds input:checked+span', 'background:#7a1a62!important;border-color:#7a1a62!important;color:#fff!important;transform:scale(1.06)');
  r('.eh-stats .stat', 'border-radius:18px!important;box-shadow:0 4px 0 rgba(122,26,98,.12)');
  css += '@keyframes apin{from{opacity:0;transform:translateY(18px)}}';
  r('.panel,.eh-poster-box,.eh-preview', 'animation:apin .45s ease-out both');
  css += '#appnav{position:fixed;bottom:0;left:0;right:0;z-index:2147483000;display:flex;direction:rtl;gap:6px;padding:7px 8px calc(7px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #ecd3e3;box-shadow:0 -6px 18px rgba(67,8,47,.14)}' +
    '#appnav a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:56px;border-radius:18px;color:#6b4a61!important;font:800 13.5px system-ui,sans-serif;text-decoration:none}' +
    '#appnav a b{font-size:21px;line-height:26px}' +
    '#appnav a.on{background:#7a1a62;color:#fff!important}@media print{#appnav{display:none}}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';
  function ready() {
    if (location.pathname.indexOf('/app-home/') === 0) return;
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    if (location.pathname.indexOf('/ishurim/a/') >= 0) return;
    var n = document.createElement('nav'); n.id = 'appnav';
    [['בית', '/app-home/', '🏠'], ['הזמנה', '/kelim/eruim/hazmana/', '💌'], ['מוזמנים', '/kelim/eruim/ishurim/', '✅']].forEach(function (x) {
      var a = document.createElement('a'); var i = document.createElement('b'); i.textContent = x[2]; i.setAttribute('aria-hidden', 'true'); a.appendChild(i); a.appendChild(document.createTextNode(x[0])); a.href = 'https://hakelim.com' + x[1];
      if (location.pathname === x[1]) a.className = 'on';
      n.appendChild(a);
    });
    document.body.appendChild(n);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
