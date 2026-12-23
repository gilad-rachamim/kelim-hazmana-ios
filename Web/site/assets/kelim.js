// הכלים של גילעד רחמים – משותף לכל הדפים: אפליקציה לטלפון (PWA), טפסים, תמיכה ושיתוף.
(function () {
  'use strict';
  var body = document.body, site = body.getAttribute('data-site') || 'kelim', home = body.getAttribute('data-home') || '/kelim/';
  function ev(name, params) { if (window.gtag) window.gtag('event', name, Object.assign({ site: site, page: location.pathname }, params || {})); }
  window.kelimEv = ev;
  // כל כלי קורא לזה כשהשימוש הצליח (חישוב, תמלול...). אירוע אחד: tool_use{site,tool}
  window.toolUsed = function (tool, extra) {
    ev('tool_use', Object.assign({ tool: tool || body.getAttribute('data-tool') || '' }, extra || {}));
    // קמפיין העסקים (24.11.2026): שימוש מוצלח בכלי של /esek/ = ליד במטא; רק פעולות שמסיימות משהו, לא רעש
    try {
      var a = extra && extra.action, t = tool || '';
      if (window.fbq && site === 'esek' && /^esek_/.test(t)) {
        window.fbq('trackCustom', 'EsekToolUse', { tool: t, action: a || '' });
        if (/^(create|calc|print_sign|print|wa)$/.test(a || '')) window.fbq('track', 'Lead', { content_name: t });
      }
    } catch (e) {}
  };
  // לחיצה על ההצעה הממותגת: כוונת קנייה (מטא InitiateCheckout + אירוע GA4)
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href*="/kelim/bniyat-machshevon"],a[href*="/kelim/hatmaat-machshevon"]');
    if (!l) return;
    ev('brand_offer_click', { href: l.getAttribute('href'), from: location.pathname });
    try { if (window.fbq) window.fbq('track', 'InitiateCheckout', { content_name: 'brand-offer', currency: 'ILS' }); } catch (x) {}
  }, true);

  // ---------- אפליקציה לטלפון ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register(home + 'sw.js', { scope: home }).catch(function () {});
  }
  var deferred = null, bar = document.getElementById('install-bar');
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var closed = false, visits = 1;
  try { closed = Date.now() - (+localStorage.getItem('kelim-install-closed-at') || 0) < 14 * 864e5; } catch (e) {}
  try { visits = (+localStorage.getItem('kelim-visits') || 0) + 1; localStorage.setItem('kelim-visits', visits); } catch (e) {}
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function showInstall() {
    document.querySelectorAll('[data-install-wrap]').forEach(function (w) { w.hidden = false; });
    if (bar && !closed && visits >= 2) bar.hidden = false; // בביקור הראשון לא מקפיצים פס
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showInstall(); });
  if (ios && !standalone) {
    document.querySelectorAll('[data-install-wrap]').forEach(function (w) { w.hidden = false; });
    if (bar && !closed && visits >= 2) {
      var it = bar.querySelector('[data-install-text]'), ib = bar.querySelector('[data-install]');
      if (it) it.innerHTML = '📲 באייפון: לוחצים על כפתור השיתוף <b>⬆︎</b> למטה, ואז "הוספה למסך הבית". מעכשיו הכלים נפתחים בלחיצה, כמו אפליקציה.';
      if (ib) ib.style.display = 'none';
      bar.hidden = false; ev('tool_install', { how: 'ios_bar' });
    }
  }
  window.addEventListener('appinstalled', function () { ev('tool_install', { how: 'installed' }); if (bar) bar.hidden = true; });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-install]');
    if (b) {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (c) { ev('tool_install', { how: 'prompt', outcome: c.outcome }); deferred = null; if (bar) bar.hidden = true; });
      } else {
        var tip = document.getElementById('ios-tip');
        if (tip) { tip.hidden = false; tip.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        ev('tool_install', { how: ios ? 'ios_tip' : 'tip' });
      }
      return;
    }
    if (e.target.closest('[data-install-close]')) {
      if (bar) bar.hidden = true;
      try { localStorage.setItem('kelim-install-closed-at', String(Date.now())); } catch (err) {}
      return;
    }
    // תמיכה: העתקת המספר לביט/פייבוקס
    var d = e.target.closest('[data-donate]');
    if (d) {
      var how = d.getAttribute('data-donate');
      ev('donate_click', { how: how });
      if (how === 'copy') {
        var num = d.getAttribute('data-num') || '0584049049';
        (navigator.clipboard ? navigator.clipboard.writeText(num) : Promise.reject()).then(function () {
          d.textContent = 'הועתק ✓ עכשיו לפתוח את ביט או פייבוקס';
        }).catch(function () { d.textContent = num; });
      }
    }
    // שיתוף
    var s = e.target.closest('[data-share-tool]');
    if (s) {
      var how = s.getAttribute('data-share-tool');
      var url = 'https://hakelim.com' + location.pathname; // קישור נקי וקצר (בלי utm), כמו בכל שיתוף באתר – assets/kishur.js
      var text = s.getAttribute('data-text') || document.title;
      ev('share', { tool: body.getAttribute('data-tool') || '', how: how });
      if (how === 'native' && navigator.share) {
        e.preventDefault();
        navigator.share({ title: document.title, text: text, url: url }).catch(function () {});
      } else if (how === 'copy') {
        e.preventDefault();
        var lgc = (document.documentElement.lang || 'he').slice(0, 2);
        copyText(text + '\n' + url, s, lgc === 'en' ? 'Link copied ✓ paste it in any message' : lgc === 'ru' ? 'Ссылка скопирована ✓ вставьте в любое сообщение' : 'הקישור הועתק ✓ אפשר להדביק בכל הודעה');
      } else if (how === 'sms' && s.tagName === 'A') {
        // אנדרואיד ואייפון מבינים את שתי הצורות; ?&body= עובד בשניהם
        s.href = 'sms:?&body=' + encodeURIComponent(text + '\n' + url);
      } else if (s.tagName === 'A') {
        s.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text + '\n' + url);
      }
    }
    // כפתור העתקה כללי: data-copy="הטקסט" או data-copy-from="#id"
    var cp = e.target.closest('[data-copy],[data-copy-from]');
    if (cp) {
      e.preventDefault();
      var src = cp.getAttribute('data-copy-from'), el = src && document.querySelector(src);
      copyText(el ? (el.value || el.textContent).trim() : cp.getAttribute('data-copy'), cp, cp.getAttribute('data-copied') || 'הועתק ✓');
      ev('copy_click', { what: cp.getAttribute('data-copy-what') || src || '' });
    }
    // על מה לחצו: link_click לכל קישור (פנימי או יוצא), כדי לדעת מה מושך ולשפר. בלי query string ובלי מידע אישי.
    // קישורים שכבר שולחים אירוע משלהם (תרומה, שיתוף, התקנה, העתקה, פוטר, פס חדשות) לא נספרים פעמיים.
    var a = e.target.closest('a[href]');
    if (a && !a.closest('[data-donate],[data-share-tool],[data-install],[data-install-close],[data-copy],[data-copy-from],[data-ft],[data-newsbar]')) {
      var raw = a.getAttribute('href') || '';
      if (raw.charAt(0) !== '#' && !/^javascript:/i.test(raw)) {
        var u; try { u = new URL(a.href, location.href); } catch (err) { u = null; }
        if (u) {
          var web = /^https?:$/.test(u.protocol), out = web && u.hostname !== location.hostname;
          var area = a.closest('header,nav') ? 'header' : a.closest('footer') ? 'footer' : (a.closest('[data-tool],.tool,form,#tool') || body) !== body ? 'tool' : 'body';
          ev('link_click', {
            link_url: web ? (u.hostname + u.pathname).slice(0, 100) : u.protocol.replace(':', ''),
            link_text: (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
            link_area: area, outbound: out ? 'true' : 'false'
          });
        }
      }
    }
  }, true);

  // העתקה ללוח, גם בדפדפנים ישנים או מסוננים שאין בהם navigator.clipboard
  function copyText(t, btn, okMsg) {
    var old = btn.getAttribute('data-old') || btn.innerHTML;
    btn.setAttribute('data-old', old);
    function ok() { btn.textContent = okMsg; setTimeout(function () { btn.innerHTML = old; }, 3500); }
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-9999px';
      document.body.appendChild(ta); ta.select();
      var done = false; try { done = document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(ta);
      if (done) ok(); else window.prompt('להעתיק את זה:', t);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, legacy);
    else legacy();
  }
  window.kelimCopy = copyText;

  // ליד כל כפתור "לשלוח בווטסאפ": גם SMS וגם העתקת קישור.
  // לא לכולם יש ווטסאפ: בטלפון כשר או מסונן הוא לעיתים חסום.
  function addShareAlts(root) {
    (root || document).querySelectorAll('a[data-share-tool="wa"]:not([data-alts])').forEach(function (a) {
      a.setAttribute('data-alts', '1');
      if (a.closest('.topbar,.no-alts')) return;
      var t = a.getAttribute('data-text');
      var wrap = document.createElement('span');
      wrap.className = 'share-alts';
      var lg = (document.documentElement.lang || 'he').slice(0, 2);
      var lb = { en: ['SMS', 'Copy link'], fr: ['SMS', 'Copier le lien'], ru: ['SMS', 'Копировать ссылку'] }[lg] || ['ב-SMS', 'להעתיק קישור'];
      wrap.innerHTML = '<a class="btn btn-line btn-sm" href="sms:" data-share-tool="sms">📱 ' + lb[0] + '</a><button class="btn btn-line btn-sm" type="button" data-share-tool="copy">🔗 ' + lb[1] + '</button>';
      if (t) wrap.querySelectorAll('[data-share-tool]').forEach(function (b) { b.setAttribute('data-text', t); });
      a.insertAdjacentElement('afterend', wrap);
    });
  }
  addShareAlts();
  if (window.MutationObserver) new MutationObserver(function (m) {
    for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { addShareAlts(); break; }
  }).observe(document.body, { childList: true, subtree: true });

  // ---------- טפסים ("רוצים כלי?", "רוצים לתרום?") → גיליון הלידים הקיים, עם תגית ----------
  // צינור הלידים שולח מייל עם מדריך הברית למי שממלא מייל, לכן כאן אין שדה email:
  // התגית והפרטים נכנסים לעמודות "מקור" ו"עיר", וגילעד מקבל אותם במייל ההתראה.
  document.querySelectorAll('form[data-kform]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var hp = form.querySelector('[name=_honey]');
      if (hp && hp.value) return;
      var kind = form.getAttribute('data-kform'); // tool / truma
      var g = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; };
      var checks = Array.prototype.map.call(form.querySelectorAll('input[type=checkbox]:checked'), function (c) { return c.value; }).join(', ');
      var fd = new FormData();
      fd.append('שם', g('name'));
      var toolName = (document.title.split('|')[0].split(' – ')[0] || '').trim(), toolId = body.getAttribute('data-tool') || '';
      if (kind === 'shipur') {
        var ct = g('contact'), isMail = ct.indexOf('@') > -1;
        fd.append('טלפון', isMail ? '' : ct); fd.append('email', isMail ? ct : '');
        fd.append('עיר', 'שיפור כלי · ' + site + ' · ' + toolName);
        var nameOk = form.querySelector('[name=name_ok]:checked') && g('name') ? ' · ✔ מותר לפרסם שם פרטי' : '';
        fd.append('מקור', 'כלים: שיפור · ' + toolName + ' (' + toolId + ') · ' + g('what') + nameOk);
      } else fd.append('טלפון', g('phone'));
      if (kind === 'shipur') {}
      else if (kind === 'tool') {
        fd.append('עיר', 'בקשת כלי · ' + (g('domain') || 'כללי') + ' · ' + (g('for') || ''));
        fd.append('מקור', 'כלים: בקשת כלי (' + (g('use') || '') + ') · ' + g('what') + (g('contact') ? ' · מייל: ' + g('contact') : ''));
      } else if (kind === 'hakdasha') {
        fd.append('עיר', 'הקדשת שבוע · ' + g('week'));
        fd.append('מקור', 'כלים: הקדשת שבוע · ' + g('hkind') + ' ' + g('who') + ' · ' + g('week') + (g('note') ? ' · ' + g('note') : ''));
      } else {
        fd.append('עיר', 'תרומה ושותפות · ' + checks);
        fd.append('מקור', 'כלים: רוצים לתרום · ' + checks + ' · ' + g('note') + (g('contact') ? ' · מייל: ' + g('contact') : ''));
      }
      fd.append('_page', location.pathname);
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'שולח…';
      if (kind === 'shipur') ev('tool_suggest', { tool: toolId });
      else if (kind === 'hakdasha') {
        ev('hakdasha_submit', { week: g('week') });
        // קמפיין ההקדשות (29.11.2026): הגשת הטופס = ליד במטא
        try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'hakdasha' }); } catch (x) {}
      }
      else ev(kind === 'tool' ? 'request_tool' : 'donate_click', kind === 'tool' ? { domain: g('domain'), use: g('use') } : { how: 'form', what: checks });
      var finish = function () {
        if (kind === 'hakdasha') { form.hidden = true; var pay = document.getElementById('hk-pay'); if (pay) { pay.hidden = false; pay.scrollIntoView({ block: 'start', behavior: 'smooth' }); pay.focus(); } return; }
        form.innerHTML = '<div class="done" role="status">' + (kind === 'shipur' ? 'תודה רבה! 🙏 קיבלתי את ההצעה. אני קורא כל אחת, ואעדכן אותך כשהכלי ישתפר.' : kind === 'tool'
          ? 'תודה רבה! קיבלתי את הרעיון, והוא נשמר. את כל הבקשות ומה נבנה רואים בדף בקשת הכלי.'
          : 'תודה מכל הלב! קיבלתי, ואחזור אליכם בווטסאפ.') + '</div>';
      };
      fetch(form.getAttribute('action'), { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).catch(function () {}).then(finish);
    });
  });
  // "הכלי עזר לך?" + הצעה לשיפור, בתחתית כל כלי. הדירוג נספר ב-GA (tool_rating), פעם אחת לכל כלי בטלפון.
  (function () {
    var fb = document.querySelector('[data-fb]'); if (!fb) return;
    var tool = body.getAttribute('data-tool') || location.pathname, key = 'kelim-rated:' + tool;
    var title = (document.title.split('|')[0].split(' – ')[0] || '').trim();
    var wa = fb.querySelector('[data-fb-wa]');
    if (wa) wa.href = 'https://wa.me/972584049049?text=' + encodeURIComponent('שלום גילעד רחמים, יש לי רעיון לשיפור הכלי "' + title + '": ');
    var rate = fb.querySelector('.fb-rate'), thanks = fb.querySelector('.fb-thanks'), more = fb.querySelector('.fb-more');
    var done = null; try { done = localStorage.getItem(key); } catch (e) {}
    function after(r) {
      rate.hidden = true; thanks.hidden = false;
      var sh = fb.querySelector('.fb-share'); if (sh) sh.hidden = r !== 'yes';
      thanks.textContent = r === 'yes' ? 'שמח לשמוע! 🙏 ואם יש משהו שהיה עושה אותו עוד יותר טוב, ספרו לי למטה.' : 'תודה על הכנות. ספרו לי מה חסר, ואשתדל לתקן.';
    }
    if (done) after(done);
    rate.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rate]'); if (!b) return;
      var r = b.getAttribute('data-rate');
      ev('tool_rating', { tool: tool, rating: r });
      try { localStorage.setItem(key, r); } catch (er) {}
      after(r); if (r === 'no') more.open = true;
    });
    more.addEventListener('toggle', function () { if (more.open) ev('tool_suggest_open', { tool: tool }); });
  })();
})();

