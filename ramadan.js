/* إمساكية رمضان + العداد + التحضير — مصدر المواقيت: Aladhan (طريقة أم القرى) */
(function(){
"use strict";
var CFG = window.RAMADAN_CFG || {};
var THEME = CFG.theme || 'nour';
var CITIES = [
 {n:'حائل',lat:27.5219,lon:41.6907},
 {n:'بريدة',lat:26.326,lon:43.975},
 {n:'الرياض',lat:24.7136,lon:46.6753},
 {n:'جدة',lat:21.4858,lon:39.1925},
 {n:'مكة المكرمة',lat:21.3891,lon:39.8579},
 {n:'المدينة المنورة',lat:24.5247,lon:39.5692},
 {n:'الدمام',lat:26.4207,lon:50.0888},
 {n:'أبها',lat:18.2164,lon:42.5053},
 {n:'الطائف',lat:21.2703,lon:40.4158},
 {n:'القاهرة',lat:30.0444,lon:31.2357},
 {n:'الإسكندرية',lat:31.2001,lon:29.9187},
 {n:'المنصورة',lat:31.0409,lon:31.3785}
];
var RAMADAN_START = new Date(2027,1,8,0,0,0); /* ١ رمضان ١٤٤٨ = ٨ فبراير ٢٠٢٧ (أم القرى عبر Aladhan) */
var FALLBACK = CFG.fallback || null;
var store = {
  get:function(k,d){ try{ var v=localStorage.getItem('rmd_'+k); return v?JSON.parse(v):d; }catch(e){ return d; } },
  set:function(k,v){ try{ localStorage.setItem('rmd_'+k,JSON.stringify(v)); }catch(e){} }
};
var city = store.get('city', null) || CITIES[0];
var days = null, tab = (typeof window!=='undefined' && window.innerWidth<620) ? 'day' : 'month';

function el(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function pad(n){ return n<10?'0'+n:''+n; }

/* ---------- العداد ---------- */
function countdownHTML(){
  var now=new Date(), diff=RAMADAN_START-now;
  if(diff<=0){
    return '<div class="rmd-cd"><div class="rmd-cd-t">رمضان ١٤٤٨ بدأ — تقبّل الله منا ومنك</div></div>';
  }
  var d=Math.floor(diff/86400000), h=Math.floor(diff%86400000/3600000), m=Math.floor(diff%3600000/60000), s=Math.floor(diff%60000/1000);
  return '<div class="rmd-cd">'+
    '<div class="rmd-cd-t">باقي على رمضان ١٤٤٨</div>'+
    '<div class="rmd-cd-n"><b>'+d+'</b><span>يوم</span><b>'+pad(h)+'</b><span>ساعة</span><b>'+pad(m)+'</b><span>دقيقة</span><b id="rmdSec">'+pad(s)+'</b><span>ثانية</span></div>'+
    '<div class="rmd-cd-s">١ رمضان ١٤٤٨ = الاثنين ٨ فبراير ٢٠٢٧ — تاريخ تقديري حسب تقويم أم القرى، وبيتأكد برؤية الهلال.</div>'+
  '</div>';
}
function tick(){
  var s=el('rmdSec'); if(!s) return;
  var now=new Date(), diff=RAMADAN_START-now;
  if(diff<=0){ render(); return; }
  s.textContent=pad(Math.floor(diff%60000/1000));
  if(Math.floor(diff%60000/1000)===0) render();
}

/* ---------- جلب المواقيت ---------- */
function cacheGet(key){
  var v=store.get('cal_'+key,null);
  if(v && v.t && (Date.now()-v.t) < 30*24*3600e3) return v.d;
  return null;
}
function cacheSet(key,d){ store.set('cal_'+key,{t:Date.now(),d:d}); }
function clean(x){ return String(x||'').split(' ')[0]; }

function fetchMonth(c){
  var key=c.n, hit=cacheGet(key);
  if(hit) return Promise.resolve(hit);
  var u='https://api.aladhan.com/v1/hijriCalendar/1448/9?latitude='+c.lat+'&longitude='+c.lon+'&method=4';
  return fetch(u).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }).then(function(j){
    var arr=(j.data||[]).map(function(x){
      var t=x.timings, g=x.date.gregorian;
      return {h:parseInt(x.date.hijri.day,10), g:pad(parseInt(g.day,10))+'/'+pad(parseInt(g.month.number,10)),
        wd:(g.weekday&&g.weekday.ar)||'', imsak:clean(t.Imsak), fajr:clean(t.Fajr), sunrise:clean(t.Sunrise),
        dhuhr:clean(t.Dhuhr), asr:clean(t.Asr), maghrib:clean(t.Maghrib), isha:clean(t.Isha)};
    });
    if(!arr.length) throw new Error('empty');
    cacheSet(key,arr); return arr;
  });
}

/* ---------- واجهة ---------- */
function tabsHTML(){
  var t=[['day','اليوم'],['month','الجدول'],['track','الصيام'],['khatma','الختم'],['dua','أدعية'],['image','صورة'],['prep','التحضير']];
  return '<div class="rmd-tabs">'+t.map(function(x){
    return '<button class="rmd-tab'+(tab===x[0]?' on':'')+'" data-tab="'+x[0]+'">'+x[1]+'</button>';
  }).join('')+'</div>';
}
function cityHTML(){
  if(window.innerWidth<620){
    return '<div class="rmd-citysel"><select id="rmdCitySel" aria-label="اختر المدينة">'+CITIES.map(function(c){
      return '<option value="'+esc(c.n)+'"'+(c.n===city.n?' selected':'')+'>'+esc(c.n)+'</option>';
    }).join('')+'</select></div>';
  }
  return '<div class="rmd-cities">'+CITIES.map(function(c){
    return '<button class="rmd-chip'+(c.n===city.n?' on':'')+'" data-city="'+esc(c.n)+'">'+esc(c.n)+'</button>';
  }).join('')+'</div>';
}
function monthHTML(){
  if(!days) return '<div class="rmd-msg">بنجهز الإمساكية…</div>';
  var head=['رمضان','اليوم','ميلادي','الإمساك','الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];
  var rows=days.map(function(d){
    return '<tr><td class="h">'+d.h+'</td><td class="wd">'+esc(d.wd)+'</td><td class="g">'+esc(d.g)+'</td>'+
      [d.imsak,d.fajr,d.sunrise,d.dhuhr,d.asr,d.maghrib,d.isha].map(function(v){return '<td>'+esc(v)+'</td>';}).join('')+'</tr>';
  }).join('');
  return '<div class="rmd-hint">اسحب الجدول أفقيًا لعرض كل الأعمدة ←</div><div class="rmd-scroll-wrap"><div class="rmd-scroll"><table class="rmd-table"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div></div>'+
    '<div class="rmd-note">'+esc(city.n)+' — '+days.length+' يوم · المواقيت من Aladhan بطريقة أم القرى. تأكد من تقويم بلدك قبل الصيام.</div>';
}
function dayIdx(){
  var now=new Date();
  if(days){
    for(var i=0;i<days.length;i++){
      var p=days[i].g.split('/');
      if(parseInt(p[0],10)===now.getDate() && parseInt(p[1],10)===(now.getMonth()+1) && now.getFullYear()===2027) return i;
    }
  }
  return 0;
}
function dayHTML(){
  if(!days) return '<div class="rmd-msg">بنجهز الإمساكية…</div>';
  var i=dayIdx(), d=days[i];
  var rows=[['الإمساك',d.imsak],['الفجر',d.fajr],['الشروق',d.sunrise],['الظهر',d.dhuhr],['العصر',d.asr],['المغرب',d.maghrib],['العشاء',d.isha]];
  return '<div class="rmd-day">'+
    '<div class="rmd-day-h"><div class="rmd-day-n">'+d.h+' رمضان</div><div class="rmd-day-d">'+esc(d.wd)+' · '+esc(d.g)+'</div><div class="rmd-day-c">'+esc(city.n)+'</div></div>'+
    '<div class="rmd-day-grid">'+rows.map(function(r){return '<div class="rmd-cell"><span>'+r[0]+'</span><b>'+esc(r[1])+'</b></div>';}).join('')+'</div>'+
    '<div class="rmd-day-f">من Aladhan — طريقة أم القرى</div>'+notifHTML()+
    '<div class="rmd-day-nav"><button class="rmd-btn" id="rmdPrev">‹ اليوم السابق</button><button class="rmd-btn" id="rmdNext">اليوم التالي ›</button></div>'+
  '</div>';
}
function imageHTML(){
  if(!days) return '<div class="rmd-msg">بنجهز الإمساكية…</div>';
  var d=days[dayIdx()];
  return '<div class="rmd-img-wrap"><canvas id="rmdCanvas" width="1080" height="1350"></canvas></div>'+
    '<button class="rmd-btn gold" id="rmdDownload">تحميل الصورة</button>'+
    '<div class="rmd-note">الصورة جاهزة للمشاركة على واتساب أو أي تطبيق.</div>';
}

/* ---------- التحضير ---------- */
var PLAN=[
 {t:'صيام التطوع قبل رمضان',items:[
   'صيام الاثنين والخميس من رجب وشعبان — كان النبي ﷺ يكثر الصيام في شعبان (رواه البخاري ومسلم).',
   'صيام الأيام البيض (١٣ و١٤ و١٥) من الشهر.',
   'قضاء ما فاتك من رمضان الماضي قبل دخول رمضان.'
 ]},
 {t:'خطة ختم القرآن',items:[
   'الورد اليومي: ٢٠ صفحة في اليوم = ختمة كاملة في ٣٠ يومًا (المصحف ٦٠٤ صفحات).',
   'لو هدفك ختمتين: ٤٠ صفحة يوميًا، أو ٤ صفحات بعد كل صلاة.',
   'قسّم الورد على الصلوات الخمس — أسهل في الاستمرار.'
 ]},
 {t:'أذكار وأدعية الاستعداد',items:[
   'دعاء رؤية الهلال: «اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِاليُمْنِ وَالإِيمَانِ، وَالسَّلَامَةِ وَالإِسْلَامِ» (رواه الترمذي).',
   'أكثر من الاستغفار والتوبة قبل الشهر — «وَتُوبُوا إِلَى اللَّهِ جَمِيعًا أَيُّهَ الْمُؤْمِنُونَ لَعَلَّكُمْ تُفْلِحُونَ» (النور: ٣١).',
   'تعلّم أحكام الصيام قبل ما يدخل الشهر عشان تصوم على علم.'
 ]},
 {t:'فقه الصيام — أساسيات',items:[
   'الإمساك من طلوع الفجر إلى غروب الشمس: «وَكُلُوا وَاشْرَبُوا حَتَّى يَتَبَيَّنَ لَكُمُ الْخَيْطُ الْأَبْيَضُ مِنَ الْخَيْطِ الْأَسْوَدِ مِنَ الْفَجْرِ» (البقرة: ١٨٧).',
   'السحور سنة: «تَسَحَّرُوا فَإِنَّ فِي السَّحُورِ بَرَكَةً» (رواه البخاري ومسلم).',
   'من أكل أو شرب ناسيًا وهو صائم فليتم صومه: «إِنَّمَا أَطْعَمَهُ اللَّهُ وَسَقَاهُ» (رواه البخاري).',
   'تعجيل الفطر سنة: «لَا يَزَالُ النَّاسُ بِخَيْرٍ مَا عَجَّلُوا الْفِطْرَ» (رواه البخاري ومسلم).'
 ]}
];
var TASKS=['صلاة الفجر في وقتها','ورد القرآن اليومي','أذكار الصباح','أذكار المساء','صلاة التراويح','صدقة أو إحسان','الاستغفار ١٠٠ مرة','قيام الليل'];
function prepHTML(){
  var done=store.get('plan_'+new Date().toDateString(),{});
  return PLAN.map(function(p,i){
    return '<div class="rmd-card"><div class="rmd-card-t">'+esc(p.t)+'</div><ul class="rmd-list">'+
      p.items.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>';
  }).join('')+
  '<div class="rmd-card"><div class="rmd-card-t">مهامك اليومية</div><div class="rmd-tasks">'+
    TASKS.map(function(t,i){
      return '<label class="rmd-task'+(done[i]?' done':'')+'"><input type="checkbox" data-task="'+i+'"'+(done[i]?' checked':'')+'><span>'+esc(t)+'</span></label>';
    }).join('')+'</div><div class="rmd-note">المهام بتتحفظ لليوم الحالي وتتصفّر كل يوم.</div></div>';
}


/* ---------- مشاركة التطبيق ---------- */
var SITE = CFG.site || 'https://nour.itqan-ifrs.com';
var APPNAME = CFG.appName || 'نور الله';
var SHARE_TEXT = CFG.shareText || ('🌙 رمضان قرّب، وكل عام وأنتم بخير.\nجهّزت لكم في تطبيق '+APPNAME+' إمساكية رمضان بمواقيت مدينتك، وعداد تنازلي، وخطة للتحضير.\nمجاني وبدون تسجيل: '+SITE);
function shareBlockHTML(){
  return '<div class="rmd-share">'+
    '<button class="rmd-btn gold" id="rmdShare">ادعُ أصدقاءك — شارك التطبيق</button>'+
    '<button class="rmd-btn" id="rmdShareImg">حمّل كارت الدعوة (صورة)</button>'+
    '<div class="rmd-note" id="rmdShareNote">المشاركة بتروح واتساب أو فيسبوك أو أي تطبيق على جهازك — بدون تسجيل.</div>'+
    '<canvas id="rmdInvite" width="1080" height="1080" style="display:none"></canvas>'+
  '</div>';
}
function drawInvite(){
  var c=el('rmdInvite'); if(!c) return null;
  var ctx=c.getContext('2d'), W=1080, H=1080;
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#0b0b0b'; ctx.fillRect(0,0,W,H);
  var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,'rgba(212,175,55,.22)'); g.addColorStop(1,'rgba(212,175,55,.04)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#d4af37'; ctx.lineWidth=8; ctx.strokeRect(40,40,W-80,H-80);
  ctx.textAlign='center';
  ctx.fillStyle='#d4af37'; ctx.font='bold 84px Cairo, system-ui, sans-serif';
  ctx.fillText(APPNAME, W/2, 220);
  ctx.fillStyle='#f7efd8'; ctx.font='bold 56px Cairo, system-ui, sans-serif';
  ctx.fillText('رمضان قرّب 🌙', W/2, 360);
  ctx.font='40px Cairo, system-ui, sans-serif'; ctx.fillStyle='#e8dcc0';
  var lines=['إمساكية رمضان بمواقيت مدينتك','عداد تنازلي للشهر الكريم','خطة عملية للتحضير لرمضان'];
  lines.forEach(function(l,i){ ctx.fillText(l, W/2, 470+i*70); });
  ctx.fillStyle='#d4af37'; ctx.font='bold 46px Cairo, system-ui, sans-serif';
  ctx.fillText(SITE.replace('https://',''), W/2, 880);
  ctx.fillStyle='#9fb3a8'; ctx.font='30px Cairo, system-ui, sans-serif';
  ctx.fillText('مجاني · بدون تسجيل', W/2, 950);
  return c;
}
function copyText(txt){
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt); return true; }
  }catch(e){}
  try{
    var ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); document.body.removeChild(ta); return true;
  }catch(e){ return false; }
}
function note(msg){ var n=el('rmdShareNote'); if(n) n.textContent=msg; }
function doShare(withImage){
  var c=drawInvite();
  var finish=function(){};
  if(withImage && c && c.toBlob){
    c.toBlob(function(blob){
      var file=null;
      try{ file=new File([blob],'ramadan-'+APPNAME+'.png',{type:'image/png'}); }catch(e){}
      if(file && navigator.canShare && navigator.canShare({files:[file]}) && navigator.share){
        navigator.share({files:[file], text:SHARE_TEXT, title:APPNAME}).then(function(){ note('اتفتحت نافذة المشاركة — اختار التطبيق.'); }).catch(function(){ note('المشاركة اتلغت.'); });
      } else {
        var a=document.createElement('a'); a.download='ramadan-'+APPNAME+'.png'; a.href=c.toDataURL('image/png'); a.click();
        copyText(SHARE_TEXT);
        note('نزّلنا الكارت ونسخنا النص — ابعته على واتساب أو فيسبوك.');
      }
    },'image/png');
    return;
  }
  if(navigator.share){
    navigator.share({title:APPNAME, text:SHARE_TEXT, url:SITE}).then(function(){ note('اتفتحت نافذة المشاركة — اختار التطبيق.'); }).catch(function(){ note('المشاركة اتلغت.'); });
    return;
  }
  var ok=copyText(SHARE_TEXT);
  note(ok?'اتنسخ النص واللينك — الصقه في واتساب أو أي تطبيق.':'مقدرناش ننسخ تلقائيًا — اختار النص من الرسالة.');
  if(ok) alert(SHARE_TEXT);
}

