// טקסטים צרפתיים למחולל ההזמנות (נטען רק בדפי fr, לפני eruim-hazmana.js)
(function () {
  'use strict';
  var D = {};
  D['ביום ___'] = "le ___";
  D['המקום ___'] = "Lieu ___";
  D['\n\nהזמנה כזאת לשמחה שלכם, בחינם: '] = "\n\nUne invitation comme celle-ci pour votre fête, gratuitement : ";
  D['ניווט: '] = "Itinéraire : ";
  D['ליומן גוגל'] = "Google Agenda";
  D['הקישור לאורחים'] = "Lien des invités";
  D['ניווט ב-Waze'] = "Itinéraire Waze";
  D['הועתק ✓'] = "Copié ✓";
  D[' <span class="opt">(לא חובה)</span>'] = " <span class=\"opt\">(facultatif)</span>";
  D[' <span class="opt">(בשביל כפתור הניווט)</span>'] = " <span class=\"opt\">(pour le bouton d’itinéraire)</span>";
  D['ההזמנה הוכנה בחינם במיזם הכלים של גילעד רחמים, מיזם חסד. להכנת הזמנה משלכם: '] = 'Invitation créée gratuitement avec le projet d’outils de Gilad Rahamim, un projet de hessed. Créez la vôtre : ';
  D['<p class="eh-hint">למיקום מדויק: ב-Waze בוחרים את המקום, „שיתוף”, „העתקה”, ומדביקים כאן.</p>'] = "<p class=\"eh-hint\">Pour un lieu précis : dans Waze, choisissez l’endroit, « Partager », « Copier », puis collez ici.</p>";
  D['<fieldset class="eh-step"><legend>איזו שמחה?</legend><div class="eh-kinds" role="radiogroup" aria-label="סוג האירוע">'] = "<fieldset class=\"eh-step\"><legend>Quelle fête ?</legend><div class=\"eh-kinds\" role=\"radiogroup\" aria-label=\"Type d’événement\">";
  D['<a class="eh-kind-out" href="/mohel/hazmana/?utm_source=eruim_hazmana">ברית, זבד הבת, פדיון הבן ←</a></div></fieldset>'] = "<a class=\"eh-kind-out\" href=\"/mohel/hazmana/?utm_source=eruim_hazmana\">Brit mila, zeved habat, pidyon haben (en hébreu) →</a></div></fieldset>";
  D['איך קוראים לשמחה?'] = "Comment appelez-vous la fête ?";
  D['<fieldset class="eh-step"><legend>מי שמח</legend>'] = "<fieldset class=\"eh-step\"><legend>Qui fête ?</legend>";
  D['<fieldset class="eh-step"><legend>מתי ואיפה</legend>'] = "<fieldset class=\"eh-step\"><legend>Quand et où ?</legend>";
  D['<div class="field"><span class="label">איך לכתוב את התאריך?</span><div class="radios">'] = "<div class=\"field\"><span class=\"label\">Comment écrire la date ?</span><div class=\"radios\">";
  D['עברי ולועזי'] = "Hébraïque et civile";
  D['עברי'] = "Hébraïque";
  D['לועזי'] = "Civile";
  D['<fieldset class="eh-step"><legend>העלייה לתורה <span class="opt">(לא חובה)</span></legend>'] = "<fieldset class=\"eh-step\"><legend>La montée à la Torah <span class=\"opt\">(facultatif)</span></legend>";
  D['<option value="0">בלי פסוק</option>'] = "<option value=\"0\">Sans verset</option>";
  D['<fieldset class="eh-step"><legend>תוספות</legend>'] = "<fieldset class=\"eh-step\"><legend>Options</legend>";
  D['<div class="field"><label for="eh-vs">פסוק בראש ההזמנה</label><select id="eh-vs" name="vs">'] = "<div class=\"field\"><label for=\"eh-vs\">Verset en tête de l’invitation</label><select id=\"eh-vs\" name=\"vs\">";
  D['<div class="field"><label for="eh-fr">שורה משלכם <span class="opt">(לא חובה)</span></label><input id="eh-fr" name="fr" type="text" maxlength="120" placeholder="למשל: הכניסה מהחניון התחתון"></div>'] = "<div class=\"field\"><label for=\"eh-fr\">Votre propre ligne <span class=\"opt\">(facultatif)</span></label><input id=\"eh-fr\" name=\"fr\" type=\"text\" maxlength=\"120\" placeholder=\"Ex. : entrée par le parking du sous-sol\"></div>";
  D['<div class="field"><label for="eh-end">שורת הסיום</label><input id="eh-end" name="end" type="text" maxlength="80" placeholder="'] = "<div class=\"field\"><label for=\"eh-end\">Dernière ligne</label><input id=\"eh-end\" name=\"end\" type=\"text\" maxlength=\"80\" placeholder=\"";
  D['<label class="check"><input type="checkbox" name="nobsd"> <span>בלי בס״ד בפינה</span></label>'] = "<label class=\"check\"><input type=\"checkbox\" name=\"nobsd\"> <span>Sans « <span lang=\"he\" dir=\"rtl\">בס״ד</span> » dans le coin</span></label>";
  D['<div class="field"><label for="eh-tel">הטלפון שלכם, לאישורי הגעה בווטסאפ <span class="opt">(לא חובה)</span></label><input id="eh-tel" name="tel" type="tel" inputmode="tel" dir="ltr" style="text-align:right" placeholder="050-0000000" maxlength="20">'] = "<div class=\"field\"><label for=\"eh-tel\">Votre téléphone <span class=\"opt\">(facultatif)</span></label><input id=\"eh-tel\" name=\"tel\" type=\"tel\" inputmode=\"tel\" dir=\"ltr\" style=\"text-align:left\" placeholder=\"050-0000000\" maxlength=\"20\">";
  D['<p class="eh-hint">אם תמלאו, בקישור לאורחים יופיעו כפתורי "מגיעים" ו"לא נוכל", שנפתחים אצלכם בווטסאפ. המספר נשמר רק בקישור, לא אצלנו.</p></div>'] = "<p class=\"eh-hint\">Le numéro n’est pas utilisé dans la version française.</p></div>";
  D['<fieldset class="eh-step"><legend>העיצוב</legend><div class="eh-styles" role="radiogroup" aria-label="סגנון העיצוב">'] = "<fieldset class=\"eh-step\"><legend>Le style</legend><div class=\"eh-styles\" role=\"radiogroup\" aria-label=\"Style de l’invitation\">";
  D['<div class="er-note" id="eh-demo" hidden><span>זו דוגמה עם שמות בדויים, כדי שיהיה ברור איך זה נראה. משנים לשמחה שלכם, או מנקים ומתחילים.</span><button class="btn btn-line btn-sm" type="button" id="eh-clear">לנקות ולהתחיל</button></div>'] = "<div class=\"er-note\" id=\"eh-demo\" hidden><span>Ceci est un exemple avec des noms inventés, pour vous montrer le résultat. Remplacez-les par les vôtres, ou videz tout et commencez.</span><button class=\"btn btn-line btn-sm\" type=\"button\" id=\"eh-clear\">Vider et commencer</button></div>";
  D['<div class="eh-preview"><canvas id="eh-canvas" width="1080" height="1350" role="img" aria-label="תצוגה של ההזמנה"></canvas></div>'] = "<div class=\"eh-preview\"><canvas id=\"eh-canvas\" width=\"1080\" height=\"1350\" role=\"img\" aria-label=\"Aperçu de l’invitation\"></canvas></div>";
  D['<h2>ההזמנה מוכנה. בחינם, בלי הרשמה</h2>'] = "<h2>Votre invitation est prête. Gratuite, sans inscription</h2>";
  D['<button class="btn btn-gold wide" type="button" id="a-share"><svg class="ic"><use href="#wa"/></svg> שליחת התמונה בווטסאפ</button>'] = "<button class=\"btn btn-gold wide\" type=\"button\" id=\"a-share\"><svg class=\"ic\"><use href=\"#wa\"/></svg> Envoyer l’image sur WhatsApp</button>";
  D['<button class="btn btn-line" type="button" id="a-down"><svg class="ic"><use href="#down"/></svg> הורדת התמונה</button>'] = "<button class=\"btn btn-line\" type=\"button\" id=\"a-down\"><svg class=\"ic\"><use href=\"#down\"/></svg> Télécharger l’image</button>";
  D['<button class="btn btn-line" type="button" id="a-pdf"><svg class="ic"><use href="#down"/></svg> PDF עם קישורים</button>'] = "<button class=\"btn btn-line\" type=\"button\" id=\"a-pdf\"><svg class=\"ic\"><use href=\"#down\"/></svg> PDF avec liens</button>";
  D['<a class="btn btn-line" id="a-wa" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> טקסט לווטסאפ</a>'] = "<a class=\"btn btn-line\" id=\"a-wa\" href=\"#\" target=\"_blank\" rel=\"noopener\"><svg class=\"ic\"><use href=\"#wa\"/></svg> Texte pour WhatsApp</a>";
  D['<button class="btn btn-line" type="button" id="a-text">העתקת הטקסט</button>'] = "<button class=\"btn btn-line\" type=\"button\" id=\"a-text\">Copier le texte</button>";
  D['<button class="btn btn-line" type="button" id="a-link"><svg class="ic"><use href="#share"/></svg> העתקת הקישור לאורחים</button>'] = "<button class=\"btn btn-line\" type=\"button\" id=\"a-link\"><svg class=\"ic\"><use href=\"#share\"/></svg> Copier le lien des invités</button>";
  D['<a class="btn btn-line" id="a-view" href="#" target="_blank" rel="noopener">איך האורחים יראו?</a>'] = "<a class=\"btn btn-line\" id=\"a-view\" href=\"#\" target=\"_blank\" rel=\"noopener\">Ce que verront les invités</a>";
  D['<a class="btn btn-line" id="a-gcal" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#cal"/></svg> ליומן גוגל</a>'] = "<a class=\"btn btn-line\" id=\"a-gcal\" href=\"#\" target=\"_blank\" rel=\"noopener\"><svg class=\"ic\"><use href=\"#cal\"/></svg> Google Agenda</a>";
  D['<a class="btn btn-line" id="a-ics" href="#" download="hazmana.ics"><svg class="ic"><use href="#cal"/></svg> ליומן בטלפון</a>'] = "<a class=\"btn btn-line\" id=\"a-ics\" href=\"#\" download=\"hazmana.ics\"><svg class=\"ic\"><use href=\"#cal\"/></svg> Agenda du téléphone</a>";
  D['<p class="eh-hint">בקישור לאורחים: ההזמנה, ניווט ב-Waze והוספה ליומן.</p>'] = "<p class=\"eh-hint\">Les fichiers d’agenda contiennent le lieu de la fête.</p>";
  D['<div class="eh-rsvp-panel" id="eh-rsvp-panel"><h3>אישורי הגעה ולוח מעקב, בחינם</h3>'] = "<div class=\"eh-rsvp-panel\" id=\"eh-rsvp-panel\"><h3>Réponses des invités</h3>";
  D['<p class="eh-hint" id="r-off-txt">האורחים לוחצים בקישור "מגיעים? כמה?", ואתם רואים בלוח מי אישר, כמה מגיעים בסך הכול ומי לא יגיע. פרטי האירוע, תמונת ההזמנה והתשובות נשמרים בשרת שלנו ונמחקים מעצמם 30 יום אחרי האירוע.</p>'] = "<p class=\"eh-hint\" id=\"r-off-txt\">Disponible dans la version en hébreu.</p>";
  D['<button class="btn btn-gold btn-block" type="button" id="r-on">להפעיל אישורי הגעה</button>'] = "<button class=\"btn btn-gold btn-block\" type=\"button\" id=\"r-on\">Activer</button>";
  D['<div id="r-live" hidden><p class="eh-short">הקישור לאורחים: <bdi dir="ltr" id="r-short"></bdi> <button class="btn btn-line" type="button" id="r-copy">העתקה</button></p>'] = "<div id=\"r-live\" hidden><p class=\"eh-short\">Lien : <bdi dir=\"ltr\" id=\"r-short\"></bdi> <button class=\"btn btn-line\" type=\"button\" id=\"r-copy\">Copier</button></p>";
  D['<a class="btn btn-gold btn-block" id="r-dash" href="#" target="_blank" rel="noopener">ללוח המעקב שלי</a>'] = "<a class=\"btn btn-gold btn-block\" id=\"r-dash\" href=\"#\" target=\"_blank\" rel=\"noopener\">Tableau de suivi</a>";
  D['<a class="btn btn-line btn-block" id="r-ishurim" href="#" target="_blank" rel="noopener">ניהול אישורי הגעה ורשימת מוזמנים</a>'] = "<a class=\"btn btn-line btn-block\" id=\"r-ishurim\" href=\"#\" target=\"_blank\" rel=\"noopener\">Liste des invités</a>";
  D['<p class="eh-hint">הלוח פרטי: רק מי שיש לו את הקישור הזה רואה את התשובות. הוא שמור בטלפון הזה, ושווה לשמור אותו גם בצד (למשל לשלוח לעצמכם בווטסאפ). <a class="gold" href="#" id="r-self" target="_blank" rel="noopener">לשלוח לעצמי</a></p></div>'] = "<p class=\"eh-hint\">Tableau privé. <a class=\"gold\" href=\"#\" id=\"r-self\" target=\"_blank\" rel=\"noopener\">Me l’envoyer</a></p></div>";
  D['<div class="eh-poster-box"><h3>מודעה A4 עם קוד QR</h3><p class="eh-hint">לתלות בבית הכנסת, בעבודה או בבניין. מי שסורק מקבל את ההזמנה, ניווט והוספה ליומן.</p>'] = "<div class=\"eh-poster-box\"><h3>Affiche A4</h3><p class=\"eh-hint\">Affiche.</p>";
  D['<div class="eh-poster"><canvas id="eh-poster" width="540" height="764" role="img" aria-label="תצוגה של המודעה"></canvas></div>'] = "<div class=\"eh-poster\"><canvas id=\"eh-poster\" width=\"540\" height=\"764\" role=\"img\" aria-label=\"Aperçu de l’affiche\"></canvas></div>";
  D['<button class="btn btn-gold btn-block" type="button" id="a-poster"><svg class="ic"><use href="#down"/></svg> הורדת המודעה (PDF)</button></div>'] = "<button class=\"btn btn-gold btn-block\" type=\"button\" id=\"a-poster\"><svg class=\"ic\"><use href=\"#down\"/></svg> Télécharger l’affiche (PDF)</button></div>";
  D['<div class="eh-soft" id="eh-soft" hidden><p><strong>מזל טוב!</strong> הכלי הזה בחינם, ונבנה כדי לעזור. מכירים עוד מישהו שמתכנן שמחה? שלחו לו את הקישור.</p>'] = "<div class=\"eh-soft\" id=\"eh-soft\" hidden><p><strong>Mazal tov !</strong> Cet outil est gratuit et a été créé pour rendre service. Vous connaissez quelqu’un qui prépare une fête ? Envoyez-lui le lien.</p>";
  D['<a class="btn btn-line" id="a-tell" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח את הכלי לחבר</a></div>'] = "<a class=\"btn btn-line\" id=\"a-tell\" href=\"#\" target=\"_blank\" rel=\"noopener\"><svg class=\"ic\"><use href=\"#wa\"/></svg> Envoyer l’outil à un ami</a></div>";
  D['מחולל הזמנות בחינם, בלי הרשמה ובלי פרסומות. הזמנה מעוצבת לווטסאפ תוך דקה: '] = "Créateur d’invitations gratuit, sans inscription et sans publicité. Une belle invitation pour WhatsApp en une minute : ";
  D['ה-PDF לא נטען. רעננו את הדף ונסו שוב.'] = "Le PDF ne s’est pas chargé. Actualisez la page et réessayez.";
  // ---------- תוכן צרפתי: מוחל רק כשהדף lang="fr" ----------
  var MON = { tishri: 'Tichri', tishrei: 'Tichri', heshvan: 'Hechvan', cheshvan: 'Hechvan', kislev: 'Kislev', tevet: 'Tevet', shevat: 'Chevat', 'adar i': 'Adar I', 'adar ii': 'Adar II', adar: 'Adar', nisan: 'Nissan', iyar: 'Iyar', sivan: 'Sivan', tamuz: 'Tamouz', av: 'Av', elul: 'Eloul' };
  var hf = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  var gf = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat'];
  function hebrew(d) {
    var o = {}; hf.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return parseInt(o.day, 10) + ' ' + (MON[(o.month || '').toLowerCase()] || o.month) + ' ' + parseInt(o.year, 10);
  }
  function when(dt, fm) {
    var g = gf.format(dt).replace(/^1 /, '1er ');
    var head = 'le ' + WD[dt.getDay()] + ' ';
    if (fm === 'greg') return head + g;
    if (fm === 'heb') return head + hebrew(dt);
    return head + g + ' (' + hebrew(dt) + ')';
  }
  function clean(s) { return (s || '').trim(); }
  function hm(t) { return (t || '').replace(/^0(\d)/, '$1').replace(':', 'h'); }
  function names(a, b) { a = clean(a); b = clean(b); return a && b ? a + ' et ' + b : a || b; }
  function fam(d) { var p = clean(d.p1), f = clean(d.fam); if (p && f) return p + ' ' + f; return f ? 'Famille ' + f : p; }
  function tl(a, ta, b, tb) {
    if (ta && tb) return a + ' ' + hm(ta) + ' · ' + b + ' ' + hm(tb);
    if (tb) return b + ' à ' + hm(tb);
    return ta ? 'à ' + hm(ta) : 'à ___';
  }
  function at(d) { return tl('', d.tm); }
  function parents(d) { return [clean(d.p1), clean(d.p2)].filter(String); }
  function host(d) { return d.host ? [clean(d.host)] : []; }
  var BLESS = 'Avec reconnaissance envers Hachem';
  var INV = 'nous avons la joie de vous convier';
  var END = 'Votre présence sera notre joie';
  var WILL = 'La fête aura lieu, si D.ieu veut,';
  var couple = { nm1: 'Prénom du marié', nm2: 'Prénom de la mariée', p1: 'Parents du marié', p2: 'Parents de la mariée' };
  function lab(extra) { return Object.assign({}, couple, extra); }

  var K = {
    chatuna: { name: 'Mariage', of: 'au mariage', the: 'le mariage', will: 'La cérémonie aura lieu, si D.ieu veut,',
      lab: lab({ dt: 'Date du mariage', tm: 'Réception', t2: 'Houppa et kiddouchin', pl: 'La salle' }),
      ph: { nm1: 'David', nm2: 'Sarah', p1: 'Rina et Yossef Cohen' },
      open: function () { return [BLESS, INV + ' au mariage de nos enfants']; },
      big: function (d) { return names(d.nm1, d.nm2) || 'Le mariage'; },
      time: function (d) { return tl('Réception', d.tm, 'Houppa', d.t2); }, sign: parents, end: END,
      demo: { nm1: 'David', nm2: 'Sarah', p1: 'Rina et Yossef Cohen', p2: 'Michèle et Daniel Lévy', pl: 'Salle des Jardins', ad: '101 route de Hébron, Jérusalem' } },
    'bar-mitzva': { name: 'Bar mitsva', of: 'à la bar mitsva', the: 'la bar mitsva',
      lab: { nm1: 'Prénom du bar mitsva', dt: 'Date de la fête', tm: 'Heure de la fête', pl: 'Lieu de la fête' },
      ph: { nm1: 'Yonathan' },
      open: function () { return [BLESS, INV + ' à la bar mitsva de notre fils']; },
      big: function (d) { return clean(d.nm1) || 'Bar mitsva'; },
      after: function (d) {
        var a = [], dt = d.a_dt ? new Date(d.a_dt + 'T12:00:00') : null, w = dt ? when(dt, d.fm) : '';
        if (w || d.a_par || d.a_pl) {
          a.push('Montée à la Torah' + (d.a_par ? ', paracha ' + clean(d.a_par) : ''));
          var x = [w, d.a_pl ? 'à la synagogue ' + clean(d.a_pl).replace(/^synagogue\s*/i, '') : ''].filter(String).join(', ');
          if (x) a.push(x);
        }
        return a;
      },
      time: at, sign: function (d) { var s = fam(d); return s ? [s] : []; }, end: END,
      demo: { nm1: 'Yonathan', p1: 'Chira et Elad', fam: 'Abraham', pl: 'Salle « Birkat Chalom »', ad: '20 rue HaNeviim, Beit Chemech', a_pl: 'Ohel Its’hak' } },
    'bat-mitzva': { name: 'Bat mitsva', of: 'à la bat mitsva', the: 'la bat mitsva',
      lab: { nm1: 'Prénom de la bat mitsva', dt: 'Date de la fête', tm: 'Heure de la fête', pl: 'Lieu de la fête' },
      ph: { nm1: 'Hadas' },
      open: function () { return [BLESS, INV + ' à la bat mitsva de notre fille']; },
      big: function (d) { return clean(d.nm1) || 'Bat mitsva'; },
      time: at, sign: function (d) { var s = fam(d); return s ? [s] : []; }, end: END,
      demo: { nm1: 'Hadas', p1: 'Orit et Avi', fam: 'Mizrahi', pl: 'Jardin de réception « Shaked »', ad: '4 rue HaRimon, Modiin' } },
    erusin: { name: 'Fiançailles', of: 'aux fiançailles', the: 'les fiançailles',
      vr: ['Fiançailles', 'Vort', 'Soirée de fiançailles'], lab: lab({ vr: 'Comment appelez-vous la fête ?' }),
      open: function (d) { return [BLESS, INV + ' – ' + (d.vr || 'Fiançailles') + ' de nos enfants']; },
      big: function (d) { return names(d.nm1, d.nm2) || 'Fiançailles'; }, time: at, sign: parents, end: END,
      demo: { nm1: 'Elie', nm2: 'Tehila', p1: 'Famille Perets', p2: 'Famille Bitton', pl: 'Chez la famille Bitton', ad: '12 rue HaDekel, Ashdod' } },
    china: { name: 'Henné', of: 'au henné', the: 'le henné',
      lab: lab({ dt: 'Date du henné', tm: 'Heure du henné' }),
      open: function () { return [BLESS, INV + ' à la soirée du henné de']; },
      big: function (d) { return names(d.nm1, d.nm2) || 'Soirée du henné'; }, time: at, sign: parents, end: 'Venez partager notre joie',
      demo: { nm1: 'Chalom', nm2: 'Ortal', p1: 'Famille Ohayon', p2: 'Famille Dahan', pl: 'Salle « Or Hahaïm »', ad: '30 boulevard Yerouchalaïm, Netivot' } },
    'sheva-brachot': { name: 'Cheva brakhot', of: 'aux cheva brakhot', the: 'les cheva brakhot',
      vr: ['Repas des cheva brakhot', 'Chabbat ’Hatan', 'Chabbat Kala', 'Chabbat cheva brakhot'],
      lab: lab({ host: 'Les hôtes', vr: 'Quelle fête ?' }), ph: { host: 'Famille Abraham' },
      open: function (d) { return [BLESS, INV + ' – ' + (d.vr || 'Repas des cheva brakhot') + ' en l’honneur des mariés']; },
      big: function (d) { return names(d.nm1, d.nm2) || 'Cheva brakhot'; }, time: at, sign: host, end: END,
      demo: { nm1: 'David', nm2: 'Sarah', host: 'Famille Stern', pl: 'Chez la famille Stern', ad: '7 rue HaEla, Alon Chevout' } },
    'yom-huledet': { name: 'Anniversaire', of: 'à l’anniversaire', the: 'l’anniversaire', will: 'Rendez-vous, si D.ieu veut,',
      lab: { nm1: 'Qui fête son anniversaire ?', age: 'Quel âge ?', host: 'Qui invite' },
      ph: { nm1: 'Mamie Rachel', age: '80', host: 'Les enfants et petits-enfants' },
      open: function () { return ['Venez faire la fête avec nous', 'pour l’anniversaire de']; },
      big: function (d) { return clean(d.nm1) || 'Anniversaire'; },
      after: function (d) { var a = clean(d.age); return [a ? a + ' ans, ça se fête !' : 'Joyeux anniversaire']; },
      time: at, sign: host, end: 'On vous attend !',
      demo: { nm1: 'Mamie Rachel', host: 'Les enfants, petits-enfants et arrière-petits-enfants', pl: 'Restaurant « HaGuefen »', ad: '50 rue de Jaffa, Jérusalem' } },
    chalake: { name: '’Halaké', of: 'à la ’halaké', the: 'la ’halaké',
      vr: ['’Halaké', 'Première coupe de cheveux', 'Upshérin'],
      lab: { nm1: 'Prénom de l’enfant', vr: 'Comment appelez-vous la fête ?', dt: 'Date', tm: 'Heure' }, ph: { nm1: 'Chmouel' },
      open: function (d) { return [BLESS, INV + ' – ' + (d.vr || '’Halaké') + ' de notre fils']; },
      big: function (d) { return clean(d.nm1) || '’Halaké'; }, after: function () { return ['qui fête ses trois ans']; },
      time: at, sign: function (d) { var s = fam(d); return s ? [s] : []; }, end: END,
      demo: { nm1: 'Chmouel', p1: 'Esther et Nethanel', fam: 'Gabay', pl: 'Synagogue « Ahavat Tsion »', ad: '8 rue HaRav Kook, Rehovot' } },
    'sefer-torah': { name: 'Inauguration d’un Sefer Torah', of: 'à l’inauguration du Sefer Torah', the: 'l’inauguration du Sefer Torah',
      lab: { host: 'Qui invite', tm: 'Départ du cortège', pl: 'Lieu de départ', pl2: 'Vers quelle synagogue', ad: 'Adresse de départ' },
      ph: { host: 'Famille Cohen et communauté « Ohel Moché »', pl: 'Chez la famille Cohen, 3 rue HaGuefen', pl2: 'Synagogue « Ohel Moché »' },
      open: function () { return [BLESS, INV + ' à la joie de']; },
      big: function () { return 'L’inauguration d’un Sefer Torah'; },
      time: function (d) { return d.tm ? 'Départ du cortège à ' + hm(d.tm) : 'à ___'; },
      place: function (d) {
        var a = [];
        if (d.pl) a.push('Départ : ' + clean(d.pl));
        if (d.pl2) a.push('Arrivée : ' + clean(d.pl2));
        return a.length ? a : ['Lieu ___'];
      },
      sign: host, end: 'Venez vous réjouir avec nous dans la joie de la Torah',
      demo: { host: 'Famille Cohen et communauté « Ohel Moché »', lzn: 'À la mémoire de notre père Moché ben Sarah z’’l', pl: 'Chez la famille Cohen, 3 rue HaGuefen', pl2: 'Synagogue « Ohel Moché »', ad: '3 rue HaGuefen, Petah Tikva' } },
    'chanukat-bayit': { name: 'Pendaison de crémaillère', of: 'à la ’Hanoukat Habayit', the: 'la ’Hanoukat Habayit',
      lab: { host: 'Qui invite', pl: 'Où' }, ph: { host: 'Famille Lévy', pl: 'Dans notre nouvelle maison' },
      open: function () { return [BLESS, INV + ' à la']; },
      big: function () { return '’Hanoukat Habayit'; }, time: at, sign: host, end: 'Nous vous attendons chez nous',
      demo: { host: 'Yaël et Ouri Lévy', pl: 'Dans notre nouvelle maison', ad: '14 rue HaZayit, Harish' } }
  };
  var FIELDS = {
    nm1: ['Prénom', 'David'], nm2: ['Prénom', 'Sarah'], p1: ['Prénoms des parents', 'Rina et Yossef'], p2: ['Parents', 'Michèle et Daniel Lévy'],
    fam: ['Nom de famille', 'Cohen'], gp: ['Grands-parents', 'Familles Cohen, Lévy et Abraham'], host: ['Qui invite', 'Famille Cohen'], age: ['Âge', '40'],
    lzn: ['À la mémoire de / pour le mérite de', 'À la mémoire de notre père Moché ben Sarah z’’l'],
    dt: ['Date', ''], tm: ['Heure', ''], t2: ['Autre heure', ''], pl: ['Lieu', 'Salle des Jardins'], pl2: ['Autre lieu', ''],
    ad: ['Adresse', '5 rue HaRav Kook, Jérusalem'], a_dt: ['Date de la montée à la Torah', ''], a_par: ['Paracha de la semaine', 'Vayéra'], a_pl: ['Synagogue', 'Ohel Its’hak']
  };
  var REF = { kol: 'Jérémie 33, 11', matza: 'Proverbes 18, 22', zehayom: 'Psaumes 118, 24', dodi: 'Cantique 5, 16', kechatan: 'Isaïe 61, 10', achim: 'Psaumes 133, 1',
    torah: 'Deutéronome 33, 4', etz: 'Proverbes 3, 18', chanoch: 'Proverbes 22, 6', lekach: 'Proverbes 4, 2', kvuda: 'Psaumes 45, 14', bruchah: 'Ruth 3, 10',
    rabot: 'Proverbes 31, 29', higdil: 'Psaumes 126, 3', banim: 'Psaumes 128, 6', baruch: 'Psaumes 118, 26', mizmor: 'Psaumes 30, 1', chochma: 'Proverbes 24, 3', imhashem: 'Psaumes 127, 1' };
  var THEMES = { zahav: 'Or classique', modern: 'Moderne épuré', yerushalmi: 'Jérusalem', marokai: 'Jérusalem marocain', prachim: 'Fleuri délicat', sfaradi: 'Séfarade', lavan: 'Blanc (peu d’encre)', zayit: 'Vert olive', layla: 'Nuit étoilée' };

  window.EH_FR = {
    D: D,
    CREDIT: 'Une invitation comme celle-ci, gratuite : hakelim.com/kelim/eruim/hazmana/fr',
    when: when,
    patch: function (kinds, fields, psukim, themes) {
      Object.keys(K).forEach(function (k) {
        var t = kinds[k], f = K[k];
        var demo = Object.assign({}, t.demo, f.demo);
        Object.assign(t, f, { demo: demo });
        t.will = f.will || WILL;
      });
      Object.keys(FIELDS).forEach(function (k) { fields[k][0] = FIELDS[k][0]; fields[k][1] = FIELDS[k][1]; });
      Object.keys(REF).forEach(function (k) { psukim[k][1] = REF[k]; });
      Object.keys(THEMES).forEach(function (k) { themes[k].name = THEMES[k]; });
    }
  };
})();