// כיתות (/kelim/chashiva/kita/): מי שהצטרף לכיתה – טוענים את kita.js, שמוסיף נקודות מהמשחקים ומהתרגול ללוח הכיתה.
(function () {
  try {
    if (!localStorage.getItem('kita-me') || document.querySelector('script[src^="/assets/kita.js"]')) return;
    var s = document.createElement('script'); s.src = '/assets/kita.js?d=' + new Date().toISOString().slice(0, 10); s.defer = true; document.head.appendChild(s);
  } catch (e) {}
})();

// קוד שותף (פס "בחינם, ללא הגבלה" בכלים עם מכסה): נשמר ב-'kelim-partner' וגם ב-'chaye-code' (ההחייאה קוראת משם)
(function () {
  var inp = document.querySelector('[data-partner-code]'); if (!inp) return;
  var ok = document.querySelector('[data-partner-ok]'), box = inp.closest('details');
  var get = function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  var cur = get('kelim-partner') || get('chaye-code');
  if (cur) { inp.value = cur; if (ok) ok.hidden = false; }
  inp.addEventListener('input', function () {
    var v = inp.value.replace(/\s/g, ''), good = /^\d{3}-?\d{5}$/.test(v);
    try { if (good) { localStorage.setItem('kelim-partner', v); localStorage.setItem('chaye-code', v); var tq = JSON.parse(localStorage.getItem('kelim-tamlul') || '{}'); tq.free = true; localStorage.setItem('kelim-tamlul', JSON.stringify(tq)); } else if (!v) { localStorage.removeItem('kelim-partner'); } } catch (e) {}
    if (ok) ok.hidden = !good;
    if (good && window.gtag) gtag('event', 'partner_code_saved', { tool: document.body.getAttribute('data-tool') || '' });
  });
  if (box) box.addEventListener('toggle', function () { if (box.open) inp.focus(); });
})();

