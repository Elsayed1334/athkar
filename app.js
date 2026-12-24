(function(){
'use strict';
function el(i){return document.getElementById(i)}
var CATS=(window.ATHKAR||[]);
function key(c,i){return c+'|'+i}
function load(n,d){try{var s=localStorage.getItem(n);return s?JSON.parse(s):d}catch(e){return d}}
function save(n,v){try{localStorage.setItem(n,JSON.stringify(v))}catch(e){}}
var counts=load('ath_cnt',{}), favs=load('ath_fav',{}), night=load('ath_night',false), lastRem=load('ath_rem',''), lastNotif=load('ath_notif','');
function done(c,idx){return (counts[key(c.id,idx)]||0)>=(c.items[idx].n||1)}
function catDone(c){var d=0;for(var i=0;i<c.items.length;i++){if(done(c,i))d++}return d}

/* ---------- صوت ---------- */
var speaking=false;
function speak(txt){
 stopSpeak();
 if(window.Android&&window.Android.speak){window.Android.speak(txt);speaking=true;return}
 if('speechSynthesis' in window){
 var u=new SpeechSynthesisUtterance(txt);u.lang='ar-SA';u.rate=0.9;
 u.onend=function(){speaking=false};
 window.speechSynthesis.speak(u);speaking=true;
 }
}
function stopSpeak(){
 if(window.Android&&window.Android.stopSpeak){try{window.Android.stopSpeak()}catch(e){}}
 if('speechSynthesis' in window){try{window.speechSynthesis.cancel()}catch(e){}}
 speaking=false;
}

/* ---------- تنقل ---------- */
function show(v){
 document.body.classList.toggle('on-home', v==='home');
 var vs=document.querySelectorAll('.view');
 for(var i=0;i<vs.length;i++)vs[i].classList.remove('active');
 var t=el('view-'+v); if(t)t.classList.add('active');
 var tabs=document.querySelectorAll('.tab');
 for(var j=0;j<tabs.length;j++)tabs[j].classList.toggle('active',tabs[j].dataset.v===v);
 window.scrollTo(0,0);
}

/* ---------- الأقسام ---------- */
function renderHome(){
 var h='';
 for(var i=0;i<CATS.length;i++){
 var c=CATS[i], d=catDone(c), pct=c.items.length?Math.round(d/c.items.length*100):0;
 h+='<button class="ccard" data-cat="'+c.id+'" style="--c:'+(c.color||'#2f7d63')+'">'+
 '<div class="cmark"></div>'+
 '<div class="cname">'+c.name+'</div>'+
 '<div class="cmeta">'+c.items.length+' ذكر · خلّصت '+d+'</div>'+
 '<div class="cbar"><span style="width:'+pct+'%"></span></div>'+
 '</button>';
 }
 el('cats').innerHTML=h;
}

/* ---------- عنصر ذكر ---------- */
function itemHTML(c,idx){
 var it=c.items[idx], k=key(c.id,idx), n=(counts[k]||0), isDone=n>=(it.n||1), fav=!!favs[k];
 return '<article class="item'+(isDone?' done':'')+'" data-c="'+c.id+'" data-i="'+idx+'">'+
 '<div class="ihead"><span class="isrc">'+it.s+'</span><button class="fav'+(fav?' on':'')+'" data-fav="'+k+'">'+(fav?'':'')+'</button></div>'+
 '<p class="itext">'+it.t+'</p>'+
 (it.f?'<p class="ifadl">'+it.f+'</p>':'')+
 '<div class="ifoot">'+
 '<button class="cnt'+(isDone?' fin':'')+'" data-cnt="'+k+'">'+(isDone?'':(it.n-(n%it.n||0))||it.n)+'</button>'+
 '<div class="cntlbl">'+(isDone?'تم بحمد الله':'اضغط العدّاد · '+(n)+'/'+it.n)+'</div>'+
 '</div></article>';
}

function renderCat(catId){
 var c=null;
 for(var i=0;i<CATS.length;i++)if(CATS[i].id===catId)c=CATS[i];
 if(!c)return;
 el('catTitle').textContent=c.name;
 var h='';
 for(var j=0;j<c.items.length;j++)h+=itemHTML(c,j);
 el('items').innerHTML=h;
 var pct=c.items.length?Math.round(catDone(c)/c.items.length*100):0;
 el('catFill').style.width=pct+'%';
 show('cat');
}

function renderFav(){
 var h='';
 for(var i=0;i<CATS.length;i++){
 for(var j=0;j<CATS[i].items.length;j++){
 if(favs[key(CATS[i].id,j)]) h+=itemHTML(CATS[i],j);
 }
 }
 el('favItems').innerHTML=h||'<p class="empty">مفيش أذكار في المفضلة لسه. اضغط النجمة جنب أي ذكر يتحفظ هنا.</p>';
}

/* ---------- تفاعل ---------- */
function findCat(id){for(var i=0;i<CATS.length;i++)if(CATS[i].id===id)return CATS[i];return null}
function findItem(k){var p=k.split('|');var c=findCat(p[0]);if(!c)return null;return {c:c,idx:+p[1],it:c.items[+p[1]]}}

document.addEventListener('click',function(e){
 var t=e.target.closest?e.target.closest('[data-cat],[data-cnt],[data-fav]'):null;
 if(!t)return;
 if(t.dataset.cat){ renderCat(t.dataset.cat); return }
 if(t.dataset.cnt){
 var f=findItem(t.dataset.cnt); if(!f)return;
 var k=t.dataset.cnt, n=(counts[k]||0)+1;
 counts[k]=n; save('ath_cnt',counts);
 var art=t.closest('.item');
 var fin=n>=(f.it.n||1);
 if(fin){ art.classList.add('done'); t.classList.add('fin'); t.textContent=''; }
 else { var rem=f.it.n-n; t.textContent=rem>0?rem:f.it.n; }
 var lbl=art.querySelector('.cntlbl');
 if(lbl)lbl.textContent=fin?'تم بحمد الله':('اضغط العدّاد · '+n+'/'+f.it.n);
 if(navigator.vibrate)try{navigator.vibrate(12)}catch(err){}
 var cat=findCat(f.c.id); var pct=cat.items.length?Math.round(catDone(cat)/cat.items.length*100):0;
 if(el('catFill'))el('catFill').style.width=pct+'%';
 return;
 }
 if(t.dataset.fav){
 var kk=t.dataset.fav, on=!favs[kk];
 if(on)favs[kk]=1; else delete favs[kk];
 save('ath_fav',favs);
 t.textContent=on?'':''; t.classList.toggle('on',on);
 return;
 }
});
document.querySelectorAll('.tab').forEach(function(b){ b.onclick=function(){
 (window.__soundStops||[]).forEach(function(f){try{f()}catch(e){}});
 if(b.dataset.v==='fav')renderFav();
 if(b.dataset.v==='home')renderHome();
 show(b.dataset.v);
}});
el('backHome').onclick=function(){renderHome();show('home')};
el('backHome2').onclick=function(){renderHome();show('home')};


/* ---------- الوضع الليلي ---------- */
function applyNight(){
 document.documentElement.classList.toggle('night',!!night);
 el('nightBtn').textContent=night?'نهاري':'ليلي';
}
el('nightBtn').onclick=function(){night=!night;save('ath_night',night);applyNight()};
applyNight();

/* ---------- تنبيه الصباح والمساء ---------- */
function todayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function window_(){var h=new Date().getHours();
 if(h>=5&&h<10)return {id:'sabah',label:'أذكار الصباح'};
 if(h>=15&&h<21)return {id:'masa',label:'أذكار المساء'};
 return null;
}
function checkRemind(){
 var w=window_(), b=el('remind');
 if(!w||lastRem===todayKey()+'|'+w.id){b.hidden=true;return}
 var c=findCat(w.id); var d=c?catDone(c):0;
 el('remindT').textContent=(d?('كمّل '+w.label+' — باقي '+(c.items.length-d)+' ذكر'):('حان وقت '+w.label+' '));
 b.hidden=false;
 el('remindGo').onclick=function(){renderCat(w.id)};
 el('remindX').onclick=function(){lastRem=todayKey()+'|'+w.id;save('ath_rem',lastRem);b.hidden=true};
}
checkRemind();
setInterval(checkRemind,60000);

/* ---------- إشعار المتصفح ---------- */
function notifState(txt){el('notifState').textContent=txt}
el('notifBtn').onclick=function(){
 if(!('Notification' in window)){notifState('المتصفح ده مش بيدعم الإشعارات، والتنبيه جوّه التطبيق شغّال.');return}
 Notification.requestPermission().then(function(p){
 if(p==='granted'){notifState('تم التشغيل هنبهك أول ما تفتح وقت الصباح أو المساء.');fireNotif()}
 else notifState('الإشعارات مرفوضة من إعدادات المتصفح. التنبيه جوّه التطبيق شغّال.');
 }).catch(function(){notifState('مش قادر أشغّل الإشعارات هنا.')});
};
function fireNotif(){
 if(!('Notification' in window)||Notification.permission!=='granted')return;
 var w=window_(); if(!w)return;
 var k=todayKey()+'|'+w.id; if(lastNotif===k)return;
 try{ new Notification('زاد الذاكرين',{body:'حان وقت '+w.label,icon:'icon.png',tag:k}); lastNotif=k; save('ath_notif',k); }catch(e){}
}
fireNotif();
setInterval(fireNotif,300000);

/* ---------- نسخ / مشاركة / عدّاد زوار ---------- */
document.querySelectorAll('.cp').forEach(function(b){ b.onclick=function(){
 try{navigator.clipboard.writeText(b.dataset.v)}catch(e){}
 b.textContent='تم '; setTimeout(function(){b.textContent='نسخ'},1500);
}});
el('shareBtn').onclick=function(){
 var url='https://athkar.itqan-ifrs.com/';
 if(navigator.share){navigator.share({title:'زاد الذاكرين',text:'زاد الذاكرين — أذكار وأدعية يومية، مجاني بدون إعلانات',url:url}).catch(function(){})}
 else{try{navigator.clipboard.writeText(url)}catch(e){}; el('shareBtn').textContent='تم نسخ اللينك '; setTimeout(function(){el('shareBtn').textContent='مشاركة التطبيق'},1600)}
};

renderHome();
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){}); }