/* ---------- المرحلة ٢: تتبع الصيام + خطة الختم + أدعية الصائم + التنبيهات ---------- */
var YEAR=1448;
function fastMap(){ return store.get('fast_'+YEAR,{}); }
function fastSave(m){ store.set('fast_'+YEAR,m); }
function trackHTML(){
  var m=fastMap(), n=0;
  for(var k in m){ if(m[k]) n++; }
  var rows=days?days.map(function(d){
    var on=!!m[d.h];
    return '<button class="rmd-daychip'+(on?' on':'')+'" data-fast="'+d.h+'"><b>'+d.h+'</b><span>'+esc(d.g)+'</span></button>';
  }).join(''):'<div class="rmd-msg">بنجهز الأيام…</div>';
  return '<div class="rmd-card"><div class="rmd-card-t">صيام رمضان — صمت '+n+' من '+(days?days.length:29)+' يوم</div>'+
    '<div class="rmd-grid-days">'+rows+'</div>'+
    '<div class="rmd-note">اضغط على اليوم لما تصومه — بيتحفظ على جهازك بس، ومفيش أي حساب أو تسجيل.</div></div>';
}
function khatmaHTML(){
  var per=store.get('khat_per',20), read=store.get('khat_read',0);
  var total=604, pct=Math.min(100,Math.round(read/total*100));
  var daysLeft=Math.max(1,Math.ceil((total-read)/per));
  return '<div class="rmd-card"><div class="rmd-card-t">خطة ختم القرآن</div>'+
    '<div class="rmd-chips2">'+[10,15,20,30,40].map(function(x){return '<button class="rmd-chip'+(per===x?' on':'')+'" data-per="'+x+'">'+x+' صفحة/يوم</button>';}).join('')+'</div>'+
    '<div class="rmd-prog"><span style="width:'+pct+'%"></span></div>'+
    '<div class="rmd-prog-t">'+read+' من '+total+' صفحة — '+pct+'% · باقي '+daysLeft+' يوم بنظام '+per+' صفحة</div>'+
    '<div class="rmd-row"><button class="rmd-btn" data-read="'+per+'">+ سجّل ورد اليوم ('+per+' صفحة)</button><button class="rmd-btn" data-read="-1">تصفير</button></div>'+
    '<div class="rmd-note">المصحف ٦٠٤ صفحات — الورد ٢٠ صفحة يوميًا يخلّص في ٣٠ يوم. التقدم محفوظ على جهازك.</div></div>';
}
var DUAS=[
 {t:'دعاء الإفطار',d:'«ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ»',s:'رواه أبو داود — وقال ﷺ عند الفطر'},
 {t:'دعاء ليلة القدر',d:'«اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي»',s:'رواه الترمذي وقال: حديث حسن صحيح'},
 {t:'دعاء الصائم عند الإفطار',d:'«اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ»',s:'رواه أبو داود'},
 {t:'أذكار الصيام',d:'«إِنِّي صَائِمٌ» — يقولها إذا سابّه أحد',s:'رواه البخاري ومسلم'},
 {t:'دعاء رؤية الهلال',d:'«اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ»',s:'رواه الترمذي'}
];
function duaHTML(){
  return DUAS.map(function(x){
    return '<div class="rmd-card"><div class="rmd-card-t">'+esc(x.t)+'</div><div class="rmd-dua">'+esc(x.d)+'</div><div class="rmd-src">'+esc(x.s)+'</div></div>';
  }).join('');
}
function notifSupported(){ return typeof Notification!=='undefined'; }
function notifState(){ return notifSupported()?Notification.permission:'unsupported'; }
function notifHTML(){
  var st=notifState();
  var label = st==='granted' ? 'التنبيهات مفعّلة' : st==='denied' ? 'التنبيهات مرفوضة من إعدادات المتصفح' : st==='unsupported' ? 'المتصفح لا يدعم التنبيهات' : 'فعّل تنبيه الإمساك والإفطار';
  return '<div class="rmd-card"><div class="rmd-card-t">تنبيهات الإمساك والإفطار</div>'+
    '<div class="rmd-note" style="margin-top:0">تنبيه قبل الفجر بـ١٠ دقايق، وتنبيه عند المغرب — بيشتغل والتطبيق مفتوح في الخلفية.</div>'+
    '<button class="rmd-btn gold" id="rmdNotifBtn">'+esc(label)+'</button>'+
    '<div class="rmd-note" id="rmdNotifNote"></div></div>';
}
function scheduleToday(){
  if(!days||!notifSupported()||Notification.permission!=='granted') return;
  var d=days[dayIdx()]; if(!d) return;
  var now=new Date();
  function at(hhmm,minusMin){
    var p=hhmm.split(':'), t=new Date(now.getFullYear(),now.getMonth(),now.getDate(),parseInt(p[0],10),parseInt(p[1],10),0,0);
    t.setMinutes(t.getMinutes()-(minusMin||0));
    var ms=t-now; return (ms>0&&ms<12*3600e3)?ms:null;
  }
  var mi=at(d.imsak,10), mm=at(d.maghrib,0), fired=[];
  if(mi) setTimeout(function(){ try{ new Notification('الإمساك قرب',{body:'باقي ١٠ دقايق على الإمساك — '+d.imsak+' ('+city.n+')',icon:'icon.png'}); }catch(e){} }, mi);
  if(mm) setTimeout(function(){ try{ new Notification('موعد الإفطار',{body:'المغرب '+d.maghrib+' — تقبّل الله صيامك',icon:'icon.png'}); }catch(e){} }, mm);
  var n=el('rmdNotifNote');
  if(n) n.textContent = (mi||mm) ? 'التنبيهات متظبطة لليوم: الإمساك '+d.imsak+' · المغرب '+d.maghrib : 'مواعيد اليوم عدّت — هتتظبط تاني بكرة.';
}