// נגישות (WCAG 2.1.1, 12.11.2026): אזור עם גלילה פנימית (קוד, כרטיס רחב, טבלה) מקבל פוקוס מקלדת,
// כדי שמי שלא משתמש בעכבר יוכל לגלול אותו בחיצים. רק כשיש בו באמת מה לגלול ואין בו כבר משהו לחיץ.
(function () {
  var main = document.getElementById('main'); if (!main || !window.getComputedStyle) return;
  var FOC = 'a[href],button,input,select,textarea,[tabindex]';
  function scan() {
    var els = main.querySelectorAll('pre,div,section,table,figure,ul,ol,p');
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el.hasAttribute('tabindex')) continue;
      if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true })) continue; // מקטע שעוד לא צויר (content-visibility): לא מכריחים חישוב פריסה, נסרק כשיופיע
      var cs = getComputedStyle(el), sc = /(auto|scroll)/, pre = el.tagName === 'PRE' && (sc.test(cs.overflowX) || sc.test(cs.overflowY));
      if (!pre && !(sc.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) && !(sc.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1)) continue;
      if (el.querySelector(FOC)) continue;
      el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('aria-label') && !el.hasAttribute('role')) { el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'אזור עם גלילה'); }
    }
  }
  var t; function later() { clearTimeout(t); t = setTimeout(scan, 400); }
  window.addEventListener('load', later); window.addEventListener('resize', later);
  document.addEventListener('contentvisibilityautostatechange', later, true);
  if (window.MutationObserver) new MutationObserver(later).observe(main, { childList: true, subtree: true });
})();