/* ---------- قسم الخلفيات ---------- */
(function(){
 var W={items:null,page:0,PAGE:12};
 function $(i){return document.getElementById(i)}
 function render(){
 var g=$('wallGrid'); if(!g)return;
 var it=W.items||[], st=W.page*W.PAGE, en=Math.min(st+W.PAGE,it.length), h='';
 for(var i=st;i<en;i++){
 var w=it[i], t=String(w.text||'');
 h+='<div class="wcard"><img loading="lazy" decoding="async" src="'+(w.thumb||w.img)+'" onerror="this.onerror=null;this.src=\''+w.img+'\'" alt="خلفية: '+t.slice(0,40)+'">'
 +'<div class="wbody"><div class="wtxt">'+t+'</div><div class="wmeta">'+(w.cat||'')+(w.src?' · '+w.src:'')+'</div>'
 +'<div class="wbtns"><a href="'+w.img+'" download="'+w.id+'.jpg" target="_blank" rel="noopener"> تحميل</a>'
 +'<button data-wshare="'+w.img+'">↗ مشاركة</button></div></div></div>';
 }
 g.innerHTML=h;
 if($('wInfo'))$('wInfo').textContent=(W.page+1)+' / '+Math.max(1,Math.ceil(it.length/W.PAGE));
 if($('wallCnt'))$('wallCnt').textContent=it.length+' خلفية';
 }
 function load(){
 if(W.items){ render(); return }
 if(window.__WALLS && window.__WALLS.length){ W.items=window.__WALLS; render(); return; }
 fetch('wall/items.json').then(function(r){return r.json()}).then(function(d){ W.items=d||[]; render(); })
 .catch(function(){ var g=$('wallGrid'); if(g)g.innerHTML='<p class="src-note">مش قادر يحمّل الخلفيات دلوقتي. اتأكد من النت وجرّب تاني.</p>'; });
 }
 function openWall(){
 var vs=document.querySelectorAll('.view'); for(var i=0;i<vs.length;i++)vs[i].classList.remove('active');
 var t=$('view-wall'); if(t)t.classList.add('active');
 var tabs=document.querySelectorAll('.tab');
 for(var j=0;j<tabs.length;j++)tabs[j].classList.toggle('active',tabs[j].getAttribute('data-v')==='wall');
 window.scrollTo(0,0); load();
 }
 window.__openWall=openWall;
 document.addEventListener('click',function(e){
 var el2=e.target;
 if(el2.closest&&el2.closest('.tab[data-v="wall"]')){ setTimeout(load,0); return }
 if(el2.closest&&el2.closest('[data-gowall]')){ e.preventDefault(); openWall(); return }
 var sh=el2.closest&&el2.closest('[data-wshare]');
 if(sh){
 var u=sh.getAttribute('data-wshare');
 if(navigator.share){ navigator.share({title:'خلفية من زاد الذاكرين',url:u}).catch(function(){}); }
 else if(navigator.clipboard){ navigator.clipboard.writeText(u).then(function(){ sh.textContent=' اتنسخ'; setTimeout(function(){sh.textContent='↗ مشاركة'},1500); }); }
 }
 },true);
 var p=$('wPrev'), n=$('wNext');
 if(p)p.onclick=function(){ if(W.page>0){W.page--;render();window.scrollTo({top:0,behavior:'smooth'});} };
 if(n)n.onclick=function(){ if(W.items && (W.page+1)*W.PAGE<W.items.length){W.page++;render();window.scrollTo({top:0,behavior:'smooth'});} };
 var q=(location.search||'')+(location.hash||'');
 if(/wall/.test(q)){ setTimeout(openWall,0); }
})();