/* ---------- الرسم ---------- */
function render(){
  var box=el('ramadanBox'); if(!box) return;
  var body='';
  if(tab==='month') body=monthHTML();
  else if(tab==='day') body=dayHTML();
  else if(tab==='track') body=trackHTML();
  else if(tab==='khatma') body=khatmaHTML();
  else if(tab==='dua') body=duaHTML();
  else if(tab==='image') body=imageHTML();
  else body=prepHTML();
  box.innerHTML = countdownHTML()+shareBlockHTML()+tabsHTML()+cityHTML()+body;
  bind();
  if(tab==='image') drawCard();
}
function bind(){
  var box=el('ramadanBox'); if(!box) return;
  box.querySelectorAll('.rmd-tab').forEach(function(b){ b.onclick=function(){ tab=b.dataset.tab; render(); }; });
  var cs=el('rmdCitySel'); if(cs) cs.onchange=function(){ var c=CITIES.filter(function(x){return x.n===cs.value;})[0]; if(!c) return; city=c; store.set('city',c); days=null; render(); load(); };
  box.querySelectorAll('.rmd-chip').forEach(function(b){ b.onclick=function(){
    var c=CITIES.filter(function(x){return x.n===b.dataset.city;})[0];
    if(!c) return; city=c; store.set('city',c); days=null; render(); load();
  };});
  var prev=el('rmdPrev'), next=el('rmdNext');
  if(prev) prev.onclick=function(){ dayShift(-1); };
  if(next) next.onclick=function(){ dayShift(1); };
  var sh=el('rmdShare'); if(sh) sh.onclick=function(){ doShare(false); };
  var shi=el('rmdShareImg'); if(shi) shi.onclick=function(){ doShare(true); };
  box.querySelectorAll('[data-fast]').forEach(function(b){ b.onclick=function(){ var m=fastMap(),k=b.dataset.fast; m[k]=!m[k]; fastSave(m); render(); }; });
  box.querySelectorAll('[data-per]').forEach(function(b){ b.onclick=function(){ store.set('khat_per',parseInt(b.dataset.per,10)); render(); }; });
  box.querySelectorAll('[data-read]').forEach(function(b){ b.onclick=function(){ var v=parseInt(b.dataset.read,10); var cur=store.get('khat_read',0); store.set('khat_read', v===-1?0:Math.min(604,cur+v)); render(); }; });
  var nb=el('rmdNotifBtn'); if(nb) nb.onclick=function(){
    if(!notifSupported()){ var n=el('rmdNotifNote'); if(n) n.textContent='المتصفح لا يدعم التنبيهات.'; return; }
    if(Notification.permission==='granted'){ scheduleToday(); render(); return; }
    Notification.requestPermission().then(function(p){ render(); if(p==='granted') scheduleToday(); });
  };
  var dl=el('rmdDownload'); if(dl) dl.onclick=function(){
    var c=el('rmdCanvas'); if(!c) return;
    var a=document.createElement('a'); a.download='imsakiya-ramadan-1448-'+city.n+'.png'; a.href=c.toDataURL('image/png'); a.click();
  };
  box.querySelectorAll('input[data-task]').forEach(function(inp){
    inp.onchange=function(){
      var key='plan_'+new Date().toDateString();
      var d=store.get(key,{}); d[inp.dataset.task]=inp.checked; store.set(key,d);
      inp.parentNode.classList.toggle('done',inp.checked);
    };
  });
}
var shift=0;
function dayShift(n){ shift+=n; render(); }
function drawCard(){
  var c=el('rmdCanvas'); if(!c||!days) return;
  var d=days[Math.min(Math.max(dayIdx()+shift,0),days.length-1)];
  var ctx=c.getContext('2d'), W=c.width, H=c.height;
  var gold=THEME==='zad'?'#d4af37':'#d4af37', bg=THEME==='zad'?'#0b0b0b':'#0f3d2e';
  ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=gold; ctx.lineWidth=6; ctx.strokeRect(30,30,W-60,H-60);
  ctx.fillStyle=gold; ctx.textAlign='center'; ctx.font='bold 62px Cairo, system-ui, sans-serif';
  ctx.fillText('إمساكية رمضان ١٤٤٨', W/2, 150);
  ctx.font='40px Cairo, system-ui, sans-serif'; ctx.fillStyle='#f7efd8';
  ctx.fillText(city.n+' · '+d.wd+' · '+d.g, W/2, 215);
  ctx.font='bold 130px Cairo, system-ui, sans-serif'; ctx.fillStyle=gold;
  ctx.fillText(d.h+' رمضان', W/2, 380);
  var rows=[['الإمساك',d.imsak],['الفجر',d.fajr],['الشروق',d.sunrise],['الظهر',d.dhuhr],['العصر',d.asr],['المغرب',d.maghrib],['العشاء',d.isha]];
  rows.forEach(function(r,i){
    var y=520+i*105;
    ctx.fillStyle='rgba(255,255,255,.06)'; ctx.fillRect(110,y-58,W-220,86);
    ctx.fillStyle='#f7efd8'; ctx.textAlign='right'; ctx.font='44px Cairo, system-ui, sans-serif';
    ctx.fillText(r[0], W-150, y);
    ctx.fillStyle=gold; ctx.textAlign='left'; ctx.font='bold 52px Cairo, system-ui, sans-serif';
    ctx.fillText(r[1], 150, y);
  });
  ctx.textAlign='center'; ctx.fillStyle='#9fb3a8'; ctx.font='30px Cairo, system-ui, sans-serif';
  ctx.fillText('المواقيت من Aladhan — طريقة أم القرى', W/2, H-80);
}
function load(){
  fetchMonth(city).then(function(arr){ days=arr; render(); }).catch(function(){
    if(city.n===CITIES[0].n && FALLBACK){ days=FALLBACK; render(); return; }
    days=FALLBACK||null; render();
    var m=document.querySelector('#ramadanBox .rmd-msg');
    if(m) m.textContent='تعذر جلب مواقيت '+city.n+' دلوقتي (محتاج نت) — جرّب تاني.';
  });
}

function activate(){
  var vs=document.querySelectorAll('.view');
  for(var i=0;i<vs.length;i++) vs[i].classList.remove('active');
  var t=el('view-ramadan'); if(t) t.classList.add('active');
  document.body.classList.remove('on-home');
  try{ window.scrollTo(0,0); }catch(e){}
  render(); if(!days) load();
}
window.showRamadan = activate;
document.addEventListener('click', function(e){
  var t=e.target;
  while(t && t!==document.body){
    if(t.id==='openRamadan' || (t.dataset && t.dataset.ramadan!==undefined)){ e.preventDefault(); activate(); return; }
    t=t.parentNode;
  }
}, true);

function boot(){
  if(!el('ramadanBox')) return;
  render(); load();
  setInterval(tick,1000);
  var _show=window.show;
  if(typeof _show==='function'){
    window.show=function(v){ _show.apply(this,arguments); if(v==='ramadan'){ render(); if(!days) load(); } };
  }
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