// נגישות (WCAG 4.1.2, 12.11.2026): כפתורי בחירה בקבוצה (צ'יפים, לשוניות, מקטעים) מסמנים את הבחירה רק בצבע (class "on").
// כאן הבחירה נמסרת גם לקורא מסך: aria-pressed="true/false". נוגעים רק בקבוצה שבה כפתור כלשהו באמת מסומן כנבחר,
// ורק בכפתורים שהכלי עצמו לא הגדיר להם תפקיד או מצב.
(function () {
  var main = document.getElementById('main'); if (!main) return;
  var GRP = /(^|[\s-])(chips|seg|tabs|opts|pills|toggle)(\s|$)/, ON = /(^|\s)(on|active|sel|selected|picked)(\s|$)/;
  function own(b) { return b.hasAttribute('data-ap') || !(b.hasAttribute('aria-pressed') || b.hasAttribute('aria-selected') || b.hasAttribute('aria-checked') || b.hasAttribute('role')); }
  function sync() {
    var gs = main.querySelectorAll('[class]');
    for (var i = 0; i < gs.length; i++) {
      var g = gs[i]; if (!GRP.test(g.className) || typeof g.className !== 'string' || g.getAttribute('role') === 'tablist') continue;
      var bs = [], any = false;
      for (var j = 0; j < g.children.length; j++) { var b = g.children[j]; if (b.tagName === 'BUTTON' && own(b)) { bs.push(b); if (ON.test(b.className)) any = true; } }
      if (!any && !(bs.length && bs[0].hasAttribute('data-ap'))) continue;
      bs.forEach(function (b) { b.setAttribute('data-ap', ''); var v = ON.test(b.className) ? 'true' : 'false'; if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
    }
  }
  var t; function later() { clearTimeout(t); t = setTimeout(sync, 150); }
  sync(); window.addEventListener('load', later);
  if (window.MutationObserver) new MutationObserver(later).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
})();

// סרטון הדמיה + פרוספקט לכל כלי (15.11.2026): אם הדף עוד לא נבנה עם הבלוק (build.py demo_block),
// קוראים את assets/demo/index.json ומכניסים את אותו בלוק כאן. ככה כלי שקיבל סרטון בענן מציג אותו מיד, בלי בנייה מחדש.
(function () {
  var tool = document.body && document.body.getAttribute('data-tool');
  if (!tool || document.querySelector('.dv-sec, header video') || !window.fetch) return;
  fetch('/assets/demo/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (idx) {
    var d = idx[tool]; if (!d || document.querySelector('.dv-sec')) return;
    var esc = function (s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    // d.m = הערכה עברה למאגר מדיה (tools/media.py); בלי m = קובץ מקומי
    var MB = { a: 'https://gilad-rachamim.github.io/hakelim-media', b: 'https://gilad-rachamim.github.io/hakelim-media-b' };
    var b = (MB[d.m] || '') + '/assets/demo/' + tool, abs = (MB[d.m] ? '' : location.origin) + b, v = b + '.mp4?h=' + d.h, post = b + '-post.png?h=' + d.h, st = b + '-status.png?h=' + d.h;
    var soft = /^\/nefesh\/|azkara|avel|shiva|levaya|kadish|rega|tmicha/.test(location.pathname);
    var fl = d.post ? '<details class="dv-fl"><summary>📄 פרוספקט לשיתוף – תמונה אחת שמסבירה הכול</summary>' +
      '<a href="' + post + '" target="_blank" rel="noopener"><img src="' + post + '" alt="פרוספקט: ' + esc(d.name) + '" loading="lazy" width="1080" height="1350"></a>' +
      '<div class="dv-acts"><button type="button" class="btn btn-gold" data-dv-share="' + post + '" data-dv-kind="flyer">💌 לשלוח את הפרוספקט</button>' +
      '<a class="btn btn-line" href="' + post + '" download data-dv-dl="flyer">⬇️ להורדה</a>' +
      (d.status ? '<a class="btn btn-line" href="' + st + '" download data-dv-dl="status">⬇️ לסטטוס</a>' : '') + '</div></details>' : '';
    var help = '<p class="dv-help">💛 <b>באהבה ממיזם הכלים של גילעד רחמים</b> · מיזם חינמי להנגשה. לא הכול זה כסף: ' +
      (soft ? 'מכירים מישהו שזה יעזור לו? שלחו לו את הדף.' :
        '<a href="/kelim/#truma">רעיון, תוכן או עזרה בהפצה</a>, או <a href="/kelim/#litmoch">שותפות במיזם</a>.') + '</p>';
    var sec = document.createElement('section');
    sec.className = 'k-sec dv-sec no-print'; sec.setAttribute('aria-labelledby', 'dv-h');
    sec.innerHTML = '<style>.dv-sec .dv-video{display:block;width:100%;max-width:20rem;aspect-ratio:9/16;height:auto;margin:.6rem auto 0;border-radius:1.2rem;background:#0e1628;box-shadow:0 8px 30px rgba(0,0,0,.35)}' +
      '.dv-acts{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:.9rem}.dv-acts .btn{font-size:.95rem}' +
      '.dv-fl{margin-top:1rem}.dv-fl summary{cursor:pointer;color:var(--gold);font-weight:700;text-align:center}' +
      '.dv-fl img{display:block;width:100%;max-width:24rem;height:auto;margin:.8rem auto 0;border-radius:1rem}.dv-help{text-align:center;font-size:.95rem;margin-top:1rem;color:var(--muted,inherit)}</style>' +
      '<h2 id="dv-h">🎬 ' + esc(d.name) + '</h2>' +
      '<video class="dv-video" controls playsinline preload="none" data-dv-poster="' + b + '.jpg?h=' + d.h + '" width="540" height="960" aria-label="' + esc(d.desc || d.name) + '" data-dv-play="' + tool + '"><source src="' + v + '" type="video/mp4"></video>' +
      '<div class="dv-acts"><button type="button" class="btn btn-gold" data-dv-share="' + v + '" data-dv-kind="video">💌 לשלוח את הסרטון לחבר</button>' +
      '<a class="btn btn-line" href="' + v + '" download data-dv-dl="video">⬇️ להורדת הסרטון</a></div>' + fl + help;
    // כלי רגיל: הסרטון אחרי הכלי (לפני ההסברים), כדי לא לדחוף את הכלי למטה. דף נחיתה בלי .tool: אחרי הכותרת.
    var seo = document.querySelector('section.seo-txt');
    var h = document.querySelector('header.k-hero') || document.querySelector('main header') || document.querySelector('h1');
    var at = h && h.closest('header') || h;
    if (seo) seo.parentNode.insertBefore(sec, seo);
    else if (at && at.parentNode) at.parentNode.insertBefore(sec, at.nextSibling); else return;
    var vid = sec.querySelector('video'), show = function () { vid.poster = vid.getAttribute('data-dv-poster'); };
    var watch = function () {
      if (window.IntersectionObserver) new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { show(); io.disconnect(); } }, { rootMargin: '600px' }).observe(vid);
      else show();
    }, later = function () { setTimeout(watch, 300); }; // אחרי שתוכן הדף נבנה; אחרת הסרטון עוד נראה למעלה
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
    window.DV_SHARE = { tool: tool, text: document.title.split(' | ')[0], url: location.origin + location.pathname };
    var ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoObject', name: d.name, description: d.desc || d.name,
      thumbnailUrl: [abs + '.jpg'], contentUrl: abs + '.mp4', uploadDate: '2026-11-15T12:00:00+02:00',
      duration: 'PT' + (d.dur || 30) + 'S', inLanguage: 'he', publisher: { '@type': 'Person', name: 'גילעד רחמים', url: location.origin + '/kelim/' } });
    document.head.appendChild(ld);
    var s = document.createElement('script'); s.src = '/assets/demo-share.js'; s.defer = true; document.head.appendChild(s);
    if (MB[d.m]) { var md = document.createElement('script'); md.src = '/assets/media-split.js'; document.head.appendChild(md); }
  }).catch(function () {});
})();