/* ---------- أدعية الشيوخ (تشغيل من أرشيف الإنترنت) ---------- */
function makeSoundSection(cfg){
 var box=document.getElementById(cfg.body);
 if(!box) return null;
 function S(){ return window[cfg.list]||[]; }
 var audio=null, cur=-1, objurl=null;
 function fmt(n){ if(!n) return ''; return n>=1048576 ? (n/1048576).toFixed(1)+' م.ب' : Math.round(n/1024)+' ك.ب'; }
 var wd=null;
 function clearLoad(){
 if(wd){ clearTimeout(wd); wd=null; }
 var cs=box.querySelectorAll('.scard.loading');
 for(var i=0;i<cs.length;i++) cs[i].classList.remove('loading');
 }
 function ensurePlayer(){
  var pl=document.getElementById('sPlayer');
  if(pl) return pl;
  pl=document.createElement('div'); pl.id='sPlayer'; pl.className='splayer';
  pl.innerHTML='<button class="spv" aria-label="السابق">‹</button><div class="spmeta"><b id="spName">—</b><span id="spTitle">—</span></div><button class="spn" aria-label="التالي">›</button><button class="spx" aria-label="إغلاق">✕</button>';
  document.body.appendChild(pl);
  pl.querySelector('.spv').onclick=function(){ if(cur>0) play(cur-1, box.querySelector('[data-play="'+(cur-1)+'"]')); };
  pl.querySelector('.spn').onclick=function(){ if(cur>=0 && cur+1<S().length) play(cur+1, box.querySelector('[data-play="'+(cur+1)+'"]')); };
  pl.querySelector('.spx').onclick=function(){ stop(); };
  return pl;
 }
 function paintPlayer(){
  var pl=ensurePlayer(), s=S()[cur]||{};
  var n=pl.querySelector('#spName'), t=pl.querySelector('#spTitle');
  if(n) n.textContent=s.name||''; if(t) t.textContent=s.title||'';
  pl.classList.add('on');
 }
 function onPlaying(){
 var c=box.querySelector('.scard.playing .splay');
 if(c) c.textContent=' إيقاف';
 clearLoad(); paintPlayer();
 }
 function onErr(){
 var c=box.querySelector('.scard.playing .splay');
 if(c){ c.textContent=' مش قادر يشغّل'; c.classList.remove('on'); }
 clearLoad();
 }
 function stop(){
 clearLoad();
 var _pl=document.getElementById('sPlayer'); if(_pl) _pl.classList.remove('on');
 if(audio){ try{audio.pause()}catch(e){} }
 cur=-1;
 var bs=document.querySelectorAll('.splay');
 for(var i=0;i<bs.length;i++){ bs[i].textContent='▶ تشغيل'; bs[i].classList.remove('on'); }
 var cs=box.querySelectorAll('.scard.playing');
 for(var j=0;j<cs.length;j++){ cs[j].classList.remove('playing'); }
 }
 function render(){
 var list=S(), h='';
 h+='<p class="sline">'+(cfg.countPrefix?('<b>'+list.length+' '+cfg.countPrefix+'</b> · '):'')+cfg.note+'</p>';
 h+='<div class="dlbar"><button class="dlall" id="dlAll"> تحميل القسم كله</button><span class="dlused" id="dlUsed"></span><button class="dlclr" id="dlClear">مسح التحميلات</button></div>';
 h+='<div class="sch">';
 for(var i=0;i<list.length;i++){
 var s=list[i];
 var rem=!!s.remote;
 h+='<div class="scard'+(rem?' remote':'')+'" data-i="'+i+'" data-card="'+i+'"><div class="sname">'+(s.name||'')+(rem?' <span class="rbadge">من الأرشيف</span>':'')+'</div><div class="stitle">'+(s.title||'')+'</div>'+
 '<div class="srow"><button class="splay" data-play="'+i+'">▶ تشغيل</button>'+
 (rem?'':'<button class="sdl" data-dl="'+i+'"> تحميل</button>')+
 '<span class="ssize" data-size="'+i+'">'+(s.dur?' '+s.dur:'')+'</span>'+
 '<a class="slink" href="'+(s.page||'#')+'" target="_blank" rel="noopener">المصدر</a></div></div>';
 }
 if(cfg.links){
 var L=window[cfg.links]||[];
 if(L.length){
 h+='<div class="extwrap"><div class="exth">مصادر خارجية — تسجيلات من غير ترخيص واضح، بنحط اللينك الرسمي بس ومش بنستضيف الملف</div>';
 for(var k=0;k<L.length;k++){ h+='<a class="extrow" href="'+(L[k].page||'#')+'" target="_blank" rel="noopener"><span class="extn">'+(L[k].name||'')+'</span><span class="extt">'+(L[k].title||'')+'</span><span class="extg">↗</span></a>'; }
 h+='</div>';
 }
 }
 box.innerHTML=h+'</div>';
 refresh();
 }
 function refresh(){
 var list=S();
 list.forEach(function(s,i){
 if(s.remote) return;
 var btn=box.querySelector('[data-dl="'+i+'"]'), sz=box.querySelector('[data-size="'+i+'"]');
 if(!btn) return;
 DL.saved(s.file).then(function(n){
 if(n){ btn.textContent=' محفوظ'; btn.classList.add('saved'); if(sz) sz.textContent=fmt(n); }
 else {
 btn.textContent=' تحميل'; btn.classList.remove('saved');
 DL.headSize(s.file).then(function(k){ if(sz && !sz.textContent) sz.textContent=fmt(k); });
 }
 });
 });
 DL.usedSpace().then(function(t){
 var u=box.querySelector('#dlUsed');
 if(u) u.textContent = t? ('المحمّل: '+fmt(t)) : '';
 });
 }
 function play(i,b){
 var s=S()[i]; if(!s) return;
 if(cur===i && audio && !audio.paused){ stop(); return; }
 stop();
 if(!audio){ audio=new Audio(); audio.preload='metadata'; audio.addEventListener('ended',function(){ if(cur>=0 && cur+1<S().length){ var nb=box.querySelector('[data-play="'+(cur+1)+'"]'); if(nb){ play(cur+1,nb); return; } } stop(); }); audio.addEventListener('playing',onPlaying); }
 cur=i;
 b.textContent=' بيحمّل…'; b.classList.add('on');
 var _c=b.closest?b.closest('.scard'):null; if(_c) _c.classList.add('loading');
 if(wd) clearTimeout(wd);
 wd=setTimeout(function(){
 if(audio && audio.currentTime<0.05){ onErr(); var cc=box.querySelector('.scard.playing .splay'); if(cc) cc.textContent=' الشبكة بطيئة، جرّب تاني'; }
 },15000);
 var cards=box.querySelectorAll('.scard');
 for(var z=0;z<cards.length;z++){ cards[z].classList.toggle('playing', +cards[z].getAttribute('data-card')===i); }
 DL.objectUrl(s.file).then(function(u){
 var web='https://athkar.itqan-ifrs.com/'+s.file;
 var srcs = u ? [u] : [s.file,web,s.url].filter(Boolean), si=0;
 function attempt(){
 if(si>=srcs.length){ onErr(); b.textContent=' مش قادر يشغّل'; return; }
 audio.src=srcs[si++];
 var pr=audio.play(); if(pr&&pr.catch) pr.catch(attempt);
 }
 audio.onerror=attempt; attempt();
 });
 }
 document.addEventListener('click',function(e){
 /* كل قسم يرد على الكروت بتاعته بس، مش على كروت القسم التاني */
 if(!box.contains(e.target)) return;
 var p=e.target.closest&&e.target.closest('[data-play]');
 if(p){ play(+p.getAttribute('data-play'),p); return; }
 /* الضغط على أي حتة في الكارت يشغّل (ماعدا أزرار التحميل ولينك المصدر) */
 var card=e.target.closest&&e.target.closest('.scard');
 if(card && !e.target.closest('button') && !e.target.closest('a')){
 var ci=+card.getAttribute('data-card');
 var cb=card.querySelector('.splay');
 if(cb){ play(ci,cb); }
 return;
 }
 var d=e.target.closest&&e.target.closest('[data-dl]');
 if(d){
 var i=+d.getAttribute('data-dl'), s=S()[i]; if(!s) return;
 if(d.classList.contains('saved')) return;
 d.disabled=true;
 DL.download(s.file,s.file,function(g,t){
 d.textContent = t? (' '+Math.round(g*100/t)+'%') : (' '+fmt(g));
 }).then(function(){ d.disabled=false; refresh(); }).catch(function(){ d.disabled=false; d.textContent=' فشل، جرّب تاني'; });
 return;
 }
 var all=e.target.closest&&e.target.closest('#dlAll');
 if(all){
 var list=S(), done=0, fail=0;
 all.disabled=true;
 function next(k){
 if(k>=list.length){
 all.textContent=' القسم محفوظ'; all.disabled=false; refresh(); return;
 }
 var s=list[k];
 DL.saved(s.file).then(function(n){
 if(n){ done++; all.textContent=' '+done+'/'+list.length; return next(k+1); }
 DL.download(s.file,s.file,function(g,t){
 all.textContent=' '+done+'/'+list.length+(t?(' · '+Math.round(g*100/t)+'%'):'');
 }).then(function(){ done++; all.textContent=' '+done+'/'+list.length; next(k+1); })
 .catch(function(){ fail++; next(k+1); });
 });
 }
 next(0);
 return;
 }
 var clr=e.target.closest&&e.target.closest('#dlClear');
 if(clr){
 if(!confirm('مسح كل الملفات المحمّلة؟')) return;
 DL.clearAll().then(function(){ render(); });
 }
 });
 var tabs=document.querySelectorAll('.tab');
 for(var t=0;t<tabs.length;t++){
 (function(tab){
 if(tab.getAttribute('data-v')!==cfg.tab) return;
 var old=tab.onclick;
 tab.onclick=function(ev){ if(old) old.call(tab,ev); stop(); render(); };
 })(tabs[t]);
 }
 (window.__soundStops=window.__soundStops||[]).push(stop);
 return {render:render,stop:stop};
}
var secSch=makeSoundSection({body:'scholarBody',list:'SCHOLARS',tab:'scholars',note:'تسجيلات أدعية لشيوخ معروفين. كل تسجيل مكتوب معاه مصدره وترخيصه. اللي عليه شارة «من الأرشيف» بيتشغّل مباشرة من أرشيف الإنترنت، والباقي تقدر تحمّله وتشغّله بعد كده من غير نت.'});
var secAbt=makeSoundSection({body:'abtahelBody',list:'ABTAHEL',tab:'abtahel',links:'ABTAHEL_LINKS',countPrefix:'ابتهال',note:'ابتهالات للمبتهلين الكبار. اضغط على الكارت نفسه يشتغل. كل ابتهال مكتوب معاه مصدره وترخيصه من أرشيف الإنترنت، وتقدر تحمّله وتشغّله بعد كده من غير نت.'});
var secTobar=makeSoundSection({body:'tobarBody',list:'ABTAHEL_TOBAR',tab:'abtahel-tobar',countPrefix:'ابتهال',note:'ابتهالات الشيخ نصر الدين طوبار. اللي عليه شارة «من الأرشيف» بيتشغّل من أرشيف الإنترنت مع لينك المصدر، والباقي محمّل جوه التطبيق وتقدر تحمّله وتشغّله من غير نت.'});
var secNaq=makeSoundSection({body:'naqshBody',list:'ABTAHEL_NAQSH',tab:'abtahel-naqsh',countPrefix:'ابتهال',note:'ابتهالات الشيخ سيد النقشبندي. اللي عليه شارة «من الأرشيف» بيتشغّل من أرشيف الإنترنت مع لينك المصدر، والمحمّل جوه التطبيق تقدر تحمّله وتشغّله من غير نت.'});
var secMore=makeSoundSection({body:'moreBody',list:'ABTAHEL',tab:'abtahel-more',countPrefix:'ابتهال',note:'ابتهالات لمبتهلين كبار. اللي عليه شارة «من الأرشيف» بيتشغّل من أرشيف الإنترنت مع لينك المصدر، والمحمّل جوه التطبيق تقدر تحمّله وتشغّله من غير نت.'});
(function(){var rb=document.querySelectorAll('.rbtn');for(var gi=0;gi<rb.length;gi++){(function(b){b.onclick=function(){var v=b.getAttribute('data-go');var map={'abtahel-tobar':secTobar,'abtahel-naqsh':secNaq,'abtahel-more':secMore};var s=map[v];if(s)s.render();show(v);};})(rb[gi]);}if(el('cntTobar'))el('cntTobar').textContent='('+((window.ABTAHEL_TOBAR||[]).length)+')';
 if(el('cntMore'))el('cntMore').textContent='('+((window.ABTAHEL||[]).length)+')';
if(el('cntNaqsh'))el('cntNaqsh').textContent='('+((window.ABTAHEL_NAQSH||[]).length)+')';
if(el('backFromTobar'))el('backFromTobar').onclick=function(){if(secTobar)secTobar.stop();if(secAbt)secAbt.render();show('abtahel');};
if(el('backFromNaqsh'))el('backFromNaqsh').onclick=function(){if(secNaq)secNaq.stop();if(secAbt)secAbt.render();show('abtahel');};
 if(el('backFromMore'))el('backFromMore').onclick=function(){if(secMore)secMore.stop();show('abtahel');};})();
