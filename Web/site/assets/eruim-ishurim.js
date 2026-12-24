// אישורי הגעה ורשימת מוזמנים – הכלים של גילעד רחמים (/kelim/eruim/ishurim/)
// כלי עצמאי: יוצרים אירוע, שולחים קישור בווטסאפ, ורואים בלוח מי מגיע / אולי / לא, וכמה אנשים.
// השרת: Worker eruim-rsvp (tools/eruim-rsvp-worker), אותו שרת של אישורי ההגעה במחולל ההזמנות.
//   בשרת: פרטי האירוע, תשובות האורחים, ורשימת המוזמנים המשותפת (שמות, טלפונים, צדדים) – נגישה רק עם טוקן
//   הניהול. הכול נמחק 30 יום אחרי האירוע.
//   בטלפון (localStorage): קישור הניהול, ושינויים ברשימה שעוד לא הגיעו לשרת (ev.q).
// שם האירוע נשמר בשדה host של השרת (שדה טקסט קיים), כדי שהכלי יעבוד גם בלי שינוי בשרת.
// שני מצבים באותו קובץ: הלוח (#ish) ודף האורח (#ga, /kelim/eruim/ishurim/a/?e=ID&g=CODE&n=NAME).
(function () {
  'use strict';
  var BASE = '/kelim/eruim/ishurim/', HAZ = '/kelim/eruim/hazmana/';
  var STORE = 'eruim-ishurim-evs';
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how, x) { try { if (window.toolUsed) window.toolUsed('eruim_ishurim', Object.assign({ how: how }, x || {})); } catch (e) {} }
  // השרת: קודם rsvp.hakelim.com (עובר גם ברשתות מסוננות שחוסמות workers.dev), ואם לא עונה – הכתובת הישנה.
  // כישלון רשת (חסימה, דף חסימה של סינון, תקיעה) עובר לכתובת הבאה; שגיאה אמיתית של השרת (JSON) לא.
  var APIS = location.protocol !== 'app:' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? ['http://localhost:8788'] : ['https://rsvp.hakelim.com', 'https://eruim-rsvp.gilad4049.workers.dev'];
  // באפליקציה (app://) קישורים לאורחים חייבים להצביע לאתר
  var ORIGIN = location.protocol === 'app:' ? 'https://hakelim.com' : location.origin;
  var API = APIS[0], apiOk = '';
  var NET_ERR = 'לא הצלחנו להתחבר';
  function api(path, body, method) {
    var o = { method: method || (body ? 'POST' : 'GET'), headers: {} };
    if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
    // שליחה (POST) אחרי שכבר ידוע איזה שרת עונה – רק אליו, כדי לא לרשום תשובה פעמיים
    var list = apiOk ? (o.method !== 'GET' ? [apiOk] : [apiOk].concat(APIS.filter(function (b) { return b !== apiOk; }))) : APIS.slice();
    function at(i) {
      var base = list[i], ctl = window.AbortController ? new AbortController() : null, tm = 0, oo = Object.assign({}, o);
      if (ctl) { oo.signal = ctl.signal; tm = setTimeout(function () { ctl.abort(); }, 9000); }
      return fetch(base + path, oo).then(function (r) {
        if (!/json/.test(r.headers.get('Content-Type') || '')) throw new Error('net');
        return r.json().then(function (j) {
          clearTimeout(tm); apiOk = API = base;
          if (!r.ok) { var e = new Error(j.error || ('שגיאה ' + r.status)); e.api = 1; throw e; }
          return j;
        }, function () { throw new Error('net'); });
      }).catch(function (x) {
        clearTimeout(tm);
        if (x && x.api) throw x;
        if (i + 1 < list.length) return at(i + 1);
        var e = new Error(NET_ERR); e.net = 1; throw e;
      });
    }
    return at(0);
  }
  function imgUrl(id, img) { return API + '/img/' + id + '.jpg?v=' + encodeURIComponent(img.v); }
  // הקישור ששולחים לאורחים: דף קטן בשרת עם תמונת ההזמנה בתצוגה המקדימה, שמעביר לדף האורח. תמיד בכתובת hakelim.com.
  var SHARE = location.protocol !== 'app:' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? API : 'https://rsvp.hakelim.com';
  var HEB = 'אבגדהוזחטיךכלםמןנסעףפץצקרשת', LAT = 'abcdefghijklmnopqrstuvwxyzA';
  function nameParam(n) { // שם בעברית: תו אחד לכל אות (h=) במקום שישה תווים (n=)
    var s = String(n).trim().replace(/\s+/g, ' ');
    if (!/^[\u05d0-\u05ea]([\u05d0-\u05ea \-]*[\u05d0-\u05ea])?$/.test(s)) return 'n=' + encodeURIComponent(s);
    return 'h=' + s.split('').map(function (c) { return c === ' ' ? '_' : c === '-' ? '-' : LAT.charAt(HEB.indexOf(c)); }).join('');
  }
  function copy(text, btn) {
    var done = function () { if (!btn) return; var o = btn.innerHTML; btn.textContent = 'הועתק ✓'; setTimeout(function () { btn.innerHTML = o; }, 1800); };
    var fb = function () { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
  }

  // ---------- תאריך (עברי ולועזי) ----------
  var enFmt = null; try { enFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  var MONTHS = { tishri: 'תשרי', tishrei: 'תשרי', heshvan: 'חשוון', cheshvan: 'חשוון', kislev: 'כסלו', tevet: 'טבת', shevat: 'שבט', 'adar i': 'אדר א׳', 'adar ii': 'אדר ב׳', adar: 'אדר', nisan: 'ניסן', iyar: 'אייר', sivan: 'סיוון', tamuz: 'תמוז', av: 'אב', elul: 'אלול' };
  function gem(n) {
    var ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hunds = ['', 'ק', 'ר', 'ש', 'ת'], s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    s += hunds[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }
  function hebrew(d) {
    if (!enFmt) return '';
    var o = {}; enFmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return gem(parseInt(o.day, 10)) + ' ב' + (MONTHS[(o.month || '').toLowerCase()] || o.month) + ' ' + gem(parseInt(o.year, 10) % 1000);
  }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function whenText(d) {
    var dt = parseDate(d.dt); if (!dt) return '';
    var h = hebrew(dt), g = dt.getDate() + '.' + (dt.getMonth() + 1) + '.' + dt.getFullYear();
    return (dt.getDay() === 6 ? 'בשבת קודש, ' : 'ביום ' + DAYS[dt.getDay()] + ', ') + (h ? h + ' (' + g + ')' : g) + (d.tm ? ', בשעה ' + d.tm.replace(/^0(\d)/, '$1') : '');
  }
  function isPast(d) { var dt = parseDate(d.dt), t = new Date(); t.setHours(0, 0, 0, 0); return dt && dt < t; }
  function titleOf(d, ev) { return (ev && ev.t) || d.host || [d.nm1, d.nm2].filter(Boolean).join(' ו') || 'השמחה'; }
  // קישור Waze / Google Maps שהודבק בכתובת או במקום: הוא הניווט, ולא חלק מהטקסט
  var NAV_RE = /(?:https?:\/\/)?(?:(?:www\.|ul\.)?waze\.com\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|(?:www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+\/)[^\s]*/i;
  function navLink(d) { var m = ((d.ad || '') + ' ' + (d.pl || '')).match(NAV_RE); return m ? (/^https?:/i.test(m[0]) ? m[0] : 'https://' + m[0]).replace(/[.,;:)\]]+$/, '') : ''; }
  function noNav(s) { return NAV_RE.test(s || '') ? s.replace(NAV_RE, ' ').replace(/(?:(?:נסיעה|ניווט)\s+(?:עם|ב-?)\s*)?(?:Waze|וויז)(?:\s+אל)?/i, ' ').replace(/\s+/g, ' ').replace(/^[\s,:;–—-]+|[\s,:;–—-]+$/g, '') : (s || ''); }
  function navQ(d) { return noNav(d.ad) || noNav(d.pl); }
  function gcalUrl(d) {
    var p = d.dt.replace(/-/g, ''), dates;
    if (d.tm) {
      var t = d.tm.split(':').map(Number), e = new Date(2000, 0, 1, t[0] + 4, t[1]), end = parseDate(d.dt);
      if (t[0] + 4 >= 24) end.setDate(end.getDate() + 1);
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      dates = p + 'T' + pad(t[0]) + pad(t[1]) + '00/' + end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate()) + 'T' + pad(e.getHours()) + pad(e.getMinutes()) + '00&ctz=Asia/Jerusalem';
    } else {
      var n = parseDate(d.dt); n.setDate(n.getDate() + 1);
      dates = p + '/' + n.getFullYear() + String(n.getMonth() + 1).padStart(2, '0') + String(n.getDate()).padStart(2, '0');
    }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(titleOf(d)) + '&dates=' + dates + '&location=' + encodeURIComponent([noNav(d.pl), noNav(d.ad)].filter(Boolean).join(', '));
  }
  function telIntl(t) {
    var n = (t || '').replace(/[^\d+]/g, '');
    if (!n) return '';
    if (n[0] === '+') return n.slice(1);
    if (/^0\d{8,9}$/.test(n)) return '972' + n.slice(1);
    return n;
  }

  // =========================================================
  // דף האורח
  // =========================================================
  var ga = $('#ga');
  if (ga) { guestPage(); return; }
  function guestPage() {
    var q = new URLSearchParams(location.search), eid = (q.get('e') || '').replace(/[^a-z0-9]/g, '');
    var gcode = (q.get('g') || '').replace(/[^a-z0-9]/g, '').slice(0, 10), gname = (q.get('n') || '').slice(0, 60);
    if (!eid) { $('#ga-missing').hidden = false; return; }
    api('/ev/' + eid).then(function (j) { show(j); }, function (x) {
      if (!x.net && /לא נמצא|404/.test(x.message)) $('#ga-missing').hidden = false; else { $('#ga-down').hidden = false; used('down'); }
    });
    function show(j) {
      var d = j.d || {}, f = $('#ga-form'), done = $('#ga-done'), KEY = 'eruim-ishur-' + eid + (gcode ? '-' + gcode : ''), mine = null;
      document.title = titleOf(d) + ' – אישור הגעה';
      $('#ga-title').textContent = titleOf(d);
      $('#ga-when').textContent = whenText(d);
      // עם תמונת הזמנה: ההזמנה בראש, מיד מתחתיה האישור, ופרטי האירוע אחריו
      if (j.img) { var im = $('#ga-img'); if (im) { ga.insertBefore($('#ga-head'), $('#ga-links')); im.width = j.img.w; im.height = j.img.h; im.onload = function () { $('#ga-pic').hidden = false; }; im.src = imgUrl(eid, j.img); $('#ga-pic').href = im.src; } }
      $('#ga-place').textContent = [noNav(d.pl), noNav(d.ad)].filter(Boolean).join(', ');
      if (navQ(d) || navLink(d)) {
        $('#ga-waze').href = /waze\.com\//i.test(navLink(d)) ? navLink(d) : 'https://waze.com/ul?q=' + encodeURIComponent(navQ(d)) + '&navigate=yes';
        $('#ga-maps').href = navLink(d) && !/waze\.com\//i.test(navLink(d)) ? navLink(d) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(navQ(d));
      } else $('#ga-nav').hidden = true;
      $('#ga-gcal').href = gcalUrl(d);
      if (!(j.v >= 2)) $('#ga-maybe-l').remove(); // שרת ישן: בלי "אולי"
      ga.hidden = false;
      if (isPast(d)) { $('#ga-after').hidden = false; $('#ga-links').hidden = true; return; }
      try { mine = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
      if (gname && gname.length > 1) { $('#ga-hi').textContent = 'שלום ' + gname + '! בעלי השמחה ישמחו לדעת אם תגיעו.'; }
      // שדה הכמות גלוי מראש (כדי שיידעו שאפשר), ומוסתר רק ב"לא נוכל"; ב"מגיעים" חובה למלא
      function toggle() { var ok = f.querySelector('input[name=ok]:checked'), v = ok ? ok.value : ''; $('#ga-cwrap').hidden = v === '0'; $('#ga-cwrap label').textContent = v === '2' ? 'אם תגיעו, כמה תהיו?' : 'כמה תגיעו? (כולל ילדים)'; f.elements.c.required = v === '1'; }
      function fill(a) { f.elements.n.value = a.n || ''; f.elements.note.value = a.note || ''; f.elements.c.value = a.c || 1; var r = f.querySelector('input[name=ok][value="' + a.ok + '"]'); if (r) r.checked = true; }
      function showDone(a) {
        f.hidden = true; done.hidden = false;
        $('#ga-done-txt').textContent = a.ok === 1 ? 'תודה! נרשם: ' + (a.c > 1 ? a.c + ' מגיעים' : 'מגיעים') + '. נתראה בשמחה 🎉' : a.ok === 2 ? 'תודה! נרשם "אולי". כשתדעו, חזרו לקישור ועדכנו.' : 'תודה שעדכנתם. נתראה בשמחות!';
      }
      f.addEventListener('change', toggle);
      if (mine) { fill(mine); showDone(mine); } else { if (gname) f.elements.n.value = gname; toggle(); }
      $('#ga-edit').addEventListener('click', function () { done.hidden = true; f.hidden = false; toggle(); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = f.querySelector('input[name=ok]:checked'), err = $('#ga-err');
        if (!ok) { err.textContent = 'סמנו אם אתם מגיעים'; err.hidden = false; return; }
        if (!f.reportValidity()) return;
        var btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'שולח…'; err.hidden = true;
        var body = { aid: mine && mine.aid, n: f.elements.n.value.trim(), c: f.elements.c.value, ok: +ok.value, note: f.elements.note.value.trim(), website: f.elements.website.value };
        if (gcode) body.g = gcode;
        if (/^[12]$/.test(q.get('s') || '')) body.s = +q.get('s');
        api('/ev/' + eid + '/rsvp', body).then(function (r) {
          mine = { aid: r.aid, n: body.n, c: +body.c, ok: body.ok, note: body.note };
          try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (x) {}
          showDone(mine); used('answer', { ok: body.ok, personal: gcode ? 1 : 0 });
        }, function (x) { err.textContent = x.net ? 'לא הצלחנו להתחבר לשרת האישורים. נסו שוב, או אשרו לבעלי השמחה בהודעה.' : (x.message || 'לא הצלחנו לשלוח. נסו שוב.'); err.hidden = false; }).then(function () { btn.disabled = false; btn.textContent = 'שליחת התשובה'; });
      });
      $('#ga-box').hidden = false;
    }
  }

  // =========================================================
  // הלוח של בעלי השמחה
  // =========================================================
  var root = $('#ish');
  if (!root) return;
  var st = { evs: {}, cur: '' };
  try { var sv = JSON.parse(localStorage.getItem(STORE) || 'null'); if (sv && sv.evs) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) {} }
  var ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
  function rid(n) { var s = ''; var a = new Uint8Array(n); (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < n; i++) s += ALPHA[a[i] % ALPHA.length]; return s; }

  // קישור ניהול שהגיע בכתובת (מטלפון אחר, או מלוח המעקב של מחולל ההזמנות)
  (function importFromUrl() {
    var q = new URLSearchParams(window.ishQ || location.search), id = (q.get('e') || '').replace(/[^a-z0-9]/g, ''), tok = (q.get('t') || '').replace(/[^a-z0-9]/g, '');
    if (!id || !tok) return;
    var ev = st.evs[id] || { id: id };
    ev.tok = tok;
    if (q.get('src') === 'h') ev.src = 'h';
    if (q.get('ttl')) ev.t = q.get('ttl').slice(0, 90);
    st.evs[id] = ev; st.cur = id; save();
    used('import', { src: ev.src || 'i' });
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  })();

  var data = null, filter = 'all', side = 'all';
  var srv = null, sending = false, drawn = ''; // הרשימה מהשרת, ושליחה שבדרך
  var form = $('#ish-form');
  function cur() { return st.evs[st.cur]; }
  function guestBase(ev) { return ORIGIN + (ev.src === 'h' ? HAZ + 'v/' : BASE + 'a/') + '?e=' + ev.id; } // דף האורח עצמו
  function inviteUrl(ev, more) {
    var p = (ev.src === 'h' ? ['v=h'] : []).concat(more || []);
    return SHARE + '/i/' + ev.id + (p.length ? '?' + p.join('&') : '');
  }
  function personalUrl(ev, g) { return inviteUrl(ev, ['g=' + g.c, nameParam(g.n)]); }
  function adminUrl(ev) { return ORIGIN + BASE + '?e=' + ev.id + '&t=' + ev.tok + (ev.src === 'h' ? '&src=h' : '') + (ev.t ? '&ttl=' + encodeURIComponent(ev.t) : ''); }
  function norm(s) { return String(s || '').replace(/["'״׳.,\-–()]/g, ' ').replace(/^\s*(משפחת|משפ׳|מש׳)\s+/, '').replace(/\s+/g, ' ').trim(); }

  // ---------- הרשימה המשותפת ----------
  // השרת מחזיק את הרשימה. שינוי נרשם קודם ב-ev.q (נשמר גם בלי רשת), מוצג מיד, ונשלח.
  function view() {
    var ev = cur(), L = { sides: ['', ''], g: [] };
    if (srv) { L.sides = srv.sides.slice(); L.g = srv.g.map(function (g) { return Object.assign({}, g); }); }
    function find(c) { return L.g.filter(function (g) { return g.c === c || (g.al || []).indexOf(c) >= 0; })[0]; }
    ((ev && ev.q) || []).forEach(function (o) {
      var g = o.op === 'add' ? find(o.g.c) : o.c ? find(o.c) : null;
      if (o.op === 'add') { if (!g && !L.g.some(function (x) { return norm(x.n) === norm(o.g.n) && telIntl(x.p) === telIntl(o.g.p); })) L.g.push(Object.assign({}, o.g)); }
      else if (o.op === 'side') L.sides[o.i - 1] = o.name;
      else if (g && o.op === 'del') L.g.splice(L.g.indexOf(g), 1);
      else if (g && o.op === 'set') { if (o.f.a) L.g.forEach(function (x) { if (x.a === o.f.a) delete x.a; }); Object.assign(g, o.f); }
    });
    return L;
  }
  function take(ev, j) { // תשובה ישנה שהגיעה באיחור לא דורסת חדשה
    if (cur() !== ev || (srv && j.v < srv.v)) return;
    srv = j; ev.n = j.g.length; save();
  }
  function push(ops) {
    var ev = cur(); if (!ev || !ops.length) return;
    ev.q = (ev.q || []).concat(ops); save(); redraw(); flush();
  }
  function flush() {
    var ev = cur(); if (!ev || sending || !ev.q || !ev.q.length) return Promise.resolve();
    var ops = ev.q.slice(0, 500); sending = true;
    return api('/ev/' + ev.id + '/list?t=' + encodeURIComponent(ev.tok), { ops: ops }).then(function (j) {
      sending = false; ev.q = (ev.q || []).slice(ops.length); save(); take(ev, j); redraw();
      if (ev.q.length) return flush();
    }, function () { sending = false; redraw(); }); // נשאר בתור, ויישלח ברענון הבא
  }
  function loadList() {
    var ev = cur(); if (!ev) return Promise.resolve();
    // רשימה שנשמרה בטלפון לפני הרשימה המשותפת: עוברת לתור פעם אחת, עם אותם קודים אישיים
    if (ev.g) {
      if (ev.g.length) ev.q = ev.g.map(function (g) { return { op: 'add', g: g }; }).concat(ev.q || []);
      delete ev.g; save();
    }
    return flush().then(function () { return api('/ev/' + ev.id + '/list?t=' + encodeURIComponent(ev.tok)); })
      .then(function (j) { take(ev, j); });
  }
  function sideName(i, L) { return (L || view()).sides[i - 1] || (i === 1 ? 'צד א׳' : 'צד ב׳'); }
  function sideLink(ev, i) { return inviteUrl(ev, ['s=' + i]); }
  function inSide(sd) { return side === 'all' || +side === (sd || 0); }
  function redraw() { if (data) show(); else drawGuests(); }

  function showView(v) {
    form.hidden = v !== 'form'; $('#ish-ev').hidden = v !== 'ev';
    var ids = Object.keys(st.evs);
    $('#ish-mine').hidden = !ids.length;
    $('#ish-evs').innerHTML = ids.map(function (id) {
      var e = st.evs[id];
      return '<li><a href="#" data-ev="' + id + '"' + (id === st.cur && v === 'ev' ? ' aria-current="true"' : '') + '><b>' + esc(e.t || e.title || 'אירוע') + '</b><small>' + esc(e.when || '') + (e.n || (e.g && e.g.length) ? ' · ' + (e.n || e.g.length) + ' מוזמנים ברשימה' : '') + '</small></a></li>';
    }).join('');
  }
  $('#ish-evs').addEventListener('click', function (e) {
    var a = e.target.closest('[data-ev]'); if (!a) return; e.preventDefault();
    st.cur = a.getAttribute('data-ev'); save(); openEv();
  });
  $('#ish-new').addEventListener('click', function () { newForm(null, true); });
  $('#f-cancel').addEventListener('click', function () { if (cur()) openEv(); else newForm(); });

  // ---------- יצירה ועריכה ----------
  var editing = false;
  function newForm(ev, focus) {
    editing = !!ev; form.reset();
    $('#ish-form-h').textContent = ev ? 'עריכת פרטי האירוע' : 'אירוע חדש';
    $('#f-go').textContent = ev ? 'לשמור' : 'ליצור קישור לאישורי הגעה';
    $('#f-cancel').hidden = !Object.keys(st.evs).length;
    if (ev && data) { var d = data.d; form.elements.host.value = titleOf(d, ev); ['dt', 'tm', 'pl', 'ad'].forEach(function (k) { form.elements[k].value = d[k] || ''; }); }
    $('#f-err').hidden = true;
    showView('form');
    if (focus) setTimeout(function () { form.elements.host.focus(); }, 50);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#f-err'), el = form.elements;
    err.hidden = true;
    if (!el.host.value.trim()) { err.textContent = 'כתבו את שם האירוע'; err.hidden = false; el.host.focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(el.dt.value)) { err.textContent = 'בחרו תאריך'; err.hidden = false; el.dt.focus(); return; }
    var d = { host: el.host.value.trim(), dt: el.dt.value, tm: el.tm.value, pl: el.pl.value.trim(), ad: el.ad.value.trim() };
    var btn = $('#f-go'), label = btn.textContent; btn.disabled = true; btn.textContent = 'רגע…';
    var ev = cur(), p;
    if (editing && ev) {
      var full = Object.assign({}, data.d, d); // שומרים שדות אחרים של האירוע
      p = api('/ev/' + ev.id + '/update?t=' + encodeURIComponent(ev.tok), { d: full }).then(function () { ev.t = ''; used('edit'); });
    } else {
      p = api('/ev', { d: d, website: el.website.value }).then(function (j) {
        st.evs[j.id] = { id: j.id, tok: j.tok }; st.cur = j.id; used('create');
      });
    }
    p.then(function () { save(); openEv(); }, function (x) { err.textContent = x.message || 'לא הצלחנו להתחבר. בדקו את האינטרנט ונסו שוב.'; err.hidden = false; })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });

  // ---------- הלוח ----------
  function openEv() {
    var ev = cur(); if (!ev) { newForm(); return; }
    data = null; filter = 'all'; side = 'all'; srv = null; drawn = ''; round = {}; pic = { key: '', file: null }; picMsg('');
    $('#pic-prev').removeAttribute('src'); $('#pic-prev').hidden = true; $('#ev-pic-wa').hidden = true;
    $('#g-side').value = String(ev.mySide || 0);
    document.querySelectorAll('#ev-tabs [data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-f') === 'all' ? 'true' : 'false'); });
    $('#ev-title').textContent = ev.t || ev.title || 'טוען…'; $('#ev-when').textContent = ev.when || '';
    $('#ev-list').innerHTML = '<li class="eh-empty">טוען…</li>';
    showView('ev');
    drawGuests();
    load();
    try { window.scrollTo({ top: root.offsetTop - 70, behavior: 'smooth' }); } catch (e) {}
  }
  function load() {
    var ev = cur(); if (!ev) return Promise.resolve();
    $('#ev-err').hidden = true;
    var listErr = false;
    return Promise.all([
      api('/ev/' + ev.id + '/admin?t=' + encodeURIComponent(ev.tok)),
      loadList().catch(function () { listErr = true; })
    ]).then(function (r) {
      if (cur() !== ev) return;
      var j = r[0];
      data = j; ev.title = titleOf(j.d, ev); ev.when = whenText(j.d); save();
      // בלי לצייר מחדש כשאין שינוי, או באמצע בחירה/הקלדה (כדי שהתפריט לא ייסגר ביד)
      var sig = JSON.stringify([j.d, j.answers, srv && srv.v, (ev.q || []).length, j.img]), a = document.activeElement;
      if (sig !== drawn && !(a && root.contains(a) && /^(SELECT|INPUT)$/.test(a.tagName))) { drawn = sig; show(); }
      if (listErr) { $('#ev-err').textContent = 'רשימת המוזמנים המשותפת לא נטענה. התשובות מעודכנות; נסו "רענון" בעוד רגע.'; $('#ev-err').hidden = false; }
    }, function (x) {
      if (cur() !== ev) return;
      var gone = /לא נמצא|לא תקין|403|404/.test(x.message);
      $('#ev-err').textContent = gone ? 'האירוע הזה כבר לא נמצא בשרת (נמחק, או שעברו 30 יום מהאירוע). אפשר להסיר אותו מהרשימה שלכם.' : (x.message || 'לא הצלחנו להתחבר') + '. נסו "רענון" בעוד רגע.';
      $('#ev-err').hidden = false;
      if (gone) $('#ev-list').innerHTML = '<li class="eh-empty"><button class="btn btn-line" type="button" id="ev-forget">להסיר מהרשימה שלי</button></li>';
      else $('#ev-list').innerHTML = '';
    });
  }
  root.addEventListener('click', function (e) {
    if (e.target.id !== 'ev-forget') return;
    delete st.evs[st.cur]; st.cur = Object.keys(st.evs)[0] || ''; save();
    if (st.cur) openEv(); else newForm();
  });
  function rawAnswers() {
    if (!data) return [];
    return Object.keys(data.answers || {}).map(function (k) { return Object.assign({ id: k }, data.answers[k]); }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
  }
  // מי מהמוזמנים ענה: שיוך ידני, אחר כך הקוד מהקישור האישי, ואם אין – לפי השם. תשובה נספרת למוזמן אחד.
  // סימון ידני (g.m = {ok, c, t}: מי שענה בצ'אט) נחשב כתשובה, אלא אם המוזמן ענה בעצמו אחריו
  function resolve(L) {
    var G = (L || view()).g, A = rawAnswers(), m = matchRaw(G, A), drop = {}, extra = [];
    G.forEach(function (g) {
      if (!g.m || !data) return;
      var a = m[g.c], codes = [g.c].concat(g.al || []);
      if (a && Date.parse(a.ts) > g.m.t) return;
      if (a) drop[a.id] = 1;
      A.forEach(function (x) { if (x.g && codes.indexOf(x.g) >= 0 && Date.parse(x.ts) <= g.m.t) drop[x.id] = 1; });
      var man = { id: 'm_' + g.c, n: g.n, ok: g.m.ok, c: g.m.c, ts: new Date(g.m.t).toISOString(), g: g.c, man: 1 };
      extra.push(man); m[g.c] = man;
    });
    A = A.filter(function (a) { return !drop[a.id]; }).concat(extra).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
    return { A: A, m: m };
  }
  function answers(L) { return resolve(L).A; }
  function matchGuests(L) { return resolve(L).m; }
  function matchRaw(G, A) {
    var byId = {}, byG = {}, byN = {}, out = {}, taken = {};
    A.forEach(function (a) { byId[a.id] = a; if (a.g) { if (!byG[a.g]) byG[a.g] = a; } else { var k = norm(a.n); if (k) (byN[k] = byN[k] || []).push(a); } });
    function give(g, a) { if (a && !out[g.c] && !taken[a.id]) { out[g.c] = a; taken[a.id] = 1; } }
    G.forEach(function (g) { give(g, byId[g.a]); });
    G.forEach(function (g) { [g.c].concat(g.al || []).forEach(function (c) { give(g, byG[c]); }); });
    G.forEach(function (g) { (byN[norm(g.n)] || []).forEach(function (a) { give(g, a); }); });
    return out;
  }
  // שם דומה: כל המילים של השם הקצר נמצאות בארוך ("אלעד" / "אלעד כהן"). רק מציעים, לא משייכים לבד.
  function similar(a, b) {
    var x = norm(a).split(' '), y = norm(b).split(' ');
    if (x.length > y.length) { var t = x; x = y; y = t; }
    return x.join('').length > 1 && x.every(function (w) { return y.indexOf(w) >= 0; });
  }
  // לאיזה מוזמן שייכת כל תשובה (גם תשובה ישנה מאותו קישור אישי)
  function owners(L, m) {
    var o = {}, byC = {};
    L.g.forEach(function (g) { [g.c].concat(g.al || []).forEach(function (c) { byC[c] = g; }); if (m[g.c]) o[m[g.c].id] = g; });
    answers(L).forEach(function (a) { if (!o[a.id] && a.g && byC[a.g]) o[a.id] = byC[a.g]; });
    return o;
  }
  function sideOfAnswer(a, o) { var g = o[a.id]; return (g && g.sd) || a.s || 0; }
  function chip(a) {
    if (!a) return '<span class="chip wait">לא ענו</span>';
    if (a.ok === 1) return '<span class="chip yes">מגיעים' + (a.c > 1 ? ' · ' + a.c : '') + '</span>';
    if (a.ok === 2) return '<span class="chip maybe">אולי' + (a.c > 1 ? ' · ' + a.c : '') + '</span>';
    return '<span class="chip no">לא מגיעים</span>';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function people(L) { return L.reduce(function (s, a) { return s + (+a.c || 1); }, 0); }
  function show() {
    var ev = cur(), d = data.d, L = view(), m = matchGuests(L), own = owners(L, m);
    drawSides(L, m, own);
    var A = answers().filter(function (a) { return inSide(sideOfAnswer(a, own)); });
    var G = L.g.filter(function (g) { return inSide(g.sd); });
    var yes = A.filter(function (a) { return a.ok === 1; }), maybe = A.filter(function (a) { return a.ok === 2; }), no = A.filter(function (a) { return !a.ok; });
    var wait = G.filter(function (g) { return !m[g.c]; });
    $('#ev-title').textContent = titleOf(d, ev);
    $('#ev-when').textContent = whenText(d) + (noNav(d.pl) ? ' · ' + noNav(d.pl) : '');
    $('#ev-edit').hidden = ev.src === 'h'; // הזמנה מהמחולל: עורכים שם, כדי לא לדרוס את פרטי ההזמנה
    $('#st-people').textContent = people(yes); $('#st-yes').textContent = yes.length; $('#st-maybe').textContent = maybe.length; $('#st-no').textContent = no.length;
    $('#st-wait').textContent = wait.length; $('#st-wait-box').hidden = !L.g.length; $('#tab-wait').hidden = !L.g.length;
    var link = inviteUrl(ev), ul = $('#ev-list'), list;
    $('#ev-short').textContent = link.replace(/^https?:\/\//, '');
    $('#ev-view').href = guestBase(ev);
    var invite = inviteText(ev, d);
    drawPic(ev);
    $('#ev-wa').href = 'https://wa.me/?text=' + encodeURIComponent(invite + link);
    var rlink = side === '1' || side === '2' ? sideLink(ev, side) : link;
    $('#ev-remind').href = 'https://wa.me/?text=' + encodeURIComponent('תזכורת: ' + titleOf(d, ev) + ', ' + whenText(d) + ' 🎉\nעוד לא עניתם? כאן מאשרים הגעה בלחיצה: ' + rlink);
    $('#ev-self').href = 'https://wa.me/?text=' + encodeURIComponent('לוח אישורי ההגעה – ' + titleOf(d, ev) + ' (לשמור, לא להעביר לאורחים): ' + adminUrl(ev));
    [1, 2].forEach(function (i) {
      var el = $('#side-name-' + i); if (document.activeElement !== el) el.value = L.sides[i - 1];
      $('#side-wa-' + i).href = 'https://wa.me/?text=' + encodeURIComponent(invite + sideLink(ev, i));
    });
    if (filter === 'wait') {
      ul.innerHTML = wait.length ? wait.map(function (g) { return '<li class="eh-row"><span class="who">' + esc(g.n) + '</span>' + chip(null) + '</li>'; }).join('') : '<li class="eh-empty">כל המוזמנים ברשימה ענו 🎉</li>';
    } else {
      list = filter === 'yes' ? yes : filter === 'maybe' ? maybe : filter === 'no' ? no : A;
      var free = L.g.filter(function (g) { return !m[g.c]; });
      ul.innerHTML = list.length ? list.map(function (a) {
        var t = new Date(a.ts), g = own[a.id], from = g && norm(g.n) !== norm(a.n) ? ' <small class="meta">(' + esc(g.n) + ')</small>' : '';
        var sd = sideOfAnswer(a, own), tie = '';
        if (a.man) tie = '';
        else if (g && g.a === a.id) tie = '<button class="ish-link" type="button" data-unlink="' + g.c + '">ביטול השיוך</button>';
        else if (!g && L.g.length) tie = '<select class="ish-sel" data-link="' + a.id + '" aria-label="לשייך את ' + esc(a.n) + ' למוזמן ברשימה"><option value="">לשייך למוזמן ברשימה…</option>' +
          free.map(function (x) { return '<option value="' + x.c + '">' + esc(x.n) + (x.sd ? ' – ' + esc(sideName(x.sd, L)) : '') + '</option>'; }).join('') +
          [1, 2].map(function (i) { return '<option value="+' + i + '">+ מוזמן חדש: ' + esc(sideName(i, L)) + '</option>'; }).join('') + '</select>';
        return '<li class="eh-row"><span class="who">' + esc(a.n) + from + (sd ? ' <small class="side s' + sd + '">' + esc(sideName(sd, L)) + '</small>' : '') + '</span>' + chip(a) +
          (a.man ? '<span class="meta">✍️ סומן על ידכם</span>' : '') + (a.note ? '<span class="meta">💬 ' + esc(a.note) + '</span>' : '') + '<span class="meta">' + t.getDate() + '.' + (t.getMonth() + 1) + ' ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) + '</span>' +
          (tie ? '<span class="tie">' + tie + '</span>' : '') + '</li>';
      }).join('') : '<li class="eh-empty">' + (answers().length ? 'אין תשובות בסינון הזה.' : 'עוד אין תשובות. שלחו את הקישור לאורחים, והתשובות יופיעו כאן.') + '</li>';
    }
    drawGuests();
    showView('ev');
  }
  function inviteText(ev, d) { return titleOf(d, ev) + '\n' + whenText(d) + (noNav(d.pl) ? '\n' + noNav(d.pl) : '') + '\n\nנשמח לדעת אם תגיעו. אישור הגעה בלחיצה:\n'; }

  // ---------- תמונת ההזמנה ----------
  // נשמרת בשרת (מוקטנת ל-JPEG), מופיעה בתצוגה המקדימה של כל קישור ובדף האורחים, ואפשר לשלוח אותה יחד עם ההודעה.
  var pic = { key: '', file: null }; // הקובץ מוכן מראש: navigator.share דורש לחיצה טרייה
  function canFiles() { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] })); } catch (e) { return false; } }
  function drawPic(ev) {
    var img = data && data.img, key = img ? ev.id + ':' + img.v : '';
    $('#pic-prev').hidden = !img; $('#pic-del').hidden = !img;
    $('#pic-pick-t').textContent = img ? 'להחליף תמונה' : '🖼 להעלות תמונת הזמנה';
    if (img && $('#pic-prev').getAttribute('src') !== imgUrl(ev.id, img)) $('#pic-prev').src = imgUrl(ev.id, img);
    if (pic.key !== key) {
      pic = { key: key, file: null };
      if (img && canFiles()) fetch(imgUrl(ev.id, img)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
        if (pic.key !== key) return;
        pic.file = new File([b], 'hazmana.jpg', { type: 'image/jpeg' }); redraw();
      }).catch(function () { if (pic.key === key) pic.key = ''; });
    }
    document.querySelectorAll('#ev-pic-wa, [data-picside]').forEach(function (b) { b.hidden = !pic.file; });
    $('#pic-share-hint').hidden = !pic.file;
  }
  function sharePic(text, done) {
    if (!pic.file) return;
    navigator.share({ files: [pic.file], text: text }).then(function () { used('share_pic'); if (done) done(); }, function (x) {
      if (x && x.name !== 'AbortError') alert('השיתוף לא הצליח בדפדפן הזה. אפשר לשלוח בכפתור הווטסאפ הרגיל.');
    });
  }
  // הקטנה בטלפון לפני ההעלאה: JPEG עד 300KB בערך
  function shrink(file, square) { // square: תמונה ריבועית עם כל ההזמנה, לתצוגה מקדימה גדולה בווטסאפ
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('לא הצלחנו לקרוא את התמונה. בחרו קובץ JPG או PNG.')); };
      im.onload = function () {
        URL.revokeObjectURL(u);
        var max = square ? 1080 : 1350, q = 0.9;
        (function draw() {
          var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
          var w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
          c.width = square ? Math.max(w, h) : w; c.height = square ? Math.max(w, h) : h;
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
          if (square) { // השוליים בצבע הרקע של ההזמנה (לפי הפינה שלה)
            x.drawImage(im, 2, 2, 1, 1, 0, 0, c.width, c.height);
          }
          x.drawImage(im, Math.round((c.width - w) / 2), Math.round((c.height - h) / 2), w, h);
          c.toBlob(function (b) {
            if (!b) return no(new Error('לא הצלחנו לעבד את התמונה'));
            if (b.size <= 300 * 1024 || max <= 700) return ok(b);
            if (q > 0.72) q -= 0.08; else max = Math.round(max * 0.85);
            draw();
          }, 'image/jpeg', q);
        })();
      };
      im.src = u;
    });
  }
  function picMsg(t) { var m = $('#pic-msg'); m.textContent = t; m.hidden = !t; }
  $('#pic-file').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0], ev = cur(); e.target.value = '';
    if (!file || !ev || !data) return;
    picMsg('מעלים את התמונה…');
    var up = function (b, og) {
      return fetch(API + '/ev/' + ev.id + '/image?t=' + encodeURIComponent(ev.tok) + (og ? '&og=1' : ''), { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: b })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.img) throw new Error(j.error || 'ההעלאה לא הצליחה'); return j; }); }, function () { throw new Error(NET_ERR); });
    };
    Promise.all([shrink(file), shrink(file, true)]).then(function (b) {
      return up(b[0]).then(function () { return up(b[1], true); });
    }).then(function (j) {
      if (cur() !== ev) return;
      data.img = j.img; picMsg('התמונה נשמרה ✓ היא תופיע בתצוגה המקדימה של הקישורים ובדף האורחים.'); show(); used('image_up');
    }, function (x) { picMsg((x && x.message) || 'ההעלאה לא הצליחה'); });
  });
  $('#pic-del').addEventListener('click', function () {
    var ev = cur(); if (!ev || !data || !confirm('להסיר את תמונת ההזמנה?')) return;
    api('/ev/' + ev.id + '/noimage?t=' + encodeURIComponent(ev.tok), {}).then(function () { data.img = null; picMsg('התמונה הוסרה'); show(); }, function (x) { picMsg(x.message); });
  });
  $('#ev-pic-wa').addEventListener('click', function () { if (data) sharePic(inviteText(cur(), data.d) + inviteUrl(cur())); });
  document.querySelectorAll('[data-picside]').forEach(function (b) {
    b.addEventListener('click', function () { if (data) sharePic(inviteText(cur(), data.d) + sideLink(cur(), +b.getAttribute('data-picside'))); });
  });
  // סינון וסיכום לפי צד (מופיע רק כשמשתמשים בצדדים)
  function drawSides(L, m, own) {
    var A = answers(), on = L.sides[0] || L.sides[1] || L.g.some(function (g) { return g.sd; }) || A.some(function (a) { return a.s; });
    $('#ev-sides').hidden = !on; if (!on) { side = 'all'; return; }
    var rows = [1, 2, 0].map(function (i) {
      var mine = A.filter(function (a) { return sideOfAnswer(a, own) === i; });
      var G = L.g.filter(function (g) { return (g.sd || 0) === i; });
      return { i: i, has: i || mine.length || G.length, name: i ? sideName(i, L) : 'בלי צד',
        ppl: people(mine.filter(function (a) { return a.ok === 1; })), wait: G.filter(function (g) { return !m[g.c]; }).length, n: G.length };
    }).filter(function (r) { return r.has; });
    if (side === '0' && !rows.some(function (r) { return r.i === 0; })) side = 'all';
    $('#ev-side-tabs').innerHTML = [{ i: 'all', name: 'כל הצדדים' }].concat(rows).map(function (r) {
      return '<button type="button" data-side="' + r.i + '" aria-pressed="' + (side === String(r.i)) + '">' + esc(r.name) + '</button>';
    }).join('');
    $('#ev-side-sum').innerHTML = rows.map(function (r) {
      return '<li><b class="side s' + r.i + '">' + esc(r.name) + '</b> ' + r.ppl + ' אנשים מגיעים' + (r.n ? ' · ' + r.n + ' ברשימה, ' + r.wait + ' לא ענו' : '') + '</li>';
    }).join('');
  }
  $('#ev-sides').addEventListener('click', function (e) {
    var b = e.target.closest('[data-side]'); if (!b) return;
    side = b.getAttribute('data-side'); redraw(); used('side_filter');
  });
  [1, 2].forEach(function (i) {
    $('#side-name-' + i).addEventListener('change', function (e) { push([{ op: 'side', i: i, name: e.target.value.trim() }]); used('side_name'); });
    $('#side-copy-' + i).addEventListener('click', function (e) { copy(sideLink(cur(), i), e.currentTarget); used('copy_side'); });
    $('#side-wa-' + i).addEventListener('click', function () { used('share_side'); });
  });
  $('#ev-list').addEventListener('change', function (e) {
    var sel = e.target.closest('[data-link]'); if (!sel || !sel.value) return;
    var aid = sel.getAttribute('data-link'), v = sel.value; sel.blur();
    if (v.charAt(0) === '+') {
      var a = answers().filter(function (x) { return x.id === aid; })[0]; if (!a) return;
      push([{ op: 'add', g: { c: newCode(view().g), n: a.n, p: '', sd: +v.charAt(1), a: aid } }]);
    } else push([{ op: 'set', c: v, f: { a: aid } }]);
    used('link_answer');
  });
  $('#ev-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-unlink]'); if (b) push([{ op: 'set', c: b.getAttribute('data-unlink'), f: { a: '' } }]);
  });
  document.querySelectorAll('#ev-tabs [data-f]').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-f');
      document.querySelectorAll('#ev-tabs [data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (data) show();
    });
  });
  $('#ev-refresh').addEventListener('click', function () { drawn = ''; load(); used('refresh'); });
  $('#ev-edit').addEventListener('click', function () { if (data) newForm(cur()); });
  $('#ev-copy').addEventListener('click', function (e) { copy(inviteUrl(cur()), e.currentTarget); used('copy_link'); });
  $('#ev-wa').addEventListener('click', function () { used('share_wa'); });
  $('#ev-remind').addEventListener('click', function () { used('remind_all'); });
  $('#ev-self').addEventListener('click', function () { used('self'); });
  function visibleLoad() { if (document.visibilityState === 'visible' && !$('#ish-ev').hidden) load(); }
  document.addEventListener('visibilitychange', visibleLoad);
  window.addEventListener('online', visibleLoad);
  setInterval(visibleLoad, 30000); // כדי לראות מה בן או בת הזוג הוסיפו

  // ---------- רשימת המוזמנים ----------
  function newCode(G) {
    var codes = {}; G.forEach(function (g) { codes[g.c] = 1; });
    var c; do { c = rid(4); } while (codes[c]);
    return c;
  }
  function parseLines(txt) {
    var out = [];
    txt.split(/\r?\n/).forEach(function (line) {
      line = line.replace(/\t/g, ' ').trim(); if (!line) return;
      var pm = line.match(/(\+?\d[\d\s\-–]{7,}\d)/), p = pm ? pm[1].replace(/[^\d+]/g, '') : '';
      var n = (pm ? line.replace(pm[1], ' ') : line).replace(/^[\s,;:\-–|]+|[\s,;:\-–|]+$/g, '').replace(/\s*[,;|]\s*/g, ' ').replace(/\s+/g, ' ').slice(0, 60);
      if (!n && p) n = p;
      if (n) out.push({ n: n, p: p });
    });
    return out;
  }
  // בחירה מרובה מאנשי הקשר (Chrome באנדרואיד). במכשיר בלי תמיכה – הכפתור לא מופיע, ומדביקים כרגיל.
  (function () {
    var ta = $('#g-paste');
    if (!ta || !navigator.contacts || !navigator.contacts.select || !window.ContactsManager) return;
    var b = document.createElement('button'), h = document.createElement('p');
    b.type = 'button'; b.id = 'g-contacts'; b.className = 'btn btn-line btn-block'; b.textContent = '📇 לבחור מאנשי הקשר בטלפון';
    h.className = 'eh-hint'; h.textContent = 'מסמנים כמה שרוצים, בוחרים צד ולוחצים „להוסיף לרשימה”.';
    ta.parentNode.insertBefore(b, ta); ta.parentNode.insertBefore(h, ta);
    b.addEventListener('click', function () {
      navigator.contacts.select(['name', 'tel'], { multiple: true }).then(function (list) {
        var lines = (list || []).map(function (c) {
          var tels = (c.tel || []).map(function (t) { return String(t).replace(/[^\d+]/g, ''); }).filter(Boolean);
          var tel = tels.filter(function (t) { return /^(05|\+?9725)/.test(t); })[0] || tels[0] || '';
          return [String((c.name || [])[0] || '').replace(/\s+/g, ' ').trim(), tel].filter(Boolean).join(' ');
        }).filter(Boolean);
        if (!lines.length) return;
        ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + lines.join('\n');
        used('contacts_pick', { n: lines.length });
      }, function () {});
    });
  })();
  $('#g-add').addEventListener('click', function () {
    var ev = cur(), ta = $('#g-paste'); if (!ev) return;
    var L = parseLines(ta.value); if (!L.length) { ta.focus(); return; }
    var G = view().g, sd = +$('#g-side').value || 0, seen = {}, ops = [];
    G.forEach(function (g) { seen[norm(g.n) + '|' + telIntl(g.p)] = 1; });
    L.forEach(function (x) {
      var k = norm(x.n) + '|' + telIntl(x.p); if (seen[k]) return; seen[k] = 1;
      var g = { c: newCode(G), n: x.n, p: x.p, sd: sd }; G.push(g); ops.push({ op: 'add', g: g });
    });
    ta.value = ''; ev.mySide = sd; save();
    used('guests_add', { n: ops.length });
    push(ops);
  });
  $('#g-bulk').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bulk]'); if (!b) return;
    var i = +b.getAttribute('data-bulk');
    push(view().g.filter(function (g) { return !g.sd; }).map(function (g) { return { op: 'set', c: g.c, f: { sd: i } }; }));
    used('side_bulk');
  });
  // הרשימה מחולקת: מחכים לתשובה (עם הזמנה / תזכורת אישית), אולי, אישרו, לא מגיעים.
  // g.s = מתי נפתחה לו הודעה בפעם האחרונה (רק בטלפון), כדי לדעת אם לשלוח הזמנה או תזכורת.
  function dm(ts) { var t = new Date(ts); return t.getDate() + '.' + (t.getMonth() + 1); }
  function waText(ev, g, a, d) {
    var link = personalUrl(ev, g), t = titleOf(d, ev) + ', ' + whenText(d);
    if (a && a.ok === 2) return 'שלום ' + g.n + '!\nתזכורת קטנה: ' + t + '.\nסימנתם "אולי". כשתדעו, אפשר לעדכן כאן בלחיצה:\n' + link;
    if (g.s) return 'שלום ' + g.n + '! 🎉\nתזכורת: ' + t + '.\nעוד לא קיבלנו מכם תשובה. נשמח לדעת אם תגיעו, בלחיצה כאן:\n' + link;
    return 'שלום ' + g.n + '!\nהוזמנתם: ' + t + '.\nנשמח לדעת אם תגיעו. אישור הגעה בלחיצה:\n' + link;
  }
  function waHref(ev, g, a, d) { var tel = telIntl(g.p); return tel ? 'https://wa.me/' + tel + '?text=' + encodeURIComponent(waText(ev, g, a, d)) : ''; }
  function needs(g, m) { var a = m[g.c]; return !a || a.ok === 2; }
  var folded = { yes: true, no: true }; // מי שאישר או לא מגיע לא מופיע ברשימת התזכורות, אלא בלחיצה
  var round = {}; // מי כבר נפתח בסבב הנוכחי של "הבא בתור"
  function nextInQueue(G, m) {
    return G.filter(function (g) { return !m[g.c] && telIntl(g.p) && !round[g.c]; })[0] ||
      G.filter(function (g) { return m[g.c] && m[g.c].ok === 2 && telIntl(g.p) && !round[g.c]; })[0] || null;
  }
  function drawGuests() {
    var ev = cur(), ul = $('#g-list'); if (!ev) return;
    var L = view(), m = data ? matchGuests(L) : {};
    var own = data ? owners(L, m) : {}, loose = data ? answers(L).filter(function (a) { return !a.man && !own[a.id]; }) : [];
    var G = L.g.filter(function (g) { return inSide(g.sd); }), d = data ? data.d : {};
    var bare = L.g.filter(function (g) { return !g.sd; }).length;
    $('#g-bulk').hidden = !bare;
    $('#g-bulk').innerHTML = !bare ? '' : '<span>' + bare + ' בלי צד. לשייך את כולם ל:</span>' + [1, 2].map(function (i) { return '<button class="btn btn-line" type="button" data-bulk="' + i + '">' + esc(sideName(i, L)) + '</button>'; }).join('');
    [1, 2].forEach(function (i) { $('#g-side').options[i].textContent = sideName(i, L); });
    var waiting = (ev.q || []).length && !sending;
    $('#g-sync').hidden = !waiting;
    $('#g-sync').textContent = waiting ? 'יש שינויים שעוד לא נשמרו בשרת. הם שמורים בטלפון ויישלחו כשהחיבור יחזור.' : '';
    var sug = {};
    G.forEach(function (g) {
      if (m[g.c]) return;
      var hit = loose.filter(function (x) { return !(ev.nope || {})[g.c + ':' + x.id] && similar(g.n, x.n); }).slice(0, 3);
      if (hit.length) sug[g.c] = hit;
    });
    function row(g) {
      var a = m[g.c], act = '', meta = [];
      if (data && needs(g, m)) {
        var href = waHref(ev, g, a, d), lbl = (a || g.s) ? 'תזכורת' : 'הזמנה';
        act = href ? '<a class="go" href="' + href + '" target="_blank" rel="noopener" data-wa="' + g.c + '"><svg class="ic"><use href="#wa"/></svg> ' + lbl + '</a>'
          : '<button class="go line" type="button" data-copy="' + g.c + '">העתקת קישור</button>';
        if (pic.file) act = '<button class="go line" type="button" data-pic="' + g.c + '" aria-label="' + lbl + ' עם תמונת ההזמנה ל' + esc(g.n) + '">🖼 עם תמונה</button>' + act;
        if (a) act = chip(a) + act;
      } else if (a) act = chip(a);
      if (g.s && needs(g, m)) meta.push('נשלח ' + dm(g.s));
      if (g.p) meta.push('<span dir="ltr">' + esc(g.p) + '</span>');
      var pick = '<select class="ish-sel s' + (g.sd || 0) + '" data-sd="' + g.c + '" aria-label="צד של ' + esc(g.n) + '">' + [0, 1, 2].map(function (i) { return '<option value="' + i + '"' + ((g.sd || 0) === i ? ' selected' : '') + '>' + (i ? esc(sideName(i, L)) : 'בלי צד') + '</option>'; }).join('') + '</select>';
      var mark = '';
      if (data) {
        var opt = function (v, t) { return '<option value="' + v + '">' + t + '</option>'; }, yes = '';
        for (var k = 1; k <= 12; k++) yes += opt('1:' + k, k === 1 ? 'מגיעים – אחד' : 'מגיעים – ' + k);
        mark = '<select class="ish-sel ish-mark" data-mark="' + g.c + '" aria-label="לסמן תשובה של ' + esc(g.n) + '"><option value="">' + (a ? '✏️ לשנות תשובה…' : '✏️ לסמן מה ענו…') + '</option>' +
          opt('0', 'לא מגיעים') + opt('2', 'אולי') + yes + (g.m ? opt('x', 'לבטל את הסימון שלי') : '') +
          (!a && loose.length ? '<optgroup label="כבר ענו בקישור בשם אחר:">' + loose.map(function (x) { return opt('a:' + x.id, esc(x.n)); }).join('') + '</optgroup>' : '') + '</select>';
      }
      var ask = (sug[g.c] || []).map(function (x) {
        return '<span class="ish-ask"><b>ענו בשם „' + esc(x.n) + '”: ' + statusText(x) + (x.ok && x.c > 1 ? ' · ' + x.c : '') + '. זה ' + esc(g.n) + '?</b>' +
          '<button class="go" type="button" data-tie="' + x.id + '" data-c="' + g.c + '">כן, לחבר</button>' +
          '<button class="go line" type="button" data-nope="' + x.id + '" data-c="' + g.c + '">לא</button></span>';
      }).join('');
      return '<li class="' + (a && a.ok !== 2 ? 'ans' : '') + '"><span class="nm">' + esc(g.n) + '</span><span class="acts">' + act + '</span><button class="x" type="button" data-del="' + g.c + '" aria-label="להסיר את ' + esc(g.n) + '">×</button><span class="sub">' + pick + (meta.length ? '<span>' + meta.join(' · ') + '</span>' : '') + mark + '</span>' + ask + '</li>';
    }
    if (!data) { ul.innerHTML = G.map(row).join(''); }
    else {
      var groups = [
        ['wait', 'מחכים לתשובה', G.filter(function (g) { return !m[g.c]; })],
        ['maybe', 'אמרו "אולי"', G.filter(function (g) { return m[g.c] && m[g.c].ok === 2; })],
        ['yes', 'אישרו הגעה', G.filter(function (g) { return m[g.c] && m[g.c].ok === 1; })],
        ['no', 'לא מגיעים', G.filter(function (g) { return m[g.c] && !m[g.c].ok; })]
      ];
      ul.innerHTML = groups.filter(function (x) { return x[2].length; }).map(function (x) {
        var ppl = x[0] === 'yes' ? ' · ' + x[2].reduce(function (s, g) { return s + (+m[g.c].c || 1); }, 0) + ' אנשים' : '';
        var head = x[1] + ' (' + x[2].length + ppl + ')', f = x[0] === 'yes' || x[0] === 'no';
        if (f) head = '<button type="button" data-fold="' + x[0] + '" aria-expanded="' + !folded[x[0]] + '">' + head + (folded[x[0]] ? ' – להציג ▾' : ' – להסתיר ▴') + '</button>';
        return '<li class="gh gh-' + x[0] + '">' + head + '</li>' + (f && folded[x[0]] ? '' : x[2].map(row).join(''));
      }).join('');
    }
    var n = G.length, ans = G.filter(function (g) { return m[g.c]; }).length, left = G.filter(function (g) { return needs(g, m); }).length;
    $('#g-sum').hidden = !n;
    $('#g-sum').textContent = !n ? '' : !data ? 'טוען תשובות…' : 'ענו ' + ans + ' מתוך ' + n + '. ' + (left ? 'מי שמאשר עובר לבד ל"אישרו הגעה". ליד מי שעוד לא ענה יש כפתור הזמנה או תזכורת, וההודעה האישית נפתחת בווטסאפ. אתם לוחצים שלח.' : 'כולם ענו 🎉');
    var q = $('#g-next'), nx = data ? nextInQueue(G.filter(function (g) { return !sug[g.c]; }), m) : null; // עם התאמה פתוחה: קודם מחליטים
    q.hidden = !data || !left;
    if (nx) {
      var lbl = m[nx.c] ? 'תזכורת' : nx.s ? 'תזכורת' : 'הזמנה';
      q.href = waHref(ev, nx, m[nx.c], d); q.setAttribute('data-wa', nx.c); q.removeAttribute('aria-disabled');
      q.innerHTML = '<svg class="ic"><use href="#wa"/></svg> הבא בתור: ' + lbl + ' ל' + esc(nx.n);
    } else if (data && left) {
      q.removeAttribute('href'); q.removeAttribute('data-wa'); q.setAttribute('aria-disabled', 'true');
      q.textContent = Object.keys(sug).length ? 'ברשימה יש שמות דומים: אשרו „כן” או „לא” לפני תזכורת' : Object.keys(round).length ? 'עברתם על כולם בסבב הזה ✓ (לחיצה מתחילה סבב חדש)' : 'למי שלא ענה אין טלפון ברשימה: העתיקו לו קישור';
    }
  }
  $('#g-next').addEventListener('click', function (e) {
    var q = e.currentTarget, c = q.getAttribute('data-wa');
    if (!c) { e.preventDefault(); if (Object.keys(round).length) { round = {}; drawGuests(); } return; }
    round[c] = 1; markSent(c); used('remind_next');
  });
  function markSent(c) {
    var ev = cur();
    ev.q = (ev.q || []).concat({ op: 'set', c: c, f: { s: Date.now() } }); save();
    setTimeout(function () { redraw(); flush(); }, 400);
  }
  $('#g-list').addEventListener('click', function (e) {
    var ev = cur(), b = e.target.closest('button,a'); if (!b || !ev) return;
    if (b.hasAttribute('data-tie')) {
      push([{ op: 'set', c: b.getAttribute('data-c'), f: { a: b.getAttribute('data-tie'), m: null } }]); used('suggest_yes');
    } else if (b.hasAttribute('data-nope')) {
      ev.nope = ev.nope || {}; ev.nope[b.getAttribute('data-c') + ':' + b.getAttribute('data-nope')] = 1; save(); drawGuests(); used('suggest_no');
    } else if (b.hasAttribute('data-fold')) {
      var fk = b.getAttribute('data-fold'); folded[fk] = !folded[fk]; drawGuests();
    } else if (b.hasAttribute('data-del')) {
      var c = b.getAttribute('data-del');
      var del = view().g.filter(function (x) { return x.c === c; })[0];
      if (del && confirm('להסיר את ' + del.n + ' מהרשימה? ההסרה תהיה גם אצל בן או בת הזוג.')) push([{ op: 'del', c: c }]);
    } else if (b.hasAttribute('data-pic')) {
      var pc = b.getAttribute('data-pic'), pg = view().g.filter(function (x) { return x.c === pc; })[0];
      if (pg && data) sharePic(waText(ev, pg, matchGuests()[pc], data.d), function () { markSent(pc); });
    } else if (b.hasAttribute('data-copy')) {
      var g = view().g.filter(function (x) { return x.c === b.getAttribute('data-copy'); })[0];
      if (g) { copy(personalUrl(ev, g), b); used('copy_personal'); }
    } else if (b.hasAttribute('data-wa')) { markSent(b.getAttribute('data-wa')); used('remind_one'); }
  });

  $('#g-list').addEventListener('change', function (e) {
    var mk = e.target.closest('[data-mark]');
    if (mk) {
      var v = mk.value, code = mk.getAttribute('data-mark'); mk.blur();
      if (!v) return;
      if (v.slice(0, 2) === 'a:') push([{ op: 'set', c: code, f: { a: v.slice(2), m: null } }]);
      else push([{ op: 'set', c: code, f: { m: v === 'x' ? null : { ok: +v.charAt(0), c: v.charAt(0) === '1' ? +v.slice(2) : v === '2' ? 1 : 0, t: Date.now() } } }]);
      used('mark_answer');
      return;
    }
    var sel = e.target.closest('[data-sd]'); if (!sel) return;
    var c = sel.getAttribute('data-sd'), sd = +sel.value; sel.blur();
    push([{ op: 'set', c: c, f: { sd: sd } }]); used('side_set');
  });

  // ---------- סיכום, ייצוא ומחיקה ----------
  function statusText(a) { return !a ? 'לא ענו' : a.ok === 1 ? 'מגיעים' : a.ok === 2 ? 'אולי' : 'לא מגיעים'; }
  $('#ev-copylist').addEventListener('click', function (e) {
    if (!data) return;
    var ev = cur(), A = answers(), L0 = view(), m = matchGuests(L0), own = owners(L0, m), out = [titleOf(data.d, ev), whenText(data.d), ''];
    var bySide = !$('#ev-sides').hidden, tag = function (sd) { return bySide && sd ? ' (' + sideName(sd, L0) + ')' : ''; };
    if (bySide) { [1, 2].forEach(function (i) { out.push(sideName(i, L0) + ': ' + people(A.filter(function (a) { return a.ok === 1 && sideOfAnswer(a, own) === i; })) + ' אנשים מגיעים'); }); out.push(''); }
    [[1, 'מגיעים'], [2, 'אולי'], [0, 'לא מגיעים']].forEach(function (s) {
      var L = A.filter(function (a) { return (a.ok || 0) === s[0]; });
      if (!L.length) return;
      var sum = s[0] ? ' (' + L.reduce(function (t, a) { return t + (+a.c || 1); }, 0) + ' אנשים)' : '';
      out.push(s[1] + ' – ' + L.length + sum + ':');
      L.forEach(function (a) { out.push('• ' + a.n + tag(sideOfAnswer(a, own)) + (a.c > 1 ? ' – ' + a.c : '') + (a.note ? ' – ' + a.note : '')); });
      out.push('');
    });
    var W = L0.g.filter(function (g) { return !m[g.c]; });
    if (W.length) { out.push('עוד לא ענו – ' + W.length + ':'); W.forEach(function (g) { out.push('• ' + g.n + tag(g.sd)); }); }
    copy(out.join('\n').trim(), e.currentTarget); used('copy_list');
  });
  $('#ev-csv').addEventListener('click', function () {
    if (!data) return;
    var ev = cur(), A = answers(), L0 = view(), m = matchGuests(L0), own = owners(L0, m);
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var sn = function (sd) { return sd ? sideName(sd, L0) : ''; };
    var used2 = {}, rows = [['שם', 'תשובה', 'כמה', 'הערה', 'מהרשימה', 'טלפון', 'מתי', 'צד']];
    L0.g.forEach(function (g) { var a = m[g.c]; if (a) used2[a.id] = 1; rows.push([a ? a.n : g.n, statusText(a), a && a.ok ? a.c : '', a ? a.note : '', g.n, g.p, a ? a.ts.slice(0, 16).replace('T', ' ') : '', sn(g.sd || (a && a.s))]); });
    A.forEach(function (a) { if (!used2[a.id]) rows.push([a.n, statusText(a), a.ok ? a.c : '', a.note, own[a.id] ? own[a.id].n : '', '', a.ts.slice(0, 16).replace('T', ' '), sn(sideOfAnswer(a, own))]); });
    var csv = '﻿' + rows.map(function (r) { return r.map(q).join(','); }).join('\r\n');
    var el = document.createElement('a'); el.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    el.download = 'ishurei-hagaa-' + (data.d.dt || ev.id) + '.csv'; document.body.appendChild(el); el.click(); setTimeout(function () { el.remove(); }, 1000);
    used('csv');
  });
  $('#ev-del').addEventListener('click', function () {
    var ev = cur(); if (!ev) return;
    if (!confirm('למחוק את האירוע, את כל התשובות ואת רשימת המוזמנים עכשיו? אי אפשר לשחזר, וזה נמחק גם אצל בן או בת הזוג.')) return;
    api('/ev/' + ev.id + '/delete?t=' + encodeURIComponent(ev.tok), {}).then(function () {
      delete st.evs[ev.id]; st.cur = Object.keys(st.evs)[0] || ''; save(); used('delete');
      if (st.cur) openEv(); else newForm();
    }, function (x) { alert(x.message); });
  });

  // ---------- התחלה ----------
  if (cur()) openEv();
  else {
    var ids = Object.keys(st.evs);
    if (ids.length) { st.cur = ids[0]; openEv(); } else newForm();
  }
  // השרת לא זמין (חסום ברשת, או נפל): מסתירים את הטופס ומציעים את הרשימה הפשוטה
  api('/ev/ping00').catch(function (x) {
    if (!x.net) return;
    $('#ish-off').hidden = false;
    if (!Object.keys(st.evs).length) form.hidden = true;
  });
  window.__ish = { st: function () { return st; }, list: view, parseLines: parseLines, norm: norm, load: load };
})();