// בלוק נפרד: היציאה המוקדמת של סרטון ההדגמה לא תבטל את המועדפים, האחרונים והנגישות
(function () {
  // ---------- שכלולים (2.12.2026): מועדפים, "המשך מאיפה שהפסקת", תפריט נגישות, QR והדפסה ----------
  var ev = function (n, o) { if (window.kelimEv) window.kelimEv(n, o); };
  function lsGet(k, d) { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function escH(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var P = location.pathname;
  // מועדפים: כפתור ★ בתחתית כל כלי, הרשימה נשמרת בדפדפן בלבד
  var favBtns = document.querySelectorAll('[data-fav]');
  if (favBtns.length) {
    var paintFav = function () {
      var on = lsGet('hk-fav', '[]').some(function (r) { return r.u === P; });
      favBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? '★ שמור במועדפים' : '☆ לשמור במועדפים';
      });
    };
    paintFav();
    favBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var l = lsGet('hk-fav', '[]'), i = -1;
        l.forEach(function (r, k) { if (r.u === P) i = k; });
        if (i > -1) l.splice(i, 1); else l.unshift({ u: P });
        lsSet('hk-fav', l.slice(0, 30)); paintFav();
        ev('fav_toggle', { on: i < 0 ? 1 : 0 });
      });
    });
  }
  // סרגל תחתון: מסמן את הדף הנוכחי
  document.querySelectorAll('.hk-bnav a[href^="/"]').forEach(function (a) { if (a.getAttribute('href') === P) a.setAttribute('aria-current', 'page'); });
  // דף הבית: "המשך מאיפה שהפסקת" והמועדפים (רק אם יש מה להראות; המקום שמור מראש כדי שלא תהיה קפיצה)
  var mine = document.getElementById('hk-mine');
  if (mine) {
    var rc = lsGet('hk-recent', '[]'), fv = lsGet('hk-fav', '[]');
    var none = function () { document.documentElement.classList.remove('has-rc', 'has-fav'); mine.style.display = 'none'; };
    if (!rc.length && !fv.length) none();
    else fetch('/assets/catalog.json').then(function (r) { return r.json(); }).then(function (c) {
      var by = {}; c.items.forEach(function (x) { by[x.u] = x; });
      var row = function (l, n, cls) {
        l = l.filter(function (r) { return r && by[r.u] && r.u !== '/kelim/'; }).slice(0, n);
        return l.length ? '<div class="mn-row ' + cls + '"><ul>' + l.map(function (r) { var x = by[r.u]; return '<li><a href="' + escH(x.u) + '" data-mine="' + cls + '">' + escH(x.s || x.n) + '</a></li>'; }).join('') + '</ul></div>' : '';
      };
      var a = row(rc, 4, 'rc'), b = row(fv, 6, 'fav'), h = '';
      if (a) h += '<p class="mn-h">▶ המשך מאיפה שהפסקת</p>' + a;
      if (b) h += '<p class="mn-h">★ המועדפים שלי</p>' + b;
      if (!h) return none();
      mine.querySelector('.mn-body').innerHTML = h;
      document.documentElement.classList.toggle('has-rc', !!a); document.documentElement.classList.toggle('has-fav', !!b);
      mine.addEventListener('click', function (e) { var l = e.target.closest('a[data-mine]'); if (l) ev('mine_click', { kind: l.getAttribute('data-mine') }); });
    }).catch(none);
  }
  // תפריט נגישות: גודל טקסט, ניגודיות, קו תחתון לקישורים, בלי תנועה. נשמר בדפדפן ומופעל לפני הציור (סקריפט קטן בראש הדף)
  var aBtn = document.querySelector('[data-a11y]'), aBox = null;
  function a11yGet() { return lsGet('hk-a11y', '{}'); }
  function a11yApply(a) {
    var r = document.documentElement;
    if (a.fs) r.setAttribute('data-fs', a.fs); else r.removeAttribute('data-fs');
    r.classList.toggle('a-ul', !!a.ul); r.classList.toggle('a-hc', !!a.hc); r.classList.toggle('a-rm', !!a.rm);
    var dk = a.theme === 'dark' || (a.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    if (dk) r.setAttribute('data-theme', 'dark'); else r.removeAttribute('data-theme');
    lsSet('hk-a11y', a);
  }
  function a11yClose() { if (aBox) { aBox.remove(); aBox = null; aBtn.setAttribute('aria-expanded', 'false'); aBtn.focus(); } }
  function a11yOpen(focusSel) {
    var a = a11yGet(), fs = a.fs || '100';
    aBox = document.createElement('div');
    aBox.id = 'hk-a11y'; aBox.className = 'hk-a11y no-print'; aBox.setAttribute('role', 'dialog'); aBox.setAttribute('aria-label', 'התאמות נגישות');
    var sz = ['100', '115', '130', '150'].map(function (v) { return '<button type="button" class="btn btn-line btn-sm" data-fs="' + v + '" aria-pressed="' + (fs === v) + '">' + (v === '100' ? 'רגיל' : '+' + (v - 100) + '%') + '</button>'; }).join('');
    var tg = function (k, t) { return '<button type="button" class="btn btn-line btn-sm" data-tg="' + k + '" aria-pressed="' + !!a[k] + '">' + t + '</button>'; };
    var th = function (v, t) { return '<button type="button" class="btn btn-line btn-sm" data-th="' + v + '" aria-pressed="' + ((a.theme || '') === v) + '">' + t + '</button>'; };
    aBox.innerHTML = '<div class="a-h"><b>התאמות נגישות</b><button type="button" class="a-x" data-ax aria-label="סגירה">×</button></div>' +
      '<p class="a-l">גודל טקסט</p><div class="a-r">' + sz + '</div>' +
      '<p class="a-l">מצב תצוגה</p><div class="a-r">' + th('', 'בהיר') + th('dark', 'כהה') + th('auto', 'לפי המכשיר') + '</div>' +
      '<p class="a-l">תצוגה</p><div class="a-r">' + tg('hc', 'ניגודיות גבוהה') + tg('ul', 'קו תחתון לקישורים') + tg('rm', 'בלי תנועה') + '</div>' +
      '<div class="a-r"><button type="button" class="btn btn-line btn-sm" data-reset>איפוס</button><a class="a-st" href="/kelim/negishut/">הצהרת נגישות</a></div>';
    document.body.appendChild(aBox); aBtn.setAttribute('aria-expanded', 'true');
    var f = aBox.querySelector(focusSel || '[data-fs="' + fs + '"]'); if (f) f.focus();
    aBox.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var x = a11yGet(), sel = '[data-reset]';
      if (b.hasAttribute('data-ax')) return a11yClose();
      if (b.hasAttribute('data-reset')) x = {};
      else if (b.hasAttribute('data-fs')) { x.fs = b.getAttribute('data-fs') === '100' ? '' : b.getAttribute('data-fs'); sel = '[data-fs="' + b.getAttribute('data-fs') + '"]'; }
      else if (b.hasAttribute('data-th')) { x.theme = b.getAttribute('data-th'); sel = '[data-th="' + x.theme + '"]'; }
      else if (b.hasAttribute('data-tg')) { var k = b.getAttribute('data-tg'); x[k] = !x[k]; sel = '[data-tg="' + k + '"]'; }
      a11yApply(x); ev('a11y_set', { theme: x.theme || 'light', fs: x.fs || '100', hc: x.hc ? 1 : 0, ul: x.ul ? 1 : 0, rm: x.rm ? 1 : 0 });
      aBox.remove(); aBox = null; a11yOpen(sel);
    });
    aBox.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); a11yClose(); } });
  }
  if (aBtn) aBtn.addEventListener('click', function () { if (aBox) a11yClose(); else a11yOpen(); });
  // QR והדפסה ליד כפתורי השיתוף
  function openQr(btn) {
    var url = 'https://hakelim.com' + P, box = document.createElement('div');
    box.className = 'hk-qr no-print'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'קוד QR לכלי');
    box.innerHTML = '<div class="qr-in"><button type="button" class="a-x" data-qx aria-label="סגירה">×</button><p><b>סורקים במצלמה, והכלי נפתח בטלפון</b></p><div class="qr-c"></div><p class="qr-u" dir="ltr">' + escH(url.replace('https://', '')) + '</p></div>';
    document.body.appendChild(box);
    var close = function () { box.remove(); btn.focus(); };
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-qx]')) close(); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    box.querySelector('[data-qx]').focus();
    var draw = function () { try { new window.QRCode(box.querySelector('.qr-c'), { text: url, width: 220, height: 220, colorDark: '#000000', colorLight: '#ffffff' }); } catch (e) {} };
    if (window.QRCode) draw(); else { var sc = document.createElement('script'); sc.src = '/assets/vendor/qrcodejs/qrcode-1.0.0.min.js'; sc.onload = draw; document.head.appendChild(sc); }
    ev('qr_open', {});
  }
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-qr]'); if (q) { openQr(q); return; }
    var pr = e.target.closest('[data-print]'); if (pr) { ev('print_click', {}); window.print(); }
  });
  var addAlts2 = function () {
    document.querySelectorAll('.share-alts:not([data-x2])').forEach(function (w) {
      w.setAttribute('data-x2', '1');
      if ((document.documentElement.lang || 'he').slice(0, 2) !== 'he') return;
      w.insertAdjacentHTML('beforeend', '<button class="btn btn-line btn-sm" type="button" data-qr>▦ קוד QR</button><button class="btn btn-line btn-sm" type="button" data-print>🖨 הדפסה או PDF</button>');
    });
  };
  addAlts2();
  if (window.MutationObserver) new MutationObserver(function (m) {
    for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { addAlts2(); break; }
  }).observe(document.body, { childList: true, subtree: true });
})();
