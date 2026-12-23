// מחולל הודעה לברית – גילעד רחמים המוהל
// שני מצבים באותו קובץ: המחולל (/mohel/hazmana/) ודף האורחים (/mohel/hazmana/v/#d=...).
// ההזמנה מצוירת על canvas (אותו ציור בתצוגה, בתמונה להורדה ובדף האורחים).
// הפרטים לא יוצאים מהטלפון, חוץ מטופס ההרשמה (שם/טלפון/מייל) שנשלח לצינור הלידים.
(function () {
  'use strict';
  // שפה: עברית (ברירת מחדל) / רוסית / אנגלית / צרפתית לפי <html lang>. בעברית הכול יוצא בדיוק כמו קודם.
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  if (!/^(he|ru|en|fr)$/.test(L)) L = 'he';
  var T = function (o) { return o[L] || o.he; };
  // שפת הנוסח של ההזמנה: d.lg (נשמר בקישור), אחרת ?l= בדף האורחים/הניהול (הקישור הקצר), אחרת שפת הדף
  var QL = ''; try { QL = new URLSearchParams(location.search).get('l') || ''; } catch (e) {}
  var DL = (/^(ru|en|fr)$/.test(QL) && /\/hazmana\/(v|m)\//.test(location.pathname)) ? QL : L;
  function lgOf(d) { var l = d && d.lg; return /^(he|ru|en|fr)$/.test(l || '') ? l : DL; }
  var HZ_PATH = { he: '/mohel/hazmana/', ru: '/mohel/ru/hazmana/', en: '/mohel/en/hazmana/', fr: '/mohel/fr/hazmana/' };
  var W = 1080, H = 1350;
  var SERIF = '"Frank Ruhl Libre", "David Libre", serif', SANS = '"Assistant", system-ui, sans-serif';
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  var GILAD_WA = '972584049049';
  var GUIDE = '/mohel/madrich/hamadrich-lekrat-huledet-haben.pdf';
  // אישורי הגעה: Worker ב-Cloudflare (tools/rsvp-worker). מקומית – wrangler dev על 8787.
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8787' : 'https://mohel-rsvp.gilad4049.workers.dev';
  var EV_STORE = 'mohel-hazmana-ev';

  function ev(name, params) { if (window.gtag) window.gtag('event', name, params || {}); }
  function api(path, body, method) {
    var o = { method: method || (body ? 'POST' : 'GET'), headers: {} };
    if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
    return fetch(API + path, o).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; }); });
  }

  // ---------- תאריך עברי (כמו במחשבון מועד הברית) ----------
  var enFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  var MONTHS = { tishri: 'תשרי', tishrei: 'תשרי', heshvan: 'חשוון', cheshvan: 'חשוון', kislev: 'כסלו', tevet: 'טבת', shevat: 'שבט', 'adar i': 'אדר א׳', 'adar ii': 'אדר ב׳', adar: 'אדר', nisan: 'ניסן', iyar: 'אייר', sivan: 'סיוון', tamuz: 'תמוז', av: 'אב', elul: 'אלול' };
  function gem(n) {
    var ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hunds = ['', 'ק', 'ר', 'ש', 'ת'];
    var s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    s += hunds[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }
  function hebrew(d) {
    var o = {};
    enFmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    var mon = MONTHS[(o.month || '').toLowerCase()] || o.month;
    return gem(parseInt(o.day, 10)) + ' ב' + mon + ' ' + gem(parseInt(o.year, 10) % 1000);
  }
  function parseDate(s) { // 'YYYY-MM-DD' → Date בצהריים (שעון מקומי), כדי שלא ייפול על יום אחר
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null;
  }
  function greg(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  // תאריך עברי ולועזי ברוסית/אנגלית/צרפתית (בעברית – hebrew/greg כמו קודם)
  var HM_X = {
    ru: { tishri: 'тишрея', tishrei: 'тишрея', heshvan: 'хешвана', cheshvan: 'хешвана', kislev: 'кислева', tevet: 'тевета', shevat: 'швата', 'adar i': 'адара I', 'adar ii': 'адара II', adar: 'адара', nisan: 'нисана', iyar: 'ияра', sivan: 'сивана', tamuz: 'тамуза', av: 'ава', elul: 'элуля' },
    en: { tishri: 'Tishrei', tishrei: 'Tishrei', heshvan: 'Cheshvan', cheshvan: 'Cheshvan', kislev: 'Kislev', tevet: 'Tevet', shevat: 'Shevat', 'adar i': 'Adar I', 'adar ii': 'Adar II', adar: 'Adar', nisan: 'Nisan', iyar: 'Iyar', sivan: 'Sivan', tamuz: 'Tammuz', av: 'Av', elul: 'Elul' },
    fr: { tishri: 'Tichri', tishrei: 'Tichri', heshvan: 'Hechvan', cheshvan: 'Hechvan', kislev: 'Kislev', tevet: 'Tévet', shevat: 'Chevat', 'adar i': 'Adar I', 'adar ii': 'Adar II', adar: 'Adar', nisan: 'Nissan', iyar: 'Iyar', sivan: 'Sivan', tamuz: 'Tamouz', av: 'Av', elul: 'Eloul' }
  };
  var GM_X = {
    ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
  };
  function hebrewL(d, l) {
    if (!HM_X[l]) return hebrew(d);
    var o = {};
    enFmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return parseInt(o.day, 10) + ' ' + (HM_X[l][(o.month || '').toLowerCase()] || o.month) + ' ' + o.year;
  }
  function gregL(d, l) {
    if (l === 'ru') return d.getDate() + ' ' + GM_X.ru[d.getMonth()] + ' ' + d.getFullYear();
    if (l === 'en') return GM_X.en[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    if (l === 'fr') return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + GM_X.fr[d.getMonth()] + ' ' + d.getFullYear();
    return greg(d);
  }
  // fm: heb / greg / both. l: שפת הנוסח (ריק = עברית)
  function dateText(d, fm, l) {
    if (l && l !== 'he') {
      if (fm === 'greg') return gregL(d, l);
      if (fm === 'heb') return hebrewL(d, l);
      return hebrewL(d, l) + ' (' + gregL(d, l) + ')';
    }
    if (fm === 'greg') return greg(d);
    if (fm === 'heb') return hebrew(d);
    return hebrew(d) + ' (' + greg(d) + ')';
  }
  function hm(t) { return (t || '').replace(/^0(\d)/, '$1'); } // 09:15 → 9:15
  function hmL(t, l) { return l === 'fr' ? hm(t).replace(':', 'h') : hm(t); } // בצרפתית: 9h15

  // ---------- איזו שמחה: ברית מילה / זבד הבת / פדיון הבן ----------
  // k = brit (ברירת מחדל) / zeved / pidyon. כל מה שתלוי בסוג יושב כאן, כדי שהציור, הוואטסאפ, היומן, המודעה ודף האורחים ישתמשו באותו מקור.
  var KINDS = {
    brit: {
      slug: 'brit', full: 'ברית המילה', title: 'ברית המילה', the: 'הברית', name: 'ברית מילה', lead: 'מחולל הודעה לברית', born: 'נולד',
      open: ['בשבח והודיה לה׳ יתברך', 'אנו שמחים לבשר על הולדת בננו', 'ונשמח לשתף אתכם בשמחת הכנסתו בבריתו של אברהם אבינו'],
      wa: ['בשבח והודיה לה׳ יתברך, אנו שמחים לבשר על הולדת בננו 🎉', 'ברית המילה תתקיים בעזרת ה׳ '],
      seudah: 'לאחר הברית תתקיים סעודת מצווה', bless: 'שיגדל לתורה, לחופה ולמעשים טובים', baby: 'לתינוק',
      verses: ['', 'וּבַיּוֹם הַשְּׁמִינִי יִמּוֹל בְּשַׂר עָרְלָתוֹ', 'אַשְׁרֵי תִּבְחַר וּתְקָרֵב יִשְׁכֹּן חֲצֵרֶיךָ', 'כְּשֵׁם שֶׁנִּכְנַס לַבְּרִית כֵּן יִכָּנֵס לְתוֹרָה וּלְחֻפָּה וּלְמַעֲשִׂים טוֹבִים', 'הַמַּלְאָךְ הַגֹּאֵל אֹתִי מִכָּל רָע יְבָרֵךְ אֶת הַנְּעָרִים'],
      srcs: ['', 'ויקרא יב, ג', 'תהלים סה, ה', 'מנוסח הברכה בברית', 'בראשית מח, טז']
    },
    zeved: {
      slug: 'zeved', full: 'זבד הבת', title: 'זבד הבת', sub: 'וקריאת השם', the: 'זבד הבת', name: 'זבד הבת', lead: 'מחולל הודעה לזבד הבת', born: 'נולדה',
      open: ['בשמחה ובהודיה לה׳ יתברך', 'אנו שמחים לבשר על הולדת בתנו', 'ונשמח לשתף אתכם בשמחת'],
      wa: ['בשמחה ובהודיה לה׳ יתברך, אנו שמחים לבשר על הולדת בתנו 🎀', 'נשמח לשתף אתכם בזבד הבת וקריאת השם, בעזרת ה׳ '],
      seudah: 'קידוש וסעודה לאחר התפילה', bless: 'שתגדל לתורה, לחופה ולמעשים טובים', baby: 'לתינוקת',
      verses: ['', 'זְבָדַנִי אֱלֹהִים אֹתִי זֵבֶד טוֹב', 'בְּרוּכָה אַתְּ לַיי בִּתִּי', 'כָּל כְּבוּדָּה בַת מֶלֶךְ פְּנִימָה'],
      srcs: ['', 'בראשית ל, כ', 'רות ג, י', 'תהלים מה, יד']
    },
    pidyon: {
      slug: 'pidyon', full: 'פדיון הבן', title: 'פדיון הבן', the: 'הפדיון', name: 'פדיון הבן', lead: 'מחולל הודעה לפדיון הבן', born: 'נולד',
      open: ['בשמחה ובהודיה לה׳ יתברך', 'על הולדת בננו בכורנו', 'נשמח לשתף אתכם במצוות'],
      wa: ['בשמחה ובהודיה לה׳ יתברך על הולדת בננו בכורנו 🎉', 'נשמח לשתף אתכם במצוות פדיון הבן, שתתקיים בעזרת ה׳ '],
      seudah: 'לאחר הפדיון, סעודת מצווה', bless: 'שיגדל לתורה, לחופה ולמעשים טובים', baby: 'לתינוק',
      verses: ['', 'קַדֶּשׁ לִי כָל בְּכוֹר', 'וְכֹל בְּכוֹר אָדָם בְּבָנֶיךָ תִּפְדֶּה'],
      srcs: ['', 'שמות יג, ב', 'שמות יג, יג']
    }
  };
  // נוסח ההזמנה ברוסית/אנגלית/צרפתית (לא ליטורגיה; הפסוקים עצמם נשארים בעברית). slug/lead/born/verses/baby – מהעברית.
  var KINDS_X = {
    ru: {
      brit: {
        full: 'брит-мила', title: 'Брит-мила', the: 'брит-мила', name: 'брит-мила',
        open: ['С благодарностью Всевышнему', 'мы рады сообщить о рождении нашего сына', 'и будем рады разделить с вами радость его вступления в союз Авраама, отца нашего'],
        wa: ['С благодарностью Всевышнему мы рады сообщить о рождении нашего сына 🎉', 'Брит-мила состоится с помощью Всевышнего '],
        seudah: 'После брит-милы – праздничная трапеза (сеуда мицва)', bless: 'Пусть растёт для Торы, хупы и добрых дел',
        srcs: ['', 'Ваикра 12:3', 'Теилим 65:5', 'Из благословения на брит-миле', 'Берешит 48:16'],
        vlab: ['', 'У-ва-йом а-шмини имоль бсар орлато (Ваикра 12:3)', 'Ашрей тивхар у-текарев ишкон хацерейха (Теилим 65:5)', 'Ке-шем ше-нихнас ла-брит, кен иканес ле-Тора у-ле-хупа у-ле-маасим товим', 'А-малах а-гоэль оти ми-коль ра (Берешит 48:16)']
      },
      zeved: {
        full: 'зевед а-бат', title: 'Зевед а-бат', sub: 'и наречение имени', the: 'зевед а-бат', name: 'зевед а-бат',
        open: ['С радостью и благодарностью Всевышнему', 'мы рады сообщить о рождении нашей дочери', 'и будем рады разделить с вами праздник'],
        wa: ['С радостью и благодарностью Всевышнему мы рады сообщить о рождении нашей дочери 🎀', 'Будем рады разделить с вами зевед а-бат и наречение имени, с помощью Всевышнего '],
        seudah: 'Кидуш и трапеза после молитвы', bless: 'Пусть растёт для Торы, хупы и добрых дел',
        srcs: ['', 'Берешит 30:20', 'Рут 3:10', 'Теилим 45:14'],
        vlab: ['', 'Зевадани Элоким оти зевед тов (Берешит 30:20)', 'Бруха ат ла-Шем бити (Рут 3:10)', 'Коль кевуда бат мелех пнима (Теилим 45:14)']
      },
      pidyon: {
        full: 'пидьон а-бен', title: 'Пидьон а-бен', sub: 'выкуп первенца', the: 'пидьон а-бен', name: 'пидьон а-бен',
        open: ['С радостью и благодарностью Всевышнему', 'за рождение нашего сына-первенца', 'будем рады разделить с вами заповедь'],
        wa: ['С радостью и благодарностью Всевышнему за рождение нашего сына-первенца 🎉', 'Будем рады разделить с вами заповедь пидьон а-бен, которая состоится с помощью Всевышнего '],
        seudah: 'После пидьона – праздничная трапеза (сеуда мицва)', bless: 'Пусть растёт для Торы, хупы и добрых дел',
        srcs: ['', 'Шмот 13:2', 'Шмот 13:13'],
        vlab: ['', 'Кадеш ли холь бехор (Шмот 13:2)', 'Ве-холь бехор адам бе-ванеха тифде (Шмот 13:13)']
      }
    },
    en: {
      brit: {
        full: 'brit milah', title: 'Brit Milah', the: 'the brit', name: 'brit milah',
        open: ['With praise and thanks to G-d', 'we are happy to announce the birth of our son', 'and would be glad to share with you the joy of his entry into the covenant of Abraham our father'],
        wa: ['With praise and thanks to G-d, we are happy to announce the birth of our son 🎉', 'The brit milah will take place, G-d willing, '],
        seudah: 'A seudat mitzvah (festive meal) will follow the brit', bless: 'May he grow to Torah, to the chuppah and to good deeds',
        srcs: ['', 'Leviticus 12:3', 'Psalms 65:5', 'From the brit milah blessing', 'Genesis 48:16'],
        vlab: ['', 'U-va-yom ha-shmini yimol besar orlato (Leviticus 12:3)', 'Ashrei tivchar u-tekarev yishkon chatzerecha (Psalms 65:5)', 'Ke-shem she-nichnas la-brit, ken yikanes le-Torah u-le-chuppah u-le-maasim tovim', 'Ha-malach ha-goel oti mi-kol ra (Genesis 48:16)']
      },
      zeved: {
        full: 'Zeved Habat', title: 'Zeved Habat', sub: 'and baby naming', the: 'the Zeved Habat', name: 'Zeved Habat',
        open: ['With joy and thanks to G-d', 'we are happy to announce the birth of our daughter', 'and would be glad to share with you the celebration of'],
        wa: ['With joy and thanks to G-d, we are happy to announce the birth of our daughter 🎀', 'We would be glad to share with you the Zeved Habat and baby naming, G-d willing, '],
        seudah: 'Kiddush and a meal after the prayers', bless: 'May she grow to Torah, to the chuppah and to good deeds',
        srcs: ['', 'Genesis 30:20', 'Ruth 3:10', 'Psalms 45:14'],
        vlab: ['', 'Zevadani Elokim oti zeved tov (Genesis 30:20)', 'Brucha at la-Shem biti (Ruth 3:10)', 'Kol kevudah bat melech penimah (Psalms 45:14)']
      },
      pidyon: {
        full: 'Pidyon Haben', title: 'Pidyon Haben', sub: 'Redemption of the Firstborn', the: 'the pidyon', name: 'Pidyon Haben',
        open: ['With joy and thanks to G-d', 'for the birth of our firstborn son', 'we would be glad to share with you the mitzvah of'],
        wa: ['With joy and thanks to G-d for the birth of our firstborn son 🎉', 'We would be glad to share with you the mitzvah of Pidyon Haben, which will take place, G-d willing, '],
        seudah: 'A seudat mitzvah (festive meal) will follow the pidyon', bless: 'May he grow to Torah, to the chuppah and to good deeds',
        srcs: ['', 'Exodus 13:2', 'Exodus 13:13'],
        vlab: ['', 'Kadesh li chol bechor (Exodus 13:2)', 'Ve-chol bechor adam be-vanecha tifdeh (Exodus 13:13)']
      }
    },
    fr: {
      brit: {
        full: 'brit mila', title: 'Brit Mila', the: 'la brit', name: 'brit mila',
        open: ['Avec reconnaissance envers D.ieu', 'nous avons la joie d’annoncer la naissance de notre fils', 'et serions heureux de partager avec vous la joie de son entrée dans l’alliance d’Avraham Avinou'],
        wa: ['Avec reconnaissance envers D.ieu, nous avons la joie d’annoncer la naissance de notre fils 🎉', 'La brit mila aura lieu, si D.ieu veut, '],
        seudah: 'La brit sera suivie d’une séoudat mitsva (repas de fête)', bless: 'Qu’il grandisse vers la Torah, la houppa et les bonnes actions',
        srcs: ['', 'Lévitique 12:3', 'Psaumes 65:5', 'De la bénédiction de la brit mila', 'Genèse 48:16']
      },
      zeved: {
        full: 'Zeved Habat', title: 'Zeved Habat', sub: 'et attribution du prénom', the: 'le Zeved Habat', name: 'Zeved Habat',
        open: ['Avec joie et reconnaissance envers D.ieu', 'nous avons la joie d’annoncer la naissance de notre fille', 'et serions heureux de partager avec vous la fête du'],
        wa: ['Avec joie et reconnaissance envers D.ieu, nous avons la joie d’annoncer la naissance de notre fille 🎀', 'Nous serions heureux de partager avec vous le Zeved Habat et l’attribution du prénom, si D.ieu veut, '],
        seudah: 'Kiddouch et repas après la prière', bless: 'Qu’elle grandisse vers la Torah, la houppa et les bonnes actions',
        srcs: ['', 'Genèse 30:20', 'Ruth 3:10', 'Psaumes 45:14']
      },
      pidyon: {
        full: 'Pidyon Haben', title: 'Pidyon Haben', sub: 'Rachat du premier-né', the: 'le pidyone', name: 'Pidyon Haben',
        open: ['Avec joie et reconnaissance envers D.ieu', 'pour la naissance de notre fils premier-né', 'nous serions heureux de partager avec vous la mitsva du'],
        wa: ['Avec joie et reconnaissance envers D.ieu pour la naissance de notre fils premier-né 🎉', 'Nous serions heureux de partager avec vous la mitsva du Pidyon Haben, qui aura lieu, si D.ieu veut, '],
        seudah: 'Le pidyone sera suivi d’une séoudat mitsva (repas de fête)', bless: 'Qu’il grandisse vers la Torah, la houppa et les bonnes actions',
        srcs: ['', 'Exode 13:2', 'Exode 13:13']
      }
    }
  };
  var KX_CACHE = {};
  function kindOf(d) {
    var base = KINDS[d && d.k] || KINDS.brit, l = lgOf(d);
    var x = KINDS_X[l] && KINDS_X[l][base.slug];
    if (!x) return base;
    var key = l + base.slug;
    if (!KX_CACHE[key]) {
      var o = {}, p;
      for (p in base) o[p] = base[p];
      if (!x.sub) delete o.sub;
      for (p in x) o[p] = x[p];
      o.lg = l;
      KX_CACHE[key] = o;
    }
    return KX_CACHE[key];
  }
  // מחרוזות של נוסח ההזמנה עצמה לפי שפת הנוסח (ולא לפי שפת הדף)
  function TL(d, o) { return o[lgOf(d)] || o.he; }
  var DAYS_X = {
    ru: ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в шабат'],
    en: ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Shabbat'],
    fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat']
  };
  var PRAYER_X = { ru: { shacharit: 'шахарит', mincha: 'минха', arvit: 'арвит' }, en: { shacharit: 'Shacharit', mincha: 'Mincha', arvit: 'Maariv' }, fr: { shacharit: 'Cha’harit', mincha: 'Min’ha', arvit: 'Arvit' } };

  // ---------- הנוסח ----------
  function whenText(d) {
    var dt = parseDate(d.dt), l = lgOf(d);
    if (DAYS_X[l]) {
      if (!dt) return TL(d, { ru: 'дата ___', en: 'date ___', fr: 'date ___' });
      return DAYS_X[l][dt.getDay()] + ', ' + dateText(dt, d.fm, l);
    }
    if (!dt) return 'ביום ___';
    return (dt.getDay() === 6 ? 'בשבת קודש, ' : 'ביום ' + DAYS[dt.getDay()] + ', ') + dateText(dt, d.fm);
  }
  function prayerName(d) {
    var l = lgOf(d), k = d.shp === 'mincha' ? 'mincha' : d.shp === 'arvit' ? 'arvit' : 'shacharit';
    if (PRAYER_X[l]) return PRAYER_X[l][k];
    return d.shp === 'mincha' ? 'מנחה' : d.shp === 'arvit' ? 'ערבית' : 'שחרית';
  }
  function timeText(d) {
    var K = kindOf(d), l = lgOf(d);
    if (l === 'fr') {
      var tf = 'à ' + (d.tm ? hmL(d.tm, l) : '___');
      if (!d.sh) return tf;
      return (d.shp === 'arvit' ? 'office d’' : 'office de ') + prayerName(d) + (d.k === 'zeved' ? ' et attribution du prénom' : '') + ' à ' + hmL(d.sh, l) + ' · ' + (d.k === 'zeved' ? 'Kiddouch' : K.title) + ' à ' + (d.tm ? hmL(d.tm, l) : '___');
    }
    if (l === 'ru' || l === 'en') {
      var at = l === 'ru' ? 'в ' : 'at ';
      var tt = at + (d.tm ? hm(d.tm) : '___');
      if (!d.sh) return tt;
      var pr = (l === 'ru' ? 'молитва ' : '') + prayerName(d) + (l === 'en' ? ' prayers' : '') +
        (d.k === 'zeved' ? (l === 'ru' ? ' и наречение имени' : ' and naming') : '') + ' ' + hm(d.sh);
      var what = d.k === 'zeved' ? (l === 'ru' ? 'кидуш' : 'Kiddush') : (l === 'ru' ? K.the : K.title);
      return pr + ' · ' + what + ' ' + hm(d.tm || '___');
    }
    var t = d.tm ? 'בשעה ' + hm(d.tm) : 'בשעה ___';
    if (!d.sh) return t;
    var pray = 'תפילת ' + prayerName(d) + (d.k === 'zeved' ? ' וקריאת השם' : '') + ' ' + hm(d.sh);
    return pray + ' · ' + (d.k === 'zeved' ? 'הקידוש' : K.the) + ' ' + hm(d.tm || '___');
  }
  // שלום זכר: ליל השבת שלפני הברית (יום שישי האחרון לפני יום הברית)
  function szText(d) {
    var dt = parseDate(d.dt);
    if (!dt) return '';
    var fri = new Date(dt); fri.setDate(dt.getDate() - (((dt.getDay() - 5) + 7) % 7 || 7));
    var sat = new Date(fri); sat.setDate(fri.getDate() + 1);
    var l = lgOf(d);
    if (l === 'fr') {
      var eve = 'veille du ' + hebrewL(sat, l);
      return 'Chalom Zakhar vendredi soir, ' + (d.fm === 'greg' ? gregL(fri, l) : d.fm === 'heb' ? eve : gregL(fri, l) + ' (' + eve + ')') + szMore(d);
    }
    if (l === 'ru' || l === 'en') {
      var fr = l === 'ru' ? 'Шалом захар в пятницу вечером, ' : 'Shalom Zachar on Friday night, ';
      var wx = d.fm === 'greg' ? gregL(fri, l) : d.fm === 'heb' ? TL(d, { ru: 'ночь на ', en: 'eve of ' }) + hebrewL(sat, l) : gregL(fri, l) + ' (' + TL(d, { ru: 'ночь на ', en: 'eve of ' }) + hebrewL(sat, l) + ')';
      return fr + wx + szMore(d);
    }
    var when =d.fm === 'greg' ? 'ביום שישי בערב, ' + greg(fri) : d.fm === 'heb' ? 'בליל שבת קודש, ' + hebrew(sat) : 'בליל שבת קודש, ' + hebrew(sat) + ' (' + greg(fri) + ')';
    return 'שלום זכר ' + when + szMore(d);
  }
  function szMore(d) {
    var l = lgOf(d);
    if (l === 'fr') return (d.szt ? ', à ' + hmL(d.szt, l) : '') + (d.szp ? ', ' + d.szp.trim() : '');
    if (l === 'ru') return (d.szt ? ', в ' + hm(d.szt) : '') + (d.szp ? ', ' + d.szp.trim() : '');
    if (l === 'en') return (d.szt ? ', at ' + hm(d.szt) : '') + (d.szp ? ', ' + d.szp.trim() : '');
    return (d.szt ? ', בשעה ' + hm(d.szt) : '') + (d.szp ? ', ב' + stripB(d.szp) : '');
  }
  function stripB(s) { return s.replace(/^ב(?=בית|אולם|בית\s)/, ''); }
  function signText(d) {
    var par = (d.par || '').trim(), fam = (d.fam || '').trim();
    if (par && fam) return par + ' ' + fam;
    if (fam) return TL(d, { he: 'משפחת ' + fam, ru: 'Семья ' + fam, en: 'The ' + fam + ' family', fr: 'La famille ' + fam });
    return par;
  }
  function seudahText(d) {
    if (lgOf(d) !== 'he') return kindOf(d).seudah + (d.sep ? ', ' + d.sep.trim() : '');
    return kindOf(d).seudah + (d.sep ? ' ב' + stripB(d.sep) : '');
  }
  function kohenText(d) { return d.k === 'pidyon' && d.kh ? TL(d, { he: 'הכהן: ', ru: 'Коэн: ', en: 'Kohen: ', fr: 'Cohen\u00a0: ' }) + d.kh.trim() : ''; }
  // ברוסית/אנגלית/צרפתית: אות גדולה בתחילת שורה בתמונה (בעברית – בלי שינוי)
  function capX(d, s) { return lgOf(d) === 'he' ? s : s.charAt(0).toUpperCase() + s.slice(1); }
  // קישור Waze / Google Maps שהודבק בשדה המקום או הכתובת: הוא הניווט, ולא חלק מהטקסט
  var NAV_RE = /(?:https?:\/\/)?(?:(?:www\.|ul\.)?waze\.com\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|(?:www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+\/)[^\s]*/gi;
  var SHARE_RE = /(?:השתמש\S*\s+ב-?\s*)?(?:(?:נסיעה|ניווט|נווטו?|סעו?)\s+(?:עם|ב-?)\s*)?(?:Waze|וויז)(?:\s+כדי\s+(?:לנהוג|לנסוע|להגיע|לנווט))?(?:\s+(?:אל(?![א-ת])|ל-))?|(?:use|drive with|navigate with)\s+waze(?:\s+to\s+(?:drive|get|navigate)(?:\s+to)?)?/gi;
  function splitNav(s) {
    var u = '', t = (s || '').trim();
    var rest = t.replace(NAV_RE, function (m) { u = u || m; return ' '; });
    if (!u) return { t: t, u: '' };
    u = u.replace(/[.,;:)\]]+$/, '');
    rest = rest.replace(SHARE_RE, ' ').replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,:;|–—-]+|[\s,:;|–—-]+$/g, '');
    return { t: rest, u: /^https?:/i.test(u) ? u : 'https://' + u };
  }
  // עותק להצגה בלבד; הנתונים השמורים והקישור לאורחים נשארים כמו שהוקלדו
  function view(d) {
    var a = splitNav(d.ad), p = splitNav(d.pl), o = Object.assign({}, d, { ad: a.t, pl: p.t, nv: a.u || p.u || d.nv || '' });
    if (a.u && o.ad && o.pl.indexOf(o.ad) >= 0) o.ad = ''; // שם המקום שהגיע עם השיתוף כבר כתוב
    if (d.pl2) o.pl2 = splitNav(d.pl2).t;
    return o;
  }
  function isWaze(u) { return /waze\.com\//i.test(u || ''); }
  function placeText(d) { return d.pl ? (lgOf(d) === 'he' ? stripB(d.pl) : d.pl.trim()) : TL(d, { he: 'המקום ___', ru: 'Место ___', en: 'Venue ___', fr: 'Lieu ___' }); }

  // רשימת השורות לציור. size ביחידות של הקנבס המלא (1080).
  function blocks(d, th) {
    d = view(d);
    var b = [], K = kindOf(d);
    var T = th.titleFont, B = th.bodyFont;
    var v = +d.vs || 0, verse = K.verses[v];
    if (verse) { b.push({ t: verse, size: 36, w: 400, f: SERIF, c: th.accent, gap: 0, rtl: true }); b.push({ t: K.srcs[v], size: 24, w: 400, f: SANS, c: th.muted, gap: 6 }); }
    b.push({ t: K.open[0], size: 40, w: 500, f: B, c: th.text, gap: verse ? 40 : 0 });
    b.push({ t: K.open[1], size: 40, w: 400, f: B, c: th.text, gap: 10 });
    b.push({ t: K.open[2], size: 40, w: 400, f: B, c: th.text, gap: 6 });
    b.push({ t: K.title, size: 120, w: 700, f: T, c: th.title, gap: 36, lh: 1.15 });
    if (K.sub) b.push({ t: K.sub, size: 52, w: 600, f: T, c: th.title, gap: 0, lh: 1.2 });
    b.push({ sep: true, gap: 10 });
    b.push({ t: TL(d, { he: d.k === 'brit' ? 'תתקיים בעזרת ה׳' : 'שתתקיים בעזרת ה׳', ru: 'состоится с помощью Всевышнего', en: 'will take place, G-d willing,', fr: 'aura lieu, si D.ieu veut,' }), size: 38, w: 400, f: B, c: th.text, gap: 18 });
    b.push({ t: capX(d, whenText(d)), size: 50, w: 600, f: B, c: th.strong, gap: 8 });
    b.push({ t: capX(d, timeText(d)), size: 46, w: 600, f: B, c: th.strong, gap: 6 });
    b.push({ t: placeText(d), size: 46, w: 500, f: B, c: th.text, gap: 30 });
    if (d.ad) b.push({ t: d.ad, size: 34, w: 400, f: SANS, c: th.muted, gap: 4 });
    if (kohenText(d)) b.push({ t: kohenText(d), size: 34, w: 400, f: B, c: th.text, gap: 24 });
    if (d.se) b.push({ t: seudahText(d), size: 34, w: 400, f: B, c: th.text, gap: 28 });
    if (d.sz && d.k === 'brit') { // בשתי שורות, כדי שהשבירה תיפול במקום טבעי
      var more = szMore(d).replace(/^, /, '');
      b.push({ t: szText(d).slice(0, szText(d).length - szMore(d).length), size: 34, w: 400, f: B, c: th.text, gap: d.se ? 8 : 28 });
      if (more) b.push({ t: more, size: 34, w: 400, f: B, c: th.text, gap: 0 });
    }
    var sign = signText(d);
    if (sign) b.push({ t: sign, size: 50, w: 600, f: T, c: th.title, gap: 46 });
    if (d.gp) b.push({ t: d.gp, size: 32, w: 400, f: B, c: th.muted, gap: 10 });
    return b;
  }

  // ---------- עיצובים ----------
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function diamond(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill(); }
  function star8(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 16; i++) { var a = Math.PI / 8 * i, rr2 = i % 2 ? r * 0.55 : r; ctx.lineTo(x + rr2 * Math.cos(a), y + rr2 * Math.sin(a)); }
    ctx.closePath();
  }
  function leaf(ctx, x, y, len, ang, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.28, len, 0); ctx.quadraticCurveTo(len * 0.5, len * 0.28, 0, 0); ctx.fill();
    ctx.restore();
  }
  function sprig(ctx, x, y, ang, scale) { // ענף עם עלים ופרחים קטנים
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(scale, scale);
    ctx.strokeStyle = '#8fa58b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(120, 30, 260, 10); ctx.stroke();
    for (var i = 0; i < 6; i++) {
      var t = 30 + i * 40;
      leaf(ctx, t, 8 + i * 1.5, 70 - i * 6, -0.9 + (i % 2) * 0.15, i % 2 ? '#a9bda4' : '#9db39a');
      leaf(ctx, t + 18, 12, 62 - i * 6, 0.85, '#b7c8b2');
    }
    var fl = [[80, -40], [175, -30], [250, 36], [140, 58]];
    fl.forEach(function (p, k) {
      for (var j = 0; j < 5; j++) { var a = j * 2 * Math.PI / 5; ctx.fillStyle = k % 2 ? '#efc9c2' : '#e7b7b0'; ctx.beginPath(); ctx.arc(p[0] + 13 * Math.cos(a), p[1] + 13 * Math.sin(a), 11, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#d9a35c'; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill();
    });
    ctx.restore();
  }

  var THEMES = {
    zahav: {
      name: 'קלאסי זהב', titleFont: SERIF, bodyFont: SERIF,
      title: '#dcbb74', text: '#efe6d2', strong: '#fbf5e7', muted: '#a99c82', accent: '#c9a55c', box: [130, 150, 130, 150],
      bg: function (ctx) {
        ctx.fillStyle = '#16130f'; ctx.fillRect(0, 0, W, H);
        var g = ctx.createRadialGradient(W * 0.75, 0, 50, W * 0.75, 0, 1100); g.addColorStop(0, 'rgba(201,165,92,.22)'); g.addColorStop(1, 'rgba(201,165,92,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#c9a55c'; ctx.lineWidth = 3; ctx.strokeRect(46, 46, W - 92, H - 92);
        ctx.lineWidth = 1.5; ctx.strokeRect(62, 62, W - 124, H - 124);
        ctx.fillStyle = '#c9a55c';
        [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]].forEach(function (p) { diamond(ctx, p[0], p[1], 14); });
      },
      sep: function (ctx, y) {
        var g = ctx.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0); g.addColorStop(0, 'rgba(201,165,92,0)'); g.addColorStop(0.5, '#c9a55c'); g.addColorStop(1, 'rgba(201,165,92,0)');
        ctx.fillStyle = g; ctx.fillRect(W / 2 - 220, y, 440, 2); ctx.fillStyle = '#c9a55c'; diamond(ctx, W / 2, y + 1, 8);
      }
    },
    modern: {
      name: 'מודרני נקי', titleFont: SANS, bodyFont: SANS,
      title: '#111111', text: '#2a2a2a', strong: '#111111', muted: '#7a7a7a', accent: '#a8843f', box: [200, 150, 160, 150], creditY: H - 116, bsd: [W / 2, 145, 'center'],
      bg: function (ctx) {
        ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#111'; ctx.fillRect(W / 2 - 40, 84, 80, 4); ctx.fillRect(W / 2 - 40, H - 88, 80, 4);
      },
      sep: function (ctx, y) { ctx.fillStyle = '#a8843f'; ctx.fillRect(W / 2 - 60, y, 120, 3); }
    },
    yerushalmi: {
      name: 'ירושלמי', titleFont: SERIF, bodyFont: SERIF,
      title: '#7a5426', text: '#4a3a24', strong: '#3a2c18', muted: '#7d6a4c', accent: '#8a6a3a', box: [250, 150, 130, 150], bsd: [W / 2, 182, 'center'],
      bg: function (ctx) {
        var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f1e6cc'); g.addColorStop(1, '#e3d1aa');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // אבן ירושלמית: נדבכים חלשים
        ctx.strokeStyle = 'rgba(122,84,38,.08)'; ctx.lineWidth = 2;
        for (var row = 0, y = 0; y < H; row++, y += 90) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          for (var x = (row % 2) * 90; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 90); ctx.stroke(); }
        }
        // קשת
        ctx.fillStyle = 'rgba(251,245,231,.82)';
        var L = 70, R = W - 70, top = 70, bot = H - 70, cx = W / 2;
        ctx.beginPath(); ctx.moveTo(L, bot); ctx.lineTo(L, 380); ctx.quadraticCurveTo(L, top, cx, top); ctx.quadraticCurveTo(R, top, R, 380); ctx.lineTo(R, bot); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L + 16, bot - 16); ctx.lineTo(L + 16, 384); ctx.quadraticCurveTo(L + 16, top + 16, cx, top + 16); ctx.quadraticCurveTo(R - 16, top + 16, R - 16, 384); ctx.lineTo(R - 16, bot - 16); ctx.closePath();
        ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#8a6a3a'; diamond(ctx, cx, top + 50, 10);
      },
      sep: function (ctx, y) { ctx.fillStyle = '#8a6a3a'; ctx.fillRect(W / 2 - 150, y, 300, 2); diamond(ctx, W / 2 - 160, y + 1, 6); diamond(ctx, W / 2 + 160, y + 1, 6); }
    },
    prachim: {
      name: 'פרחוני עדין', titleFont: SERIF, bodyFont: SERIF,
      title: '#a2645d', text: '#4b4a45', strong: '#34332f', muted: '#86837a', accent: '#8fa58b', box: [230, 150, 210, 150], bsd: [W / 2, 130, 'center'],
      bg: function (ctx) {
        ctx.fillStyle = '#fdf8f3'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(162,100,93,.35)'; ctx.lineWidth = 2; rr(ctx, 50, 50, W - 100, H - 100, 40); ctx.stroke();
        sprig(ctx, W - 60, 70, Math.PI * 0.8, 1.15);
        sprig(ctx, 60, H - 70, -Math.PI * 0.2, 1.15);
      },
      sep: function (ctx, y) {
        ctx.fillStyle = '#e7b7b0';
        for (var j = 0; j < 5; j++) { var a = j * 2 * Math.PI / 5; ctx.beginPath(); ctx.arc(W / 2 + 9 * Math.cos(a), y + 9 * Math.sin(a), 8, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#d9a35c'; ctx.beginPath(); ctx.arc(W / 2, y, 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#9db39a'; ctx.fillRect(W / 2 - 170, y - 1, 140, 2); ctx.fillRect(W / 2 + 30, y - 1, 140, 2);
      }
    },
    sfaradi: {
      name: 'ספרדי', titleFont: SERIF, bodyFont: SERIF,
      title: '#e6c27a', text: '#efe6d6', strong: '#fff8ea', muted: '#b9c4c0', accent: '#e6c27a', box: [170, 170, 190, 170], creditY: H - 132, bsd: [W - 140, 168, 'right'],
      bg: function (ctx) {
        var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0e4552'); g.addColorStop(1, '#0a2f3a');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // מסגרת של כוכבי שמונה, כמו אריחים
        ctx.strokeStyle = '#d6b066'; ctx.lineWidth = 2;
        var step = 66, m = 66;
        for (var x = m; x <= W - m + 1; x += (W - 2 * m) / Math.round((W - 2 * m) / step)) { star8(ctx, x, m, 20); ctx.stroke(); star8(ctx, x, H - m, 20); ctx.stroke(); }
        for (var y = m; y <= H - m + 1; y += (H - 2 * m) / Math.round((H - 2 * m) / step)) { star8(ctx, m, y, 20); ctx.stroke(); star8(ctx, W - m, y, 20); ctx.stroke(); }
        ctx.lineWidth = 1.5; ctx.strokeRect(112, 112, W - 224, H - 224);
        ctx.fillStyle = 'rgba(214,176,102,.12)';
        [[112, 112], [W - 112, 112], [112, H - 112], [W - 112, H - 112]].forEach(function (p) { star8(ctx, p[0], p[1], 34); ctx.fill(); });
      },
      sep: function (ctx, y) { ctx.fillStyle = '#e6c27a'; star8(ctx, W / 2, y, 14); ctx.fill(); ctx.fillRect(W / 2 - 180, y - 1, 150, 2); ctx.fillRect(W / 2 + 30, y - 1, 150, 2); }
    }
  };
  // ירושלמי מרוקאי: הקשת הירושלמית בתוך מסגרת זליג (כוכבי שמונה), רוזטות בפינות וקשת מנוקדת
  function zstar(ctx, x, y, r, outer, mid) {
    [[1, outer], [.74, '#faf3e0'], [.58, mid], [.38, '#faf3e0'], [.27, '#b28634']].forEach(function (l) {
      var a = r * l[0] * 0.707;
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = l[1];
      ctx.fillRect(-a, -a, 2 * a, 2 * a); ctx.rotate(Math.PI / 4); ctx.fillRect(-a, -a, 2 * a, 2 * a); ctx.restore();
    });
    ctx.fillStyle = mid; ctx.beginPath(); ctx.arc(x, y, r * .09, 0, 7); ctx.fill();
  }
  function moroccan(ctx) {
    var T1 = '#14686c', B1 = '#1f3e80', TC = '#ac4a2d', GD = '#b28634', big = H > 1350 ? 62 : 92;
    function run(x0, y0, x1, y1) {
      var n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 66)), i, t;
      for (i = 0; i <= n; i++) {
        t = i / n; zstar(ctx, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 28, i % 2 ? B1 : T1, i % 2 ? T1 : B1);
        if (i < n) { t = (i + .5) / n; ctx.fillStyle = TC; diamond(ctx, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 7); }
      }
    }
    run(35, 236, 35, H - 101); run(W - 35, 236, W - 35, H - 101); run(101, H - 35, W - 101, H - 35);
    zstar(ctx, 35, H - 35, 30, TC, B1); zstar(ctx, W - 35, H - 35, 30, TC, B1);
    [108, W - 108].forEach(function (x) { zstar(ctx, x, 108, big, T1, B1); });
    zstar(ctx, 30, 30, 24, TC, B1); zstar(ctx, W - 30, 30, 24, TC, B1);
    zstar(ctx, W / 2, 70, 38, T1, TC);
    [-1, 1].forEach(function (s) {
      for (var i = 0; i <= 14; i++) {
        var t = i / 14 * .84, u = 1 - t, x = u * u * 122 + 2 * u * t * 122 + t * t * (W / 2), y = u * u * 366 + 2 * u * t * 118 + t * t * 112;
        ctx.fillStyle = i % 2 ? GD : T1; diamond(ctx, s < 0 ? x : W - x, y, 8);
      }
      zstar(ctx, W / 2 + s * 95, 172, 16, B1, T1); zstar(ctx, W / 2 + s * 190, 172, 11, TC, B1);
    });
  }
  THEMES.marokai = Object.assign({}, THEMES.yerushalmi, { name: 'ירושלמי מרוקאי', bg: function (ctx) { THEMES.yerushalmi.bg(ctx); moroccan(ctx); } });
  var ORDER = ['zahav', 'modern', 'yerushalmi', 'marokai', 'prachim', 'sfaradi'];

  // ---------- ציור ----------
  function wrap(ctx, text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function draw(canvas, d) {
    var th = THEMES[d.st] || THEMES.zahav;
    var px = canvas.width / W;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(px, 0, 0, px, 0, 0);
    var dir = lgOf(d) === 'he' ? 'rtl' : 'ltr';
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    th.bg(ctx);
    var box = th.box, maxW = W - box[1] - box[3], top = box[0], availH = H - box[0] - box[2];
    var bsd = th.bsd || [W - 100, 118, 'right'];
    ctx.textAlign = bsd[2]; ctx.fillStyle = th.muted; ctx.font = '400 30px ' + SERIF; ctx.fillText('בס״ד', bsd[0], bsd[1]);
    ctx.textAlign = 'center'; ctx.direction = dir;
    var bl = blocks(d, th), k = 1, laid, total;
    for (var tries = 0; tries < 14; tries++) { // מקטינים עד שהכול נכנס
      total = 0; laid = [];
      bl.forEach(function (b, i) {
        var gap = (i ? b.gap : 0) * k;
        if (b.sep) { laid.push({ sep: true, y: total + gap + 14 * k }); total += gap + 30 * k; return; }
        var size = b.size * k;
        ctx.font = b.w + ' ' + size + 'px ' + b.f;
        var lines = wrap(ctx, b.t, maxW), lh = size * (b.lh || 1.4);
        laid.push({ b: b, size: size, lines: lines, y: total + gap, lh: lh });
        total += gap + lines.length * lh;
      });
      if (total <= availH) break;
      k *= 0.94;
    }
    // שורת קרדיט עדינה בתחתית: כל העברה של התמונה מביאה עוד הורים
    ctx.font = '400 22px ' + SANS; ctx.fillStyle = th.muted; ctx.globalAlpha = 0.75;
    ctx.fillText(TL(d, { he: 'הוכן בחינם במיזם הכלים של גילעד רחמים · hakelim.com', ru: 'Такое приглашение бесплатно: hakelim.com/mohel/ru/hazmana', en: 'Free invitation like this: hakelim.com/mohel/en/hazmana', fr: 'Invitation gratuite comme celle-ci\u00a0: hakelim.com/mohel/fr/hazmana' }), W / 2, th.creditY || H - 92);
    ctx.globalAlpha = 1;
    var y0 = top + (availH - total) / 2;
    laid.forEach(function (l) {
      if (l.sep) { th.sep(ctx, y0 + l.y); return; }
      ctx.font = l.b.w + ' ' + l.size + 'px ' + l.b.f;
      ctx.fillStyle = l.b.c;
      ctx.direction = l.b.rtl ? 'rtl' : dir; // פסוק תמיד מימין לשמאל
      l.lines.forEach(function (line, j) { ctx.fillText(line, W / 2, y0 + l.y + l.lh * j + l.size * 0.95); });
    });
    ctx.direction = 'rtl';
  }
  var fontsReady = (document.fonts && document.fonts.load) ? Promise.all([
    document.fonts.load('700 40px "Frank Ruhl Libre"'), document.fonts.load('400 40px "Frank Ruhl Libre"'),
    document.fonts.load('400 40px "Assistant"'), document.fonts.load('700 40px "Assistant"')
  ]).catch(function () {}) : Promise.resolve();

  // ---------- קישורים: Waze, מפות, יומן, דף אורחים ----------
  function enc(d) {
    var bytes = new TextEncoder().encode(JSON.stringify(d)), bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(s) {
    var bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  // lg: שפת הנוסח (רק ru/en/fr; בעברית לא נשמר, כך שהקישורים העבריים נשארים זהים)
  var PUB = ['k', 'dt', 'tm', 'sh', 'shp', 'pl', 'ad', 'fm', 'par', 'fam', 'gp', 'vs', 'se', 'sep', 'sz', 'szt', 'szp', 'st', 'kh', 'lg'];
  function pubOf(d) { var o = {}; PUB.forEach(function (k) { if (d[k] && !(k === 'k' && d[k] === 'brit')) o[k] = d[k]; }); return o; }
  // האירוע שנוצר ב-Worker (מזהה קצר + טוקן ניהול), נשמר בטלפון של ההורים
  var evt = null;
  try { evt = JSON.parse(localStorage.getItem(EV_STORE) || 'null'); } catch (e) {}
  // ?l= בקישור הקצר: ה-Worker שומר רק את מפתחות PUB שלו, אז השפה עוברת גם בכתובת (בעברית – בלי תוספת)
  function lq() { return DL === 'he' ? '' : '&l=' + DL; }
  // הקישור לאורחים עובר דרך השרת, כדי שבווטסאפ תופיע תמונת ההזמנה בתצוגה המקדימה
  var SHARE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? API : 'https://mrsvp.hakelim.com';
  function shortUrl(id, gid) { var q = (gid ? '&g=' + gid : '') + lq(); return SHARE + '/i/' + id + (q ? '?' + q.slice(1) : ''); }
  function adminUrl(e) { return location.origin + '/mohel/hazmana/m/?e=' + e.id + '&t=' + e.tok + lq(); }
  function hashUrl(d) { return location.origin + '/mohel/hazmana/v/#d=' + enc(pubOf(d)); }
  // קישור לאורחים: קצר כשיש אירוע ברשת ופרטיו מעודכנים, אחרת הקישור הארוך (עובד גם בלי רשת)
  function guestUrl(d) {
    return (evt && evt.sig === JSON.stringify(pubOf(d))) ? shortUrl(evt.id) : hashUrl(d);
  }
  function placeQuery(d) { d = view(d); return [lgOf(d) === 'he' ? stripB(d.pl || '') : (d.pl || '').trim(), d.ad || ''].filter(String).join(', '); }
  function wazeUrl(d) { var v = view(d); return isWaze(v.nv) ? v.nv : 'https://waze.com/ul?q=' + encodeURIComponent(placeQuery(v)) + '&navigate=yes'; }
  function mapsUrl(d) { var v = view(d); return v.nv && !isWaze(v.nv) ? v.nv : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(placeQuery(v)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  // שעה בישראל → UTC (בלי ספריות: בודקים את ההפרש של Asia/Jerusalem באותו רגע)
  function israelToUtc(dt, tm) {
    var p = dt.split('-').map(Number), t = (tm || '10:00').split(':').map(Number);
    var guess = Date.UTC(p[0], p[1] - 1, p[2], t[0], t[1]);
    var f = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    var o = {}; f.formatToParts(new Date(guess)).forEach(function (x) { o[x.type] = x.value; });
    var asIl = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute);
    return new Date(guess - (asIl - guess));
  }
  function utcStamp(x) { return x.getUTCFullYear() + pad(x.getUTCMonth() + 1) + pad(x.getUTCDate()) + 'T' + pad(x.getUTCHours()) + pad(x.getUTCMinutes()) + '00Z'; }
  function calTitle(d) { var s = signText(d); return kindOf(d).name + (s ? ' – ' + s : ''); }
  function calTimes(d) { var a = israelToUtc(d.dt, d.sh || d.tm); return [a, new Date(a.getTime() + (d.sh ? 3 : 2) * 3600e3)]; }
  function calDetails(d) { var l = lgOf(d); return timeText(d) + '\n' + guestUrl(d) + '\n\n' + TL(d, { he: 'הודעה כזאת לשמחה שלכם, בחינם: ', ru: 'Такое приглашение для вашего праздника, бесплатно: ', en: 'A free invitation like this for your celebration: ', fr: 'Une invitation comme celle-ci pour votre fête, gratuitement\u00a0: ' }) + location.origin + HZ_PATH[l] + '?utm_source=calendar&utm_medium=hazmana'; }
  function gcalUrl(d) {
    var t = calTimes(d);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(calTitle(d)) +
      '&dates=' + utcStamp(t[0]) + '/' + utcStamp(t[1]) + '&location=' + encodeURIComponent(placeQuery(d)) +
      '&details=' + encodeURIComponent(calDetails(d));
  }
  function icsData(d) {
    var t = calTimes(d), esc = function (s) { return s.replace(/[,;\\]/g, '\\$&').replace(/\n/g, '\\n'); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//gilad-rachamim//hazmana//HE', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + utcStamp(new Date()),
      'DTSTART:' + utcStamp(t[0]), 'DTEND:' + utcStamp(t[1]),
      'SUMMARY:' + esc(calTitle(d)), 'LOCATION:' + esc(placeQuery(d)), 'DESCRIPTION:' + esc(calDetails(d)),
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }
  function waText(d) {
    var dt = parseDate(d.dt), L = [], K = kindOf(d);
    L.push('בס״ד');
    L.push(K.wa[0]);
    L.push(K.wa[1] + whenText(d) + ', ' + timeText(d) + '.');
    L.push('📍 ' + placeQuery(d));
    if (kohenText(d)) L.push(kohenText(d) + '.');
    if (d.se) L.push(seudahText(d) + '.');
    if (d.sz && d.k === 'brit' && dt) L.push(szText(d) + '.');
    L.push('');
    L.push(TL(d, { he: 'ההודעה המלאה והוספה ליומן: ', ru: 'Полное приглашение и добавление в календарь: ', en: 'Full invitation and add to calendar: ', fr: 'Invitation complète et ajout à l’agenda\u00a0: ' }) + guestUrl(d));
    L.push(TL(d, { he: 'ניווט: ', ru: 'Маршрут: ', en: 'Directions: ', fr: 'Itinéraire\u00a0: ' }) + (view(d).nv || wazeUrl(d)));
    var s = signText(d); if (s) { L.push(''); L.push(s); }
    L.push(''); // קרדיט: כל הזמנה שנשלחת מביאה את השמחה הבאה
    L.push(TL(d, { he: 'ההזמנה הוכנה בחינם במיזם הכלים של גילעד רחמים, מיזם חסד. להכנת הזמנה משלכם: ', ru: 'Приглашение создано бесплатно в проекте инструментов Гилада Рахамима (проект хесед). Сделать своё: ', en: 'Made for free with Gilad Rachamim’s tools project, a chesed initiative. Make yours: ', fr: 'Invitation créée gratuitement avec le projet d’outils de Gilad Rahamim, un projet de hessed. Créez la vôtre\u00a0: ' }) +
      (lgOf(d) !== 'he' ? 'https://hakelim.com' + HZ_PATH[lgOf(d)] : d.k && d.k !== 'brit' ? 'https://hakelim.com/mohel/hazmana/kol-simcha/' : 'https://hakelim.com/go/e/hazmana/'));
    return L.join('\n');
  }

  // ---------- מודעה לבית הכנסת (A4 לאורך, עם QR) ----------
  var PH = Math.round(W * 1.4142); // יחס A4
  var qrCache = {};
  function qrCanvas(url, size) {
    if (!window.QRCode) return null;
    var key = url + '|' + size;
    if (qrCache[key]) return qrCache[key];
    var div = document.createElement('div');
    new window.QRCode(div, { text: url, width: size, height: size, correctLevel: window.QRCode.CorrectLevel.L });
    var c = div.querySelector('canvas');
    if (c) qrCache[key] = c;
    return c;
  }
  // מחזיר את מלבן ה-QR (ביחידות הקנבס) כדי שה-PDF יוכל לשים עליו קישור
  function drawPoster(canvas, d, url) {
    var th = THEMES[d.st] || THEMES.zahav;
    var px = canvas.width / W;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(px, 0, 0, px, 0, 0);
    ctx.direction = 'rtl'; ctx.textBaseline = 'alphabetic';
    var H0 = H; H = PH; try { th.bg(ctx); } finally { H = H0; } // הרקעים מציירים לפי H – לרגע הוא גובה A4
    var bsd = th.bsd || [W - 100, 118, 'right'];
    ctx.textAlign = bsd[2]; ctx.fillStyle = th.muted; ctx.font = '400 30px ' + SERIF; ctx.fillText('בס״ד', bsd[0], bsd[1]);
    ctx.textAlign = 'center';
    if (lgOf(d) !== 'he') ctx.direction = 'ltr';
    var B = th.bodyFont, T = th.titleFont, b = [], K = kindOf(d);
    b.push({ t: K.name, size: 170, w: 700, f: T, c: th.title, gap: 0, lh: 1.1 });
    if (K.sub) b.push({ t: K.sub, size: 64, w: 600, f: T, c: th.title, gap: 0, lh: 1.2 });
    b.push({ sep: true, gap: 16 });
    b.push({ t: K.open[0] + ', ' + K.open[1], size: 36, w: 400, f: B, c: th.text, gap: 24 });
    b.push({ t: K.open[2] + (d.k === 'brit' ? '' : ' ' + K.full), size: 36, w: 400, f: B, c: th.text, gap: 6 });
    b.push({ t: capX(d, whenText(d)), size: 62, w: 700, f: B, c: th.strong, gap: 44 });
    b.push({ t: capX(d, timeText(d)), size: 54, w: 600, f: B, c: th.strong, gap: 10 });
    b.push({ t: placeText(d), size: 54, w: 500, f: B, c: th.text, gap: 30 });
    if (d.ad) b.push({ t: d.ad, size: 38, w: 400, f: SANS, c: th.muted, gap: 6 });
    if (kohenText(d)) b.push({ t: kohenText(d), size: 36, w: 400, f: B, c: th.text, gap: 24 });
    if (d.se) b.push({ t: seudahText(d), size: 36, w: 400, f: B, c: th.text, gap: 28 });
    var sign = signText(d);
    if (sign) b.push({ t: sign, size: 58, w: 600, f: T, c: th.title, gap: 44 });
    if (d.gp) b.push({ t: d.gp, size: 32, w: 400, f: B, c: th.muted, gap: 10 });
    var qs = 300, box = th.box, maxW = W - box[1] - box[3], top = box[0] + 20, qrTop = PH - box[2] - qs - 90, availH = qrTop - top - 40;
    var k = 1, laid, total;
    for (var tries = 0; tries < 14; tries++) {
      total = 0; laid = [];
      b.forEach(function (x, i) {
        var gap = (i ? x.gap : 0) * k;
        if (x.sep) { laid.push({ sep: true, y: total + gap + 14 * k }); total += gap + 30 * k; return; }
        var size = x.size * k;
        ctx.font = x.w + ' ' + size + 'px ' + x.f;
        var lines = wrap(ctx, x.t, maxW), lh = size * (x.lh || 1.35);
        laid.push({ b: x, size: size, lines: lines, y: total + gap, lh: lh });
        total += gap + lines.length * lh;
      });
      if (total <= availH) break;
      k *= 0.94;
    }
    var y0 = top + (availH - total) / 2;
    laid.forEach(function (l) {
      if (l.sep) { th.sep(ctx, y0 + l.y); return; }
      ctx.font = l.b.w + ' ' + l.size + 'px ' + l.b.f; ctx.fillStyle = l.b.c;
      l.lines.forEach(function (line, j) { ctx.fillText(line, W / 2, y0 + l.y + l.lh * j + l.size * 0.95); });
    });
    // QR על רקע לבן, עם כיתוב
    var qx = W / 2 - qs / 2, qy = qrTop;
    ctx.fillStyle = '#fff'; rr(ctx, qx - 16, qy - 16, qs + 32, qs + 32, 18); ctx.fill();
    var qc = qrCanvas(url, qs);
    if (qc) ctx.drawImage(qc, qx, qy, qs, qs);
    ctx.font = '600 34px ' + SANS; ctx.fillStyle = th.strong; ctx.fillText(TL(d, { he: 'סורקים: ניווט ואישור הגעה', ru: 'Сканируйте: маршрут и подтверждение прихода', en: 'Scan for directions and RSVP', fr: 'Scannez\u00a0: itinéraire et confirmation de présence' }), W / 2, qy + qs + 66);
    ctx.font = '400 22px ' + SANS; ctx.fillStyle = th.muted; ctx.globalAlpha = 0.75;
    ctx.fillText(TL(d, { he: 'הוכן בחינם במיזם הכלים של גילעד רחמים · hakelim.com', ru: 'Такое объявление бесплатно: hakelim.com/mohel/ru/hazmana', en: 'Free notice like this: hakelim.com/mohel/en/hazmana', fr: 'Affiche gratuite comme celle-ci\u00a0: hakelim.com/mohel/fr/hazmana' }), W / 2, PH - (th.creditY ? H - th.creditY : 92)); // אותו מרחק מהמסגרת כמו בתמונה
    ctx.globalAlpha = 1;
    return { x: qx - 16, y: qy - 16, w: qs + 32, h: qs + 32 };
  }

  // ---------- PDF (jsPDF מ-cdnjs; הטקסט העברי נשאר תמונה, הקישורים הם annotations) ----------
  var CREDIT_URL = 'https://hakelim.com' + HZ_PATH[L] + '?utm_source=pdf&utm_medium=hazmana';
  function jsPdf() { return window.jspdf && window.jspdf.jsPDF ? new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true }) : null; }
  // שורת כפתורים מצוירת (עברית על קנבס), עם המלבן של כל כפתור כדי לשים עליו קישור
  function linkStrip(th, bgColor, items) {
    var c = document.createElement('canvas'); c.width = W; c.height = 130;
    var ctx = c.getContext('2d'); ctx.fillStyle = bgColor; ctx.fillRect(0, 0, W, 130);
    ctx.direction = L === 'he' ? 'rtl' : 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 30px ' + SANS;
    var gap = 24, pad = 44, widths = items.map(function (it) { return ctx.measureText(it.label).width + pad * 2; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (items.length - 1), x = W / 2 + total / 2, rects = [];
    items.forEach(function (it, i) {
      var w = widths[i]; x -= w;
      ctx.strokeStyle = th.accent; ctx.lineWidth = 3; rr(ctx, x, 25, w, 80, 40); ctx.stroke();
      ctx.fillStyle = th.strong; ctx.fillText(it.label, x + w / 2, 66);
      rects.push({ x: x, y: 25, w: w, h: 80, url: it.url });
      x -= gap;
    });
    return { canvas: c, rects: rects };
  }
  function pixelAt(canvas, x, y) { var p = canvas.getContext('2d').getImageData(x, y, 1, 1).data; return 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')'; }
  function messagePdf(canvas, d) {
    var doc = jsPdf(); if (!doc) return null;
    var th = THEMES[d.st] || THEMES.zahav, px = canvas.width / W;
    var mx = 20, my = 12, iw = 170, ih = iw * H / W, s = iw / W; // מ"מ לכל יחידת קנבס
    doc.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', mx, my, iw, ih);
    doc.link(mx, my + (th.creditY || H - 92) * s - 7, iw, 9, { url: CREDIT_URL }); // שורת הקרדיט בתמונה
    var strip = linkStrip(th, pixelAt(canvas, Math.round(canvas.width / 2), canvas.height - 10 * px), [
      { label: T({ he: 'ניווט ב-Waze', ru: 'Маршрут в Waze', en: 'Waze directions', fr: 'Itinéraire Waze' }), url: wazeUrl(d) }, { label: T({ he: 'ליומן גוגל', ru: 'В Google Календарь', en: 'Google Calendar', fr: 'Google Agenda' }), url: gcalUrl(d) }, { label: T({ he: 'הקישור לאורחים', ru: 'Ссылка для гостей', en: 'Guest link', fr: 'Lien invités' }), url: guestUrl(d) }]);
    var sy = my + ih + 4, sh = 130 * s;
    doc.addImage(strip.canvas.toDataURL('image/jpeg', 0.92), 'JPEG', mx, sy, iw, sh);
    strip.rects.forEach(function (r) { doc.link(mx + r.x * s, sy + r.y * s, r.w * s, r.h * s, { url: r.url }); });
    return doc;
  }
  function posterPdf(d, url) {
    var doc = jsPdf(); if (!doc) return null;
    var c = document.createElement('canvas'); c.width = 1240; c.height = Math.round(1240 * PH / W);
    var q = drawPoster(c, d, url), s = 210 / W;
    doc.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    doc.link(q.x * s, q.y * s, q.w * s, q.h * s, { url: url });
    doc.link(0, 297 - 10, 210, 9, { url: CREDIT_URL });
    return doc;
  }

  // ---------- עזרים לממשק ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function copy(text, btn) {
    var done = function () { var o = btn.innerHTML; btn.textContent = T({ he: 'הועתק ✓', ru: 'Скопировано ✓', en: 'Copied ✓', fr: 'Copié ✓' }); setTimeout(function () { btn.innerHTML = o; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
  }
  function fileName(d) { return kindOf(d).slug + '-' + (d.dt || 'hazmana') + '.png'; }
  function firstName(n) { return (n || '').trim().split(/\s+/)[0]; }

  // משותף לדף הניהול (assets/rsvp-admin.js)
  window.__hz = { hebrew: hebrew, greg: greg, parseDate: parseDate, hm: hm, szText: szText, waText: waText, israelToUtc: israelToUtc,
    guestUrl: guestUrl, shortUrl: shortUrl, hashUrl: hashUrl, dec: dec, draw: draw, drawPoster: drawPoster, fontsReady: fontsReady, api: api, API: API,
    whenText: whenText, timeText: timeText, signText: signText, placeQuery: placeQuery, wazeUrl: wazeUrl, stripB: stripB, copy: copy, ev: ev, firstName: firstName, kindOf: kindOf, KINDS: KINDS };

  // =========================================================
  // דף האורחים
  // =========================================================
  var guest = $('#hz-guest');
  if (guest) {
    var q = new URLSearchParams(location.search), eid = q.get('e') || '', gid = q.get('g') || '';
    var gd = null;
    if (eid) {
      api('/ev/' + encodeURIComponent(eid) + (gid ? '?g=' + encodeURIComponent(gid) : '')).then(function (j) { showGuest(j.d, j); }, function () { $('#hz-missing').hidden = false; });
    } else {
      try { gd = dec((location.hash.match(/d=([^&]+)/) || [])[1] || ''); } catch (e) {}
      if (!gd || !gd.dt) { $('#hz-missing').hidden = false; return; }
      showGuest(gd, null);
    }
    return;
  }
  function showGuest(gd, srv) {
    if (!gd || !gd.dt) { $('#hz-missing').hidden = false; return; }
    var gc = $('#hz-guest-canvas'), K = KINDS[gd.k] || KINDS.brit; // ממשק דף האורחים בעברית; ההזמנה עצמה בשפת הנוסח
    var bd = parseDate(gd.dt), today = new Date(); today.setHours(0, 0, 0, 0);
    var after = bd && bd < today;
    // טקסטים לפי סוג השמחה (ברירת המחדל ב-HTML היא ברית)
    document.title = K.name + ' – ההודעה, ניווט והוספה ליומן';
    gc.setAttribute('aria-label', 'ההודעה על ' + K.full);
    $('#g-ics').setAttribute('download', K.slug + '.ics');
    if (gd.k && gd.k !== 'brit') {
      $('#hz-after h2').textContent = K.full + ' כבר התקיים. מזל טוב!';
      $('#hz-after .note').textContent = K.bless + '. ואם גם אצלכם בדרך שמחה:';
      $('#hz-after .btn-gold').textContent = 'הזמנה מעוצבת לכל שמחה של תינוק, בחינם';
      $('#hz-after .btn-gold').href = '/mohel/hazmana/kol-simcha/?utm_source=guest_after&utm_medium=hazmana';
      $('#hz-after .btn-line').hidden = true;
      $('#r-bl').placeholder = K.bless; $('#gb-bl').placeholder = K.bless;
      $('label[for=r-bl]').firstChild.textContent = 'ברכה ' + K.baby + ' ';
      $('#gb-form h3').textContent = 'ברכה ' + K.baby;
      $('#hz-rsvp .privacy').firstChild.textContent = 'השם והתשובה נראים רק למשפחה. הם, פרטי השמחה ותמונת ההזמנה נמחקים מעצמם 30 יום אחרי השמחה. ';
      var cr = $('.hz-credit'); if (cr) { cr.firstChild.textContent = 'הזמנה זו נבנתה בחינם במיזם הכלים של גילעד רחמים, מיזם חסד בלי כוונת רווח. '; cr.querySelector('a').href = '/mohel/hazmana/?k=' + K.slug + '&utm_source=guest&utm_medium=hazmana'; }
    }
    if (after) { $('#hz-after').hidden = false; ['#g-nav', '#g-gcal', '#g-ics'].forEach(function (s) { $(s).hidden = true; }); ev('hazmana_guest_after', { kind: K.slug }); }
    var pic = srv && srv.img;
    if (pic && !pic.auto) { // תמונה שהועלתה ידנית מוצגת כמו שהיא; אחרת מציירים מהפרטים העדכניים
      var im = new Image(); im.alt = gc.getAttribute('aria-label'); im.width = pic.w; im.height = pic.h;
      im.style.cssText = 'width:100%;height:auto;display:block;border-radius:14px';
      im.onerror = function () { im.replaceWith(gc); draw(gc, gd); };
      im.src = API + '/img/' + new URLSearchParams(location.search).get('e') + '.jpg?v=' + pic.v; gc.replaceWith(im);
    } else fontsReady.then(function () { draw(gc, gd); });
    if (gd.pl || gd.ad) { $('#g-waze').href = wazeUrl(gd); $('#g-maps').href = mapsUrl(gd); } else { $('#g-nav').hidden = true; }
    $('#g-gcal').href = gcalUrl(gd);
    $('#g-ics').href = icsData(gd);
    guest.hidden = false;
    [['#g-waze', 'waze'], ['#g-maps', 'maps'], ['#g-gcal', 'gcal'], ['#g-ics', 'ics']].forEach(function (x) {
      $(x[0]).addEventListener('click', function () { ev('hazmana_guest_click', { action: x[1] }); });
    });
    if (srv && !after) rsvpBlock(gd, srv);
    if (srv) giftBlock(gd, srv, after);
  }
  // "מתנה להורים": קישור Bit / PayBox שההורים הדביקו בלוח. אנחנו לא נוגעים בכסף, רק פותחים את הקישור.
  function giftKind(u) {
    var h = ''; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return null; }
    var name = /paybox/i.test(h) ? 'PayBox' : /(^|\.)bit(pay)?\.co\.il$|bitpay/i.test(h) ? 'Bit' : '';
    return { host: h, name: name };
  }
  function giftBlock(gd, srv, after) {
    var box = $('#hz-gift'), eid = new URLSearchParams(location.search).get('e');
    var k = srv.gift ? giftKind(srv.gift) : null;
    if (!k && !after) return; // לפני הברית ובלי קישור: הברכה נכתבת בטופס "מגיעים?"
    var sign = signText(gd);
    if (k) {
      $('#gf-btn').href = srv.gift;
      $('#gf-btn').textContent = '🎁 מתנה להורים' + (k.name ? ' ב-' + k.name : '');
      $('#gf-host').innerHTML = 'התשלום נעשה ישירות מול ההורים, בלי עמלה ובלי תיווך. נפתח באתר <bdi dir="ltr">' + k.host.replace(/[&<>"]/g, '') + '</bdi>';
      $('#gf-txt').textContent = after ? 'לא הספקתם להגיע? ' + (sign ? sign + ' ישמחו' : 'ההורים ישמחו') + ' גם במתנה ובברכה.' : 'רוצים לשמח את ההורים? אפשר לשלוח מתנה ישר מהטלפון.';
      $('#gf-btn').addEventListener('click', function () { ev('rsvp_gift_click', { provider: k.name || k.host, after: after ? 1 : 0 }); });
    } else {
      ['#gf-btn', '#gf-host'].forEach(function (s) { $(s).hidden = true; });
      $('#hz-gift h2').textContent = 'ברכה ' + kindOf(gd).baby;
      $('#gf-txt').textContent = (sign ? sign + ' ישמחו' : 'ההורים ישמחו') + ' לקרוא ברכה מכם.';
    }
    if (after) { // אחרי הברית אין "מגיעים?", אז הברכה נשלחת כאן
      var f = $('#gb-form'), KEY = 'mohel-bracha-' + eid, mine = null;
      try { mine = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
      if (srv.g) f.elements.n.value = srv.g.n;
      var done = function (m) { f.hidden = true; $('#gb-done').hidden = false; $('#gb-done').textContent = 'תודה! הברכה נשלחה להורים 💛'; };
      if (mine) done(mine); else f.hidden = false;
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!f.reportValidity()) return;
        var btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'שולח…'; $('#gb-err').hidden = true;
        var body = { n: f.elements.n.value.trim(), bl: f.elements.bl.value.trim(), bid: mine && mine.bid, website: f.elements.website.value };
        api('/ev/' + encodeURIComponent(eid) + '/bracha', body).then(function (j) {
          mine = { bid: j.bid }; try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (err) {}
          done(mine); ev('rsvp_bracha', { after: 1 });
        }, function (err) { $('#gb-err').textContent = err.message || 'לא הצלחנו לשלוח. נסו שוב.'; $('#gb-err').hidden = false; }).then(function () { btn.disabled = false; btn.textContent = 'שליחת הברכה להורים'; });
      });
    }
    box.hidden = false;
  }
  // "מגיעים? כמה?" – רק כשההודעה נפתחה מהקישור הקצר (יש אירוע ב-Worker)
  function rsvpBlock(gd, srv) {
    var box = $('#hz-rsvp'), f = $('#r-form'), done = $('#r-done'), eid = new URLSearchParams(location.search).get('e'), gid = srv.g ? new URLSearchParams(location.search).get('g') : '';
    var KEY = 'mohel-rsvp-' + eid + (gid ? '-' + gid : ''), mine = null;
    try { mine = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    var sign = signText(gd);
    $('#r-hi').textContent = srv.g ? 'שלום ' + srv.g.n + '! ' + (sign ? sign + ' ישמחו' : 'המשפחה תשמח') + ' לדעת אם תגיעו.' : (sign ? sign + ' ישמחו' : 'המשפחה תשמח') + ' לדעת אם תגיעו.';
    if (srv.g) f.elements.n.value = srv.g.n;
    var a = srv.a || mine;
    function fill(a) { if (!a) return; f.elements.n.value = a.n || f.elements.n.value; f.elements.note.value = a.note || ''; f.elements.bl.value = a.bl || ''; f.elements.c.value = a.c || 1; var r = f.querySelector('input[name=ok][value="' + (a.ok ? 1 : 0) + '"]'); if (r) r.checked = true; }
    function showDone(a) { f.hidden = true; done.hidden = false; $('#r-done-txt').textContent = a.ok ? 'תודה! נרשם: ' + (a.c > 1 ? a.c + ' מגיעים' : 'מגיעים') + '. נתראה בשמחה 🎉' : 'תודה שעדכנתם. נתראה בשמחות הבאות.'; }
    function toggleCount() { var ok = f.querySelector('input[name=ok]:checked'); $('#r-cwrap').hidden = !(ok && ok.value === '1'); }
    f.addEventListener('change', toggleCount);
    if (a) { fill(a); showDone(a); } else toggleCount();
    $('#r-edit').addEventListener('click', function () { done.hidden = true; f.hidden = false; toggleCount(); f.elements.n.focus(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = f.querySelector('input[name=ok]:checked');
      if (!ok) { $('#r-err').textContent = 'סמנו אם אתם מגיעים'; $('#r-err').hidden = false; return; }
      if (!f.reportValidity()) return;
      var btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'שולח…';
      $('#r-err').hidden = true;
      var body = { g: gid, aid: mine && mine.aid, n: f.elements.n.value.trim(), c: f.elements.c.value, ok: ok.value === '1' ? 1 : 0, note: f.elements.note.value.trim(), bl: f.elements.bl.value.trim(), website: f.elements.website.value };
      api('/ev/' + encodeURIComponent(eid) + '/rsvp', body).then(function (j) {
        var saved = { aid: j.aid, n: body.n, c: +body.c, ok: body.ok, note: body.note, bl: body.bl };
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) {}
        mine = saved; showDone(saved); ev('rsvp_answer', { ok: body.ok, count: +body.c, personal: gid ? 1 : 0, bracha: body.bl ? 1 : 0 });
      }, function (err) { $('#r-err').textContent = err.message || 'לא הצלחנו לשלוח. נסו שוב.'; $('#r-err').hidden = false; }).then(function () { btn.disabled = false; btn.textContent = 'שליחת התשובה'; });
    });
    box.hidden = false;
  }

  // =========================================================
  // המחולל
  // =========================================================
  var form = $('#hz-form');
  // שורת הסבר מתחת לשדה הכתובת (לפי שפת הדף)
  (function () {
    var ad = form && form.elements['ad'];
    if (!ad) return;
    var lg = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2), p = document.createElement('p');
    p.className = 'note';
    p.textContent = { he: 'למיקום מדויק: ב-Waze בוחרים את המקום, „שיתוף”, „העתקה”, ומדביקים כאן.',
      en: 'For an exact location: in Waze choose the place, tap Share, then Copy, and paste it here.',
      fr: 'Pour un lieu précis : dans Waze, choisissez l’endroit, « Partager », « Copier », puis collez ici.',
      ru: 'Для точного адреса: в Waze выберите место, «Поделиться», «Копировать» и вставьте сюда.' }[lg] || '';
    if (p.textContent) ad.parentNode.appendChild(p);
  })();
  if (!form) return;
  var big = $('#hz-canvas');
  var data = {};
  var STORE = 'mohel-hazmana';

  function read() {
    var d = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; }
      else if (el.type === 'checkbox') d[el.name] = el.checked ? 1 : 0;
      else d[el.name] = el.value.trim();
    });
    var st = document.querySelector('input[name="st"]:checked');
    d.st = st ? st.value : 'zahav';
    if (L !== 'he') d.lg = L; // בעברית לא נשמר – הקישורים והנתונים העבריים לא משתנים
    return d;
  }
  function restore() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) {}
    if (!s) return;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || !(el.name in s)) return;
      if (el.type === 'radio') el.checked = el.value === s[el.name];
      else if (el.type === 'checkbox') el.checked = !!s[el.name];
      else el.value = s[el.name];
    });
    var st = document.querySelector('input[name="st"][value="' + s.st + '"]');
    if (st) st.checked = true;
  }
  function toggles() {
    $('#hz-se-more').hidden = !form.elements.se.checked;
    $('#hz-sz-more').hidden = !form.elements.sz.checked || data.k !== 'brit';
    songs();
  }
  // פס השירים בסיום: רק לברית, כי הרשימות נבנו לברית. למחולל אין בחירת נוסח, ולכן הרמז היחיד הוא העיצוב הספרדי.
  function songs() {
    var sf = data.st === 'sfaradi';
    $('#hz-songs').hidden = data.k !== 'brit';
    $('#hz-songs-all').hidden = sf;
    $('#hz-songs-sf').hidden = !sf;
    $('#a-songs-pl').hidden = !sf;
    $('#a-songs').textContent = sf ? T({ he: 'לכל הסגנונות', ru: 'Все стили', en: 'All styles', fr: 'Tous les styles (en anglais)' }) : T({ he: 'לשירים לברית', ru: 'Песни для брит-милы', en: 'Songs for the brit', fr: 'Chants pour la brit (en anglais)' });
  }
  // ---------- איזו שמחה: כל מה שבדף תלוי בסוג ----------
  // טקסטים לכל סוג: [תאריך, שעה, תפילה לפני, כותרת H1, הערה בטופס ההרשמה, "תודה" אחרי ההרשמה, כפתור ווטסאפ לגילעד, שם הסעודה]
  var UI = {
    brit: ['תאריך הברית', 'שעת הברית', 'תפילה לפני הברית', 'הזמנה לברית מילה, בחינם ותוך דקה',
      'השאירו שם וטלפון, ותקבלו את ההזמנה: תמונה, טקסט לווטסאפ וקישור לאורחים. במתנה תקבלו גם את המדריך להורים לקראת הברית.',
      'תודה! המדריך להורים מחכה לכם למטה.', 'לתאם את הברית עם גילעד רחמים', 'סעודת מצווה אחרי הברית',
      'ממלאים מתי ואיפה, בוחרים עיצוב, ושולחים לכל המשפחה בווטסאפ. בלי תשלום. משאירים פרטים פעם אחת, ומקבלים במתנה גם את המדריך להורים לקראת הברית.'],
    zeved: ['תאריך זבד הבת', 'שעת הקידוש או הסעודה', 'תפילה וקריאת השם לפני', 'הזמנה לזבד הבת, בחינם ותוך דקה',
      'השאירו שם וטלפון, ותקבלו את ההזמנה: תמונה, טקסט לווטסאפ וקישור לאורחים עם ניווט, יומן ואישורי הגעה.',
      'תודה! ההזמנה שלכם מוכנה.', 'להכיר את גילעד רחמים, מוהל בירושלים', 'קידוש וסעודה אחרי התפילה',
      'ממלאים מתי ואיפה, בוחרים עיצוב, ושולחים לכל המשפחה בווטסאפ. בלי תשלום. משאירים פרטים פעם אחת, ומקבלים את ההזמנה, קישור לאורחים ואישורי הגעה.'],
    pidyon: ['תאריך הפדיון', 'שעת הפדיון', 'תפילה לפני הפדיון', 'הזמנה לפדיון הבן, בחינם ותוך דקה',
      'השאירו שם וטלפון, ותקבלו את ההזמנה: תמונה, טקסט לווטסאפ וקישור לאורחים. במתנה תקבלו גם את המדריך להורים, עם הפרק על פדיון הבן.',
      'תודה! המדריך להורים מחכה לכם למטה.', 'שאלה על הפדיון? גילעד רחמים בווטסאפ', 'סעודת מצווה אחרי הפדיון',
      'ממלאים מתי ואיפה, בוחרים עיצוב, ושולחים לכל המשפחה בווטסאפ. בלי תשלום. משאירים פרטים פעם אחת, ומקבלים במתנה גם את המדריך להורים, עם הפרק על פדיון הבן.']
  };
  var UI_X = {
    ru: {
      brit: ['Дата брит-милы', 'Время брит-милы', 'Молитва перед брит-милой', 'Приглашение на брит милу – бесплатно и за минуту',
        'Оставьте имя и телефон – и получите приглашение: картинку, текст для WhatsApp и ссылку для гостей. В подарок – руководство для родителей перед брит-милой (на иврите).',
        'Спасибо! Руководство для родителей ждёт вас ниже.', 'Договориться о брит-миле с Гиладом Рахамимом', 'Сеуда мицва после брит-милы',
        'Укажите, когда и где, выберите оформление и отправьте всей семье в WhatsApp. Бесплатно и без регистрации: данные оставляете один раз и получаете в подарок руководство для родителей.'],
      zeved: ['Дата зевед а-бат', 'Время кидуша или трапезы', 'Молитва и наречение имени перед этим', 'Приглашение на зевед а-бат – бесплатно и за минуту',
        'Оставьте имя и телефон – и получите приглашение: картинку, текст для WhatsApp и ссылку для гостей с маршрутом, календарём и подтверждениями.',
        'Спасибо! Ваше приглашение готово.', 'Познакомиться с Гиладом Рахамимом, моэлем в Иерусалиме', 'Кидуш и трапеза после молитвы',
        'Укажите, когда и где, выберите оформление и отправьте всей семье в WhatsApp. Бесплатно: данные оставляете один раз и получаете приглашение, ссылку для гостей и подтверждения прихода.'],
      pidyon: ['Дата пидьона', 'Время пидьона', 'Молитва перед пидьоном', 'Приглашение на пидьон а-бен – бесплатно и за минуту',
        'Оставьте имя и телефон – и получите приглашение: картинку, текст для WhatsApp и ссылку для гостей. В подарок – руководство для родителей с главой о пидьон а-бен (на иврите).',
        'Спасибо! Руководство для родителей ждёт вас ниже.', 'Вопрос о пидьоне? Гилад Рахамим в WhatsApp', 'Сеуда мицва после пидьона',
        'Укажите, когда и где, выберите оформление и отправьте всей семье в WhatsApp. Бесплатно: данные оставляете один раз и получаете в подарок руководство для родителей с главой о пидьон а-бен.']
    },
    en: {
      brit: ['Date of the brit', 'Time of the brit', 'Prayers before the brit', 'Free Bris Invitation Maker – Ready in a Minute',
        'Leave your name and phone and get the invitation: an image, WhatsApp text and a guest link. As a gift you also get the parents\' guide to the brit (in Hebrew).',
        'Thank you! The parents\' guide is waiting for you below.', 'Book the brit with Gilad Rachamim', 'Seudat mitzvah after the brit',
        'Fill in when and where, pick a design and send it to the whole family on WhatsApp. Free, no sign-up: leave your details once and get the parents\' guide as a gift.'],
      zeved: ['Date of the Zeved Habat', 'Time of the Kiddush or meal', 'Prayers and naming before', 'Zeved Habat Invitation – Free, Ready in a Minute',
        'Leave your name and phone and get the invitation: an image, WhatsApp text and a guest link with directions, calendar and RSVPs.',
        'Thank you! Your invitation is ready.', 'Meet Gilad Rachamim, a mohel in Jerusalem', 'Kiddush and a meal after the prayers',
        'Fill in when and where, pick a design and send it to the whole family on WhatsApp. Free: leave your details once and get the invitation, a guest link and RSVPs.'],
      pidyon: ['Date of the pidyon', 'Time of the pidyon', 'Prayers before the pidyon', 'Pidyon Haben Invitation – Free, Ready in a Minute',
        'Leave your name and phone and get the invitation: an image, WhatsApp text and a guest link. As a gift you also get the parents\' guide with its chapter on pidyon haben (in Hebrew).',
        'Thank you! The parents\' guide is waiting for you below.', 'Question about the pidyon? Gilad Rachamim on WhatsApp', 'Seudat mitzvah after the pidyon',
        'Fill in when and where, pick a design and send it to the whole family on WhatsApp. Free: leave your details once and get the parents\' guide with its chapter on pidyon haben.']
    },
    fr: {
      brit: ['Date de la brit', 'Heure de la brit', 'Office avant la brit', 'Invitation brit mila gratuite, prête en une minute',
        'Laissez votre nom et votre téléphone et recevez l’invitation\u00a0: une image, un texte pour WhatsApp et un lien pour les invités. En cadeau, vous recevez aussi le guide des parents pour la brit (en hébreu).',
        'Merci\u00a0! Le guide des parents vous attend ci-dessous.', 'Réserver la brit avec Gilad Rachamim', 'Séoudat mitsva après la brit',
        'Indiquez quand et où, choisissez un modèle et envoyez à toute la famille sur WhatsApp. Gratuit, sans inscription\u00a0: laissez vos coordonnées une seule fois et recevez en cadeau le guide des parents.'],
      zeved: ['Date du Zeved Habat', 'Heure du Kiddouch ou du repas', 'Office et attribution du prénom avant', 'Invitation Zeved Habat gratuite, en une minute',
        'Laissez votre nom et votre téléphone et recevez l’invitation\u00a0: une image, un texte pour WhatsApp et un lien pour les invités avec itinéraire, agenda et confirmations de présence.',
        'Merci\u00a0! Votre invitation est prête.', 'Faire la connaissance de Gilad Rachamim, mohel à Jérusalem', 'Kiddouch et repas après la prière',
        'Indiquez quand et où, choisissez un modèle et envoyez à toute la famille sur WhatsApp. Gratuit\u00a0: laissez vos coordonnées une seule fois et recevez l’invitation, un lien pour les invités et les confirmations de présence.'],
      pidyon: ['Date du pidyone', 'Heure du pidyone', 'Office avant le pidyone', 'Invitation Pidyon Haben gratuite, en une minute',
        'Laissez votre nom et votre téléphone et recevez l’invitation\u00a0: une image, un texte pour WhatsApp et un lien pour les invités. En cadeau, vous recevez aussi le guide des parents, avec le chapitre sur le pidyone haben (en hébreu).',
        'Merci\u00a0! Le guide des parents vous attend ci-dessous.', 'Une question sur le pidyone\u00a0? Gilad Rachamim sur WhatsApp', 'Séoudat mitsva après le pidyone',
        'Indiquez quand et où, choisissez un modèle et envoyez à toute la famille sur WhatsApp. Gratuit\u00a0: laissez vos coordonnées une seule fois et recevez le guide des parents, avec le chapitre sur le pidyone haben.']
    }
  };
  if (UI_X[L]) UI = UI_X[L];
  var lastKind = null, wantDefaults = false;
  function applyKind() {
    var k = data.k || 'brit', K = KINDS[k], u = UI[k], KX = KINDS_X[L] && KINDS_X[L][k];
    if (k === lastKind) return;
    var switched = lastKind !== null, defaults = switched || wantDefaults; lastKind = k; wantDefaults = false;
    $('label[for=hz-dt]').textContent = u[0];
    $('label[for=hz-tm]').textContent = u[1];
    $('#hz-sh-label').firstChild.textContent = u[2] + ' ';
    $('#hz-sh-arvit').hidden = k === 'brit';
    if (k === 'brit' && form.elements.shp.value === 'arvit') form.elements.shp.value = 'shacharit';
    $('#hz-kh-wrap').hidden = k !== 'pidyon';
    $('#hz-sz-wrap').hidden = k !== 'brit';
    $('#hz-se-label').textContent = u[7];
    // הפסוקים של הסוג הזה
    var vs = form.elements.vs, cur = vs.value;
    vs.innerHTML = '';
    K.verses.forEach(function (v, i) { var o = document.createElement('option'); o.value = i; o.textContent = i ? (KX && KX.vlab ? KX.vlab[i] : v.replace(/[֑-ׇ]/g, '') + (KX ? ' (' + KX.srcs[i] + ')' : '')) : T({ he: 'בלי פסוק', ru: 'Без стиха', en: 'No verse', fr: 'Sans verset' }); vs.appendChild(o); });
    vs.value = defaults ? (k === 'zeved' ? '1' : '0') : (cur < K.verses.length ? cur : '0');
    if (defaults && k !== 'brit' && !form.elements.se.checked) form.elements.se.checked = true; // בנוסח המאושר יש סעודה
    var h1 = $('.hero h1'); if (h1) h1.textContent = u[3];
    var sub = $('.hero .sub'); if (sub) sub.textContent = u[8];
    $('#hz-reg .note').textContent = u[4];
    $('#hz-reg [name="מקור"]').value = K.lead;
    $('#r-email-opt').textContent = k === 'zeved' ? T({ he: '(לא חובה)', ru: '(необязательно)', en: '(optional)', fr: '(facultatif)' }) : T({ he: '(לא חובה, לשם יישלח המדריך)', ru: '(необязательно, сюда придёт руководство)', en: '(optional, the guide is sent here)', fr: '(facultatif, le guide y sera envoyé)' });
    $('#hz-thanks').textContent = u[5];
    $('#a-guide').hidden = k === 'zeved';
    $('#a-gilad').lastChild.textContent = ' ' + u[6];
    $('#hz-poster-note').textContent = k === 'brit' ? T({ he: 'דף A4 באותו עיצוב, עם קוד QR: מי שסורק מנווט ומסמן "מגיעים". תולים בלוח המודעות, בבית הכנסת או בעבודה.', ru: 'Лист A4 в том же оформлении, с QR-кодом: кто сканирует, получает маршрут и отмечает «приду». Повесьте на доске объявлений, в синагоге или на работе.', en: 'An A4 sheet in the same design, with a QR code: whoever scans it gets directions and can tap "coming". Hang it on the notice board, in the synagogue or at work.', fr: 'Une page A4 dans le même style, avec un QR code\u00a0: celui qui le scanne obtient l’itinéraire et indique «\u00a0je viens\u00a0». Affichez-la sur le panneau d’affichage, à la synagogue ou au travail.' })
      : T({ he: 'דף A4 באותו עיצוב, עם קוד QR: מי שסורק מנווט ומסמן "מגיעים". תולים בבית הכנסת, בעבודה או בבניין.', ru: 'Лист A4 в том же оформлении, с QR-кодом: кто сканирует, получает маршрут и отмечает «приду». Повесьте в синагоге, на работе или в подъезде.', en: 'An A4 sheet in the same design, with a QR code: whoever scans it gets directions and can tap "coming". Hang it in the synagogue, at work or in your building.', fr: 'Une page A4 dans le même style, avec un QR code\u00a0: celui qui le scanne obtient l’itinéraire et indique «\u00a0je viens\u00a0». Affichez-la à la synagogue, au travail ou dans votre immeuble.' });
    $('#hz-rsvp-panel .small').textContent = T({
      he: 'הלוח פרטי: רק מי שיש לו את הקישור שלו רואה את הרשימה. שמרו אותו. הנתונים נמחקים מעצמם 30 יום אחרי ' + (k === 'brit' ? 'הברית' : 'השמחה') + '.',
      ru: 'Панель личная: список видит только тот, у кого есть эта ссылка. Сохраните её. Данные удаляются сами через 30 дней после ' + (k === 'brit' ? 'брит-милы' : 'праздника') + '.',
      en: 'The dashboard is private: only someone with its link can see the list. Keep it safe. The data deletes itself 30 days after the ' + (k === 'brit' ? 'brit' : 'celebration') + '.',
      fr: 'Le tableau de bord est privé\u00a0: seul celui qui a ce lien voit la liste. Gardez-le. Les données s’effacent d’elles-mêmes 30 jours après ' + (k === 'brit' ? 'la brit' : 'la fête') + '.' });
    document.title = u[3] + T({ he: ' | גילעד רחמים המוהל', ru: ' | Гилад Рахамим · моэль', en: ' | Gilad Rachamim · mohel', fr: ' | Gilad Rachamim · mohel' });
    if (switched) ev('hazmana_kind', { kind: k });
  }
  var timer = null, cached = null, drawRun = 0;
  function render() {
    data = read();
    applyKind();
    data = read(); // הפסוק והסעודה יכולים להתחלף עם הסוג
    toggles();
    try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) {}
    clearTimeout(timer);
    timer = setTimeout(function () {
      fontsReady.then(function () {
        draw(big, data);
        cached = null; big.toBlob(function (b) { cached = b; }, 'image/png');
        // כל ציור מוקטן במשימה נפרדת, כדי שהטלפון לא ייתקע בטעינה (13.12.2026)
        var run = ++drawRun, minis = [].slice.call(document.querySelectorAll('.hz-mini canvas'));
        (function next() {
          setTimeout(function () {
            if (run !== drawRun) return;
            var c = minis.shift();
            if (c) { draw(c, Object.assign({}, data, { st: c.getAttribute('data-st') })); next(); return; }
            if (poster && !acts.hidden) drawPoster(poster, data, guestUrl(data));
          }, 0);
        })();
      });
    }, 120);
  }
  restore();
  // ?k=zeved / ?k=pidyon (מהדף "לכל שמחה") קובע את הסוג גם אם נשמר אחר בטלפון
  try {
    var qk = new URLSearchParams(location.search).get('k'), rk = qk && KINDS[qk] && form.querySelector('input[name="k"][value="' + qk + '"]');
    if (rk && !rk.checked) { rk.checked = true; wantDefaults = true; } // סוג אחר ממה שנשמר: גם הפסוק והסעודה של הסוג הזה
  } catch (e) {}
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  document.querySelectorAll('input[name="st"]').forEach(function (r) {
    r.addEventListener('change', function () { render(); ev('hazmana_style', { style: r.value }); });
  });
  render();

  // ---------- הרשמה (פעם אחת, נשמרת בטלפון – אותו מפתח כמו טופס המדריך) ----------
  var reg = $('#hz-reg'), acts = $('#hz-acts'), poster = $('#hz-poster');
  function registered() { try { return !!JSON.parse(localStorage.getItem('mohel-lead') || 'null'); } catch (e) { return false; } }
  function showActs() { reg.hidden = true; acts.hidden = false; if (poster) fontsReady.then(function () { drawPoster(poster, data, guestUrl(data)); }); }
  if (registered()) showActs();

  var utm = {};
  try { utm = JSON.parse(sessionStorage.getItem('mohel-utm') || '{}'); var q = new URLSearchParams(location.search); ['utm_source', 'utm_medium', 'utm_campaign', 'ref'].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k); }); } catch (e) {}

  function detailsOk() {
    var bad = ['dt', 'tm', 'pl'].filter(function (k) { return !form.elements[k].value; });
    if (!bad.length) return true;
    form.reportValidity();
    form.elements[bad[0]].focus();
    return false;
  }

  reg.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!detailsOk()) return;
    if (!reg.reportValidity()) return;
    if ($('.hp input', reg).value) return; // בוט
    var btn = $('button[type=submit]', reg);
    btn.disabled = true; btn.textContent = T({ he: 'רגע…', ru: 'Секунду…', en: 'One moment…', fr: 'Un instant…' });
    var fd = new FormData(reg), K = KINDS[data.k] || KINDS.brit; // הליד לגילעד – תמיד בעברית; _page מראה את השפה
    var dt = parseDate(data.dt);
    fd.set('מקור', K.lead);
    fd.set('מועד הלידה', K.born + ' – ' + K.name + ' ' + (dt ? greg(dt) + ' ' + hm(data.tm) : ''));
    fd.set('עיר', placeQuery(data));
    fd.set('_page', location.pathname);
    Object.keys(utm).forEach(function (k) { fd.set(k, utm[k]); });
    var lead = { n: fd.get('שם'), p: fd.get('טלפון'), e: fd.get('email'), d: 'הזמנה ל' + K.name, c: placeQuery(data), t: Date.now() };
    try { localStorage.setItem('mohel-lead', JSON.stringify(lead)); } catch (err) {}
    ev('generate_lead', { page: location.pathname, source: 'hazmana', kind: K.slug });
    var finish = function () { showActs(); $('#hz-thanks').hidden = false; $('#hz-thanks').focus(); };
    var t = setTimeout(finish, 6000);
    fetch(reg.action, { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).catch(function () {}).then(function () { clearTimeout(t); finish(); });
  });

  // ---------- פעולות ----------
  function PDF_ERR() { return T({ he: 'ה-PDF לא נטען. בדקו את החיבור לאינטרנט ונסו שוב.', ru: 'PDF не загрузился. Проверьте подключение к интернету и попробуйте ещё раз.', en: 'The PDF did not load. Check your internet connection and try again.', fr: 'Le PDF ne s’est pas chargé. Vérifiez votre connexion internet et réessayez.' }); }
  function blob() { return cached ? Promise.resolve(cached) : new Promise(function (res) { big.toBlob(res, 'image/png'); }); }
  function download(b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName(data); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
  function act(id, fn) { $(id).addEventListener('click', function (e) { if (!detailsOk()) { e.preventDefault(); return; } fn(e); }); }

  act('#a-share', function () {
    ev('hazmana_share', { style: data.st, kind: data.k });
    var go = function (b) {
      var file = new File([b], fileName(data), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: waText(data) }).catch(function () {});
      } else {
        download(b);
        window.open('https://wa.me/?text=' + encodeURIComponent(waText(data)), '_blank');
      }
    };
    // שיתוף חייב לקרות מיד אחרי הלחיצה (בייחוד באייפון), לכן משתמשים בתמונה שכבר מוכנה
    if (cached) go(cached); else blob().then(go);
  });
  act('#a-down', function () { ev('hazmana_download', { style: data.st, kind: data.k }); blob().then(download); });
  act('#a-pdf', function () {
    ev('hazmana_pdf', { style: data.st, kind: data.k });
    var doc = messagePdf(big, data);
    if (doc) doc.save(kindOf(data).slug + '-' + (data.dt || 'hazmana') + '.pdf'); else alert(PDF_ERR());
  });
  act('#a-poster', function () {
    ev('hazmana_print', { style: data.st, kind: data.k });
    var doc = posterPdf(data, guestUrl(data));
    if (doc) doc.save('modaa-' + kindOf(data).slug + '-' + (data.dt || 'hazmana') + '.pdf'); else alert(PDF_ERR());
  });
  act('#a-text', function (e) { ev('hazmana_copy_text'); copy(waText(data), e.currentTarget); });
  act('#a-wa', function (e) { ev('hazmana_wa_text'); e.currentTarget.href = 'https://wa.me/?text=' + encodeURIComponent(waText(data)); });
  act('#a-link', function (e) { ev('hazmana_copy_link'); copy(guestUrl(data), e.currentTarget); });
  act('#a-view', function (e) { e.currentTarget.href = guestUrl(data); });
  act('#a-gcal', function (e) { ev('hazmana_calendar', { kind: 'google' }); e.currentTarget.href = gcalUrl(data); });
  act('#a-ics', function (e) { ev('hazmana_calendar', { kind: 'ics' }); e.currentTarget.href = icsData(data); });
  act('#a-gilad', function (e) {
    var dt = parseDate(data.dt), K = kindOf(data);
    ev('hazmana_gilad', { kind: K.slug });
    if (data.k === 'zeved') { e.currentTarget.href = '/mohel/?utm_source=hazmana_zeved&utm_medium=hazmana'; return; }
    if (L !== 'he') {
      var wm = L === 'fr'
        ? (data.k === 'pidyon' ? 'Bonjour Gilad Rachamim, j’ai préparé sur le site une invitation pour un pidyone haben. J’ai une question\u00a0: '
          : 'Bonjour Gilad Rachamim, j’ai préparé sur le site une invitation de brit mila' + (dt ? '\u00a0: ' + whenText(data) + ', ' + timeText(data) : '') + (data.pl ? ', ' + data.pl.trim() : '') + '. J’aimerais organiser la brit avec vous.')
        : L === 'ru'
        ? (data.k === 'pidyon' ? 'Здравствуйте, Гилад Рахамим! Я сделал(а) на сайте приглашение на пидьон а-бен. У меня вопрос: '
          : 'Здравствуйте, Гилад Рахамим! Я сделал(а) на сайте приглашение на брит-милу' + (dt ? ': ' + whenText(data) + ', ' + timeText(data) : '') + (data.pl ? ', ' + data.pl.trim() : '') + '. Хотел(а) бы договориться с вами о брит-миле.')
        : (data.k === 'pidyon' ? 'Hello Gilad Rachamim, I made a pidyon haben invitation on the site. I have a question: '
          : 'Hello Gilad Rachamim, I made a bris invitation on the site' + (dt ? ': ' + whenText(data) + ', ' + timeText(data) : '') + (data.pl ? ', ' + data.pl.trim() : '') + '. I would like to arrange the brit with you.');
      e.currentTarget.href = 'https://wa.me/' + GILAD_WA + '?text=' + encodeURIComponent(wm);
      return;
    }
    var msg = data.k === 'pidyon' ? 'שלום גילעד רחמים, הכנתי באתר הודעה לפדיון הבן. יש לי שאלה: '
      : 'שלום גילעד רחמים, הכנתי באתר הזמנה לברית' + (dt ? ' ב' + whenText(data).replace(/^ב/, '') + ' ' + timeText(data) : '') + (data.pl ? ', ב' + stripB(data.pl) : '') + '. אשמח לתאם איתך את הברית.';
    e.currentTarget.href = 'https://wa.me/' + GILAD_WA + '?text=' + encodeURIComponent(msg);
  });
  $('#a-guide').href = GUIDE;

  // תמונת ההזמנה לשרת: JPEG עד 300KB בערך. square: ריבוע עם כל ההזמנה, לתצוגה מקדימה גדולה בווטסאפ
  function shrink(src, square) {
    return new Promise(function (ok, no) {
      var max = square ? 1080 : 1350, q = 0.9;
      (function step() {
        var k = Math.min(1, max / Math.max(src.width, src.height)), c = document.createElement('canvas');
        var w = Math.round(src.width * k), h = Math.round(src.height * k);
        c.width = square ? Math.max(w, h) : w; c.height = square ? Math.max(w, h) : h;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        if (square) x.drawImage(src, 2, 2, 1, 1, 0, 0, c.width, c.height); // השוליים בצבע הרקע של ההזמנה
        x.drawImage(src, Math.round((c.width - w) / 2), Math.round((c.height - h) / 2), w, h);
        c.toBlob(function (b) {
          if (!b) return no(new Error('image'));
          if (b.size <= 300 * 1024 || max <= 700) return ok(b);
          if (q > 0.72) q -= 0.08; else max = Math.round(max * 0.85);
          step();
        }, 'image/jpeg', q);
      })();
    });
  }
  // העלאה אוטומטית. auto= מסמן תמונה של המחולל: השרת לא דורס איתה תמונה שהועלתה ידנית
  function uploadPic(base, e, d, lang) {
    function post(b, og) {
      return fetch(base + '/ev/' + e.id + '/image?t=' + encodeURIComponent(e.tok) + '&auto=' + lang + og, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: b })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; }); });
    }
    return fontsReady.then(function () {
      var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; draw(c, d);
      return Promise.all([shrink(c), shrink(c, true)]);
    }).then(function (b) { return post(b[0], '').then(function (j) { return j.kept ? j : post(b[1], '&og=1'); }); });
  }

  // ---------- אישורי הגעה: יצירת האירוע ב-Worker ועדכונו כשהפרטים משתנים ----------
  var picBusy = false;
  function syncPic() {
    if (!evt || picBusy || evt.sig !== JSON.stringify(pubOf(data)) || evt.pic === evt.sig) return;
    var e = evt, sig = e.sig; picBusy = true;
    uploadPic(API, e, data, lgOf(data)).then(function () {
      picBusy = false;
      if (evt && evt.id === e.id) { evt.pic = sig; try { localStorage.setItem(EV_STORE, JSON.stringify(evt)); } catch (err) {} }
      syncPic();
    }, function () { picBusy = false; });
  }
  var evBusy = null, evTimer = null;
  function detailsReady() { return data.dt && data.tm && data.pl; }
  function ensureEvent() {
    if (!registered() || !detailsReady() || evBusy) return;
    var sig = JSON.stringify(pubOf(data));
    if (evt && evt.sig === sig) { syncPic(); return; }
    var pub = pubOf(data);
    evBusy = (evt ? api('/ev/' + evt.id + '/update?t=' + encodeURIComponent(evt.tok), { d: pub }).then(function () { return evt; })
                  : api('/ev', { d: pub }).then(function (j) { ev('rsvp_create', { style: data.st, kind: data.k }); return { id: j.id, tok: j.tok }; }))
      .then(function (e) {
        evt = { id: e.id, tok: e.tok, sig: sig };
        try { localStorage.setItem(EV_STORE, JSON.stringify(evt)); } catch (err) {}
        showRsvpPanel();
        syncPic();
        if (poster && !acts.hidden) fontsReady.then(function () { drawPoster(poster, data, guestUrl(data)); }); // ה-QR עובר לקישור הקצר
      }, function (err) {
        // אירוע שנמחק (30 יום אחרי הברית) או טוקן לא תקין: מתחילים אירוע חדש
        if (evt && /404|403/.test(err.message)) { evt = null; try { localStorage.removeItem(EV_STORE); } catch (e2) {} }
      }).then(function () { evBusy = null; });
  }
  function showRsvpPanel() {
    var p = $('#hz-rsvp-panel'); if (!p) return;
    p.hidden = !evt;
    if (evt) { $('#a-dash').href = adminUrl(evt); $('#a-short').textContent = shortUrl(evt.id).replace(/^https?:\/\//, ''); }
  }
  form.addEventListener('input', function () { clearTimeout(evTimer); evTimer = setTimeout(ensureEvent, 1500); });
  form.addEventListener('change', function () { clearTimeout(evTimer); evTimer = setTimeout(ensureEvent, 1500); });
  if (registered()) { showRsvpPanel(); ensureEvent(); }
  reg.addEventListener('submit', function () { setTimeout(ensureEvent, 0); });
  $('#a-dash').addEventListener('click', function () { ev('rsvp_dashboard', { from: 'generator' }); });
  $('#a-short-copy').addEventListener('click', function (e) { if (evt) copy(shortUrl(evt.id), e.currentTarget); });

  // לבדיקות מקומיות
  window.__hz.read = read;
  window.__hz.ensureEvent = ensureEvent;
  window.__hz.messagePdf = function () { return messagePdf(big, data); };
  window.__hz.posterPdf = function () { return posterPdf(data, guestUrl(data)); };
})();