window.__renderScholars=secSch?secSch.render:null;
if(el('backFromSch'))el('backFromSch').onclick=function(){ if(secSch)secSch.stop(); renderHome(); show('home'); };
if(el('backFromAbt'))el('backFromAbt').onclick=function(){ if(secAbt)secAbt.stop(); renderHome(); show('home'); };

/* ---------- الشاشة الرئيسية الجديدة (تصميم المستخدم) ---------- */
(function(){
 if(location.hash===''||location.hash==='#home'){document.body.classList.add('on-home')}else{var hv=location.hash.slice(1);if(document.getElementById('view-'+hv)){setTimeout(function(){try{show(hv)}catch(e){}},0)}}
 var q=function(id){return document.getElementById(id)};
 var zv=document.querySelectorAll('[data-zv]');
 for(var i=0;i<zv.length;i++){(function(b){b.onclick=function(ev){ev.preventDefault();var v=b.getAttribute('data-zv');show(v);if(v==='zad-stats'&&window.__renderZadStats){try{window.__renderZadStats()}catch(e){}}if(v==='zad-wird'&&window.__renderZadWird){try{window.__renderZadWird()}catch(e){}}if(v==='zad-counter'&&window.__renderZadCounter){try{window.__renderZadCounter()}catch(e){}};if(v==='scholars'&&window.__renderScholars){try{window.__renderScholars()}catch(e){}};if(v==='abtahel'&&secAbt){try{secAbt.render()}catch(e){}}};})(zv[i]);}
 var _qr=document.getElementById('qReadOnly');
 if(_qr) _qr.onclick=function(){ try{ if(window.__setMushaf) window.__setMushaf(); if(window.__openSurah) window.__openSurah(1); }catch(e){} };
 function goSettings(){show('settings')}
 if(q('zadGear'))q('zadGear').onclick=goSettings;
 if(q('zadBell'))q('zadBell').onclick=goSettings;
 function setNight(on){document.documentElement.classList.toggle('dark',on);try{localStorage.setItem('zad-dark',on?'1':'0')}catch(e){}}
 if(q('zadNight'))q('zadNight').onclick=function(){setNight(!document.documentElement.classList.contains('dark'))};
 if(q('setNight'))q('setNight').onclick=function(){setNight(!document.documentElement.classList.contains('dark'))};
 try{if(localStorage.getItem('zad-dark')==='1')setNight(true)}catch(e){}
 if(q('backTimes'))q('backTimes').onclick=function(){show('home')};
 if(q('timesNotif'))q('timesNotif').onclick=function(){var b=q('notifBtn');if(b)b.click();var st=q('timesState');if(st)st.textContent='اتظبط من الإعدادات'};
 if(q('zadShare'))q('zadShare').onclick=function(){
   var u='https://athkar.itqan-ifrs.com/';
   if(navigator.share){navigator.share({title:'زاد الذاكرين',text:'ذكر.. طمأنينة.. قرب من الله',url:u}).catch(function(){})}
   else if(navigator.clipboard){navigator.clipboard.writeText(u);alert('تم نسخ لينك التطبيق')}
   else location.href=u;
 };
 if(q('fontUp'))q('fontUp').onclick=function(){var n=parseFloat(localStorage.getItem('zad-fs')||'100');n=Math.min(130,n+8);localStorage.setItem('zad-fs',n);document.documentElement.style.fontSize=n+'%'};
 if(q('fontDown'))q('fontDown').onclick=function(){var n=parseFloat(localStorage.getItem('zad-fs')||'100');n=Math.max(85,n-8);localStorage.setItem('zad-fs',n);document.documentElement.style.fontSize=n+'%'};
 try{var fs=localStorage.getItem('zad-fs');if(fs)document.documentElement.style.fontSize=fs+'%'}catch(e){}
 /* مشغّل أذكار اليوم */
 var LIST=['audio/ad3iya-0.mp3','audio/ad3iya-1.mp3','audio/ad3iya-2.mp3','audio/ad3iya-3.mp3'];
 var idx=0, au=null, vol=1;
 function fmt(t){if(!isFinite(t))t=0;var m=Math.floor(t/60),x=Math.floor(t%60);return (m<10?'0':'')+m+':'+(x<10?'0':'')+x}
 function ensure(){if(!au){au=new Audio(LIST[idx]);au.preload='metadata';
   au.addEventListener('timeupdate',function(){var s=q('zadSeek'),c=q('zadCur'),d=q('zadDur');
     if(s&&au.duration)s.value=Math.round(au.currentTime/au.duration*1000);
     if(c)c.textContent=fmt(au.currentTime); if(d&&isFinite(au.duration))d.textContent=fmt(au.duration);});
   au.addEventListener('ended',function(){nextTrack()});
   au.addEventListener('loadedmetadata',function(){var d=q('zadDur');if(d&&isFinite(au.duration))d.textContent=fmt(au.duration)});
 } return au}
 function setIcon(playing){var b=q('zadPlay');if(!b)return;b.innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>'}
 function playPause(){var a=ensure();if(a.paused){a.play().then(function(){setIcon(true)}).catch(function(){alert('مش قادر يشغّل الصوت — جرّب تاني')})}else{a.pause();setIcon(false)}}
 function nextTrack(){idx=(idx+1)%LIST.length;var wasPlaying=au&&!au.paused;au=null;var a=ensure();if(wasPlaying)a.play().then(function(){setIcon(true)}).catch(function(){});}
 function prevTrack(){idx=(idx-1+LIST.length)%LIST.length;var wasPlaying=au&&!au.paused;au=null;var a=ensure();if(wasPlaying)a.play().then(function(){setIcon(true)}).catch(function(){});}
 if(q('zadPlay'))q('zadPlay').onclick=playPause;
 if(q('zadNext'))q('zadNext').onclick=nextTrack;
 if(q('zadPrev'))q('zadPrev').onclick=prevTrack;
 if(q('zadSeek'))q('zadSeek').oninput=function(){var a=ensure();if(a.duration)a.currentTime=this.value/1000*a.duration};
 if(q('zadVol'))q('zadVol').onclick=function(){var a=ensure();vol=vol?0:1;a.volume=vol;this.style.opacity=vol?'1':'.45'};
})();
})();
