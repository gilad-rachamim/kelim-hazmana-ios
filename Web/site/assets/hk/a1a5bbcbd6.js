(function(w){var a=!!w.HakelimApp;try{if(/[?&]utm_source=play_/.test(location.search))sessionStorage.setItem('hk_app','1');if(sessionStorage.getItem('hk_app'))a=true}catch(e){}if(a){w.hkApp=1;w['ga-disable-G-4QR4583VST']=true;w.fbq=function(){};var c=document.createElement('style');c.textContent='.fb-q,.fb-rate,.fb-thanks,.fb-more{display:none!important}';document.head.appendChild(c)}})(window)
;
(function(w,d){var M='optout',K='hk-consent',S='hk-consent-seen',v=null,box=null,t=0,tm=0;try{v=localStorage.getItem(K)}catch(e){}
var gpc=!!navigator.globalPrivacyControl,z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
var o=M==='optin'||/^(Europe\/|Atlantic\/(Canary|Madeira|Reykjavik|Azores|Faroe)|Africa\/Ceuta|Asia\/(Nicosia|Famagusta))/.test(z);
function off(){w.hkNo=1;w['ga-disable-G-4QR4583VST']=true}
if(v==='no'||gpc||(o&&v!=='yes')){off();w.fbq=w._fbq=function(){}}
function app(){return w.hkApp||d.documentElement.classList.contains('in-app')}
function place(){if(!box)return;var h=0;[].forEach.call(d.querySelectorAll('.hk-bnav,.dock,.install-bar'),function(e){var r=e.getBoundingClientRect();if(r.height&&getComputedStyle(e).position==='fixed'&&r.top>w.innerHeight/2&&r.top<w.innerHeight)h=Math.max(h,w.innerHeight-r.top)});
box.style.bottom='calc('+(h+8)+'px + '+(h?'0px':'env(safe-area-inset-bottom,0px)')+')'}
function close(){if(!box)return;clearInterval(t);clearTimeout(tm);w.removeEventListener('resize',place);w.removeEventListener('scroll',sc);w.removeEventListener('pagehide',close);box.remove();box=null}
function busy(){return box&&(box.matches(':hover')||box.contains(d.activeElement))}
function hide(){if(busy())tm=setTimeout(hide,3000);else close()}
function sc(){if(w.scrollY>300&&!busy())close()}
function choose(x){v=x;try{localStorage.setItem(K,x)}catch(e){}close();
if(x==='no'){off();if(w.fbq)w.fbq('consent','revoke')}else if(w.hkNo&&!gpc)location.reload()}
function show(auto){if(box||app()||!d.body)return;var l=(d.documentElement.lang||'he').slice(0,2),two=o||!auto;
var T=l==='en'?['We measure visits and ads.','May we measure visits and ads?','Privacy','Decline','Yes','No','Close','Measurement consent']:l==='fr'?['Nous mesurons les visites et la publicité.','Pouvons-nous mesurer les visites et la publicité ?','Confidentialité','Refuser','Oui','Non','Fermer','Consentement à la mesure']:l==='ru'?['Измеряем посещения и рекламу.','Можно измерять посещения и рекламу?','Подробнее','Отказ','Да','Нет','Закрыть','Согласие на измерение']:['מודדים כניסות ופרסום.','למדוד כניסות ופרסום?','פרטיות','לסרב','כן','לא','סגירה','הסכמה למדידה'];
if(!d.getElementById('hk-cs-css')){var c=d.createElement('style');c.id='hk-cs-css';c.textContent='#hk-cs{position:fixed;left:8px;z-index:60;box-sizing:border-box;max-width:min(260px,calc(100vw - 16px));display:flex;flex-wrap:wrap;align-items:center;gap:0 .5rem;margin:0;padding:2px 8px;background:#fff;color:#333;border:1px solid #bbb;border-radius:10px;box-shadow:0 1px 6px rgba(0,0,0,.14);font-size:12px;line-height:1.3;text-align:start}#hk-cs a,#hk-cs button{display:inline-flex;align-items:center;justify-content:center;min-width:28px;min-height:28px;margin:0;padding:0 2px;border:0;background:none;color:#0b4f8a;font:inherit;text-decoration:underline;cursor:pointer}#hk-cs button.x{color:#444;text-decoration:none;font-size:14px}@media print{#hk-cs{display:none!important}}';d.head.appendChild(c)}
box=d.createElement('div');box.id='hk-cs';box.className='no-print';box.dir=l==='en'||l==='fr'||l==='ru'?'ltr':'rtl';box.setAttribute('role','region');box.setAttribute('aria-label',T[7]);box.setAttribute('data-nosnippet','');
function B(v,t){return '<button type="button" data-v="'+v+'">'+t+'</button>'}
box.innerHTML='<span>'+T[two?1:0]+'</span><a href="/kelim/'+(l==='en'||l==='fr'||l==='ru'?l+'/':'')+'pratiut/">'+T[2]+'</a>'+(two?B('yes',T[4])+B('no',T[5]):B('no',T[3])+'<button type="button" class="x" data-v="x" aria-label="'+T[6]+'">✕</button>');
box.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;var x=b.getAttribute('data-v');if(x==='x')close();else choose(x)});
d.body.appendChild(box);place();t=setInterval(place,1000);w.addEventListener('resize',place);w.addEventListener('pagehide',close);
if(auto&&!o){tm=setTimeout(hide,8000);w.addEventListener('scroll',sc,{passive:true})}}
d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-hk-consent]')){e.preventDefault();close();show()}});
function start(){if(v==='yes'||v==='no'||gpc||app())return;try{if(localStorage.getItem(S))return;localStorage.setItem(S,'1')}catch(e){}show(1)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start()})(window,document)
;
(function(w,d){var q=[],z=[],on=0,E=['pointerdown','keydown','touchstart','scroll','wheel'];function add(s){if(w.hkApp||w.hkNo)return;var e=d.createElement('script');e.async=true;e.src=s;d.head.appendChild(e)}function go(e){var t=e&&e.target;if(on>1||(t&&t.closest&&t.closest('#hk-cs'))||(e&&e.type==='scroll'&&t!==d))return;on=2;q.splice(0).concat(z.splice(0)).forEach(add)}w.hkLater=function(s,slow){if(on>1||on&&!slow)add(s);else (slow?z:q).push(s)};function soon(){if(!on){on=1;q.splice(0).forEach(add)}}if(/\/todah?(\/|$)/.test(location.pathname)||/[?&](gclid|gbraid|wbraid|fbclid|utm_[a-z]+)=/.test(location.search)){on=2;return}E.forEach(function(n){w.addEventListener(n,go,{passive:true,capture:true})});d.addEventListener('visibilitychange',function(){if(d.visibilityState==='hidden')go()});function arm(){setTimeout(soon,3000);setTimeout(go,10000)}if(d.readyState==='complete')arm();else w.addEventListener('load',arm)})(window,document);
;
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-4QR4583VST');hkLater('https://www.googletagmanager.com/gtag/js?id=G-4QR4583VST');
