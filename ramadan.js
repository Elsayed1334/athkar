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
        wd:(function(){var W=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];try{return W[new Date(+g.year,(+g.month.number)-1,+g.day,12,0,0).getDay()];}catch(e){return '';}})(), imsak:clean(t.Imsak), fajr:clean(t.Fajr), sunrise:clean(t.Sunrise),
        dhuhr:clean(t.Dhuhr), asr:clean(t.Asr), maghrib:clean(t.Maghrib), isha:clean(t.Isha)};
    });
    if(!arr.length) throw new Error('empty');
    cacheSet(key,arr); return arr;
  });
}

/* ---------- واجهة ---------- */
function tabsHTML(){
  var t=[['day','اليوم'],['month','الجدول'],['track','الصيام'],['khatma','الختم'],['dua','أدعية'],['report','التقرير'],['greet','تهنئة'],['image','صورة'],['prep','التحضير'],['ahkam','أحكام'],['quiz','مسابقة'],['badges','شارات'],['kids','أطفال'],['goal','هدف'],['search','بحث']];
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
  return '<div class="idl-list">'+days.map(function(d){
    var cells=[['الإمساك',d.imsak],['الفجر',d.fajr],['الشروق',d.sunrise],['الظهر',d.dhuhr],['العصر',d.asr],['المغرب',d.maghrib],['العشاء',d.isha]];
    return '<div class="idl-day"><div class="idl-day-h"><b>'+d.h+' رمضان</b><span>'+esc(d.wd)+' · '+esc(d.g)+'</span></div>'+
      '<div class="idl-ts">'+cells.map(function(c){
        var k=(c[0]==='الإمساك'||c[0]==='المغرب')?' k':'';
        return '<div class="idl-t1'+k+'"><i>'+c[0]+'</i><b>'+esc(c[1])+'</b></div>';
      }).join('')+'</div></div>';
  }).join('')+'</div>'+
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

/* ---------- التحضير ---------- */
var PLAN=[
 {t:'صيام التطوع قبل رمضان',items:[
   'صيام الاثنين والخميس من رجب وشعبان — كان النبي صلى الله عليه وسلم يكثر الصيام في شعبان (رواه البخاري ومسلم).',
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
    '<button class="rmd-btn" id="rmdNight">'+(store.get('night',false)?'الوضع النهاري':'الوضع الليلي المريح')+'</button>'+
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
function fallbackCopy(txt){
  try{
    var ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); document.body.removeChild(ta); return true;
  }catch(e){ return false; }
}
function copyText(txt){
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      var p=navigator.clipboard.writeText(txt);
      if(p && p.catch){ p.catch(function(){ fallbackCopy(txt); }); }
      return true;
    }
  }catch(e){}
  return fallbackCopy(txt);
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
 {t:'دعاء الإفطار',d:'«ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ»',s:'رواه أبو داود — وقال صلى الله عليه وسلم عند الفطر'},
 {t:'دعاء ليلة القدر',d:'«اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي»',s:'رواه الترمذي وقال: حديث حسن صحيح'},
 {t:'دعاء الصائم عند الإفطار',d:'«اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ»',s:'رواه أبو داود'},
 {t:'أذكار الصيام',d:'«إِنِّي صَائِمٌ» — يقولها إذا سابّه أحد',s:'رواه البخاري ومسلم'},
 {t:'دعاء رؤية الهلال',d:'«اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ»',s:'رواه الترمذي'}
];
function duaHTML(){
  return DUAS.map(function(x){
    return '<div class="rmd-card"><div class="rmd-card-t">'+esc(x.t)+'</div><div class="rmd-dua">'+esc(x.d)+'</div><div class="rmd-src">'+esc(x.s)+'</div></div>';
  }).join('')+'<div class="rmd-note">الأدعية والأذكار من مصادرها المذكورة. التطبيق لا يفتي، وللفتوى في حالتك اسأل أهل العلم.</div>';
}
function notifSupported(){ return typeof Notification!=='undefined'; }
function notifState(){ return notifSupported()?Notification.permission:'unsupported'; }
function notifHTML(){
  var st=notifState();
  var label = st==='granted' ? 'التنبيهات مفعّلة' : st==='denied' ? 'التنبيهات مرفوضة من إعدادات المتصفح' : st==='unsupported' ? 'المتصفح لا يدعم التنبيهات' : 'فعّل تنبيه الإمساك والإفطار';
  return '<div class="rmd-card"><div class="rmd-card-t">تنبيهات الإمساك والإفطار</div>'+
    '<div class="rmd-note" style="margin-top:0">تنبيه قبل الفجر بـ١٠ دقايق، وتنبيه عند المغرب، وتذكير بأذكار الصباح بعد الفجر بنص ساعة وبأذكار المساء بعد العصر بنص ساعة — بيشتغل والتطبيق مفتوح في الخلفية.</div>'+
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
  function atPlus(hhmm,plusMin){ var p=hhmm.split(':'), t=new Date(now.getFullYear(),now.getMonth(),now.getDate(),parseInt(p[0],10),parseInt(p[1],10),0,0); t.setMinutes(t.getMinutes()+(plusMin||0)); var ms=t-now; return (ms>0&&ms<12*3600e3)?ms:null; }
  var am=atPlus(d.fajr,30), ae=atPlus(d.asr,30);
  if(am) setTimeout(function(){ try{ new Notification('أذكار الصباح',{body:'وقت أذكار الصباح — افتح زاد الذاكرين',icon:'icon.png'}); }catch(e){} }, am);
  if(ae) setTimeout(function(){ try{ new Notification('أذكار المساء',{body:'وقت أذكار المساء — افتح زاد الذاكرين',icon:'icon.png'}); }catch(e){} }, ae);
  if(mi) setTimeout(function(){ try{ new Notification('الإمساك قرب',{body:'باقي ١٠ دقايق على الإمساك — '+d.imsak+' ('+city.n+')',icon:'icon.png'}); }catch(e){} }, mi);
  if(mm) setTimeout(function(){ try{ new Notification('موعد الإفطار',{body:'المغرب '+d.maghrib+' — تقبّل الله صيامك',icon:'icon.png'}); }catch(e){} }, mm);
  var n=el('rmdNotifNote');
  if(n) n.textContent = (mi||mm) ? 'التنبيهات متظبطة لليوم: الإمساك '+d.imsak+' · المغرب '+d.maghrib : 'مواعيد اليوم عدّت — هتتظبط تاني بكرة.';
}

var DESIGNS=[['classic','كلاسيكي'],['geo','هندسي'],['night','ليلي'],['a4','A4 للطباعة']];
var design=store.get('design','classic');
function imageHTML(){
  if(!days) return '<div class="rmd-msg">بنجهز الإمساكية…</div>';
  return '<div class="rmd-chips2">'+DESIGNS.map(function(x){
      return '<button class="rmd-chip'+(design===x[0]?' on':'')+'" data-design="'+x[0]+'">'+x[1]+'</button>';
    }).join('')+'</div>'+
    '<div class="rmd-img-wrap"><canvas id="rmdCanvas" width="1080" height="1350"></canvas></div>'+
    '<button class="rmd-btn gold" id="rmdDownload">حمّل الإمساكية صورة</button>'+
    '<button class="rmd-btn" id="rmdPrint">اطبع أو احفظ PDF (A4)</button>'+
    '<div class="rmd-note" id="rmdImgNote">على الآيفون: لو مفيش نافذة مشاركة، اضغط مطولًا على الصورة واحفظها في الصور.</div>';
}
function dayRows(d){
  return [['الإمساك',d.imsak],['الفجر',d.fajr],['الشروق',d.sunrise],['الظهر',d.dhuhr],['العصر',d.asr],['المغرب',d.maghrib],['العشاء',d.isha]];
}
function drawDayCard(ctx,W,H,d,style){
  var gold='#d4af37', light='#f7efd8';
  if(style==='classic'){
    ctx.fillStyle='#fbf8f1'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#0f3d2e'; ctx.fillRect(0,0,W,240);
    ctx.strokeStyle=gold; ctx.lineWidth=4; ctx.strokeRect(24,24,W-48,H-48);
    ctx.textAlign='center'; ctx.fillStyle=gold; ctx.font='bold 60px Cairo, system-ui, sans-serif';
    ctx.fillText('إمساكية رمضان ١٤٤٨', W/2, 120);
    ctx.fillStyle='#f7efd8'; ctx.font='38px Cairo, system-ui, sans-serif';
    ctx.fillText(city.n+' · '+d.wd+' · '+d.g, W/2, 190);
    ctx.fillStyle='#0f3d2e'; ctx.font='bold 120px Cairo, system-ui, sans-serif';
    ctx.fillText(d.h+' رمضان', W/2, 390);
    dayRows(d).forEach(function(r,i){
      var y=520+i*105;
      ctx.fillStyle= i%2? 'rgba(15,61,46,.06)':'rgba(15,61,46,.02)'; ctx.fillRect(110,y-58,W-220,86);
      ctx.fillStyle='#3c4a42'; ctx.textAlign='right'; ctx.font='44px Cairo, system-ui, sans-serif';
      ctx.fillText(r[0], W-150, y);
      ctx.fillStyle='#0f3d2e'; ctx.textAlign='left'; ctx.font='bold 52px Cairo, system-ui, sans-serif';
      ctx.fillText(r[1], 150, y);
    });
    ctx.textAlign='center'; ctx.fillStyle='#7d8b83'; ctx.font='28px Cairo, system-ui, sans-serif';
    ctx.fillText('المواقيت من Aladhan — طريقة أم القرى', W/2, H-70);
  } else if(style==='geo'){
    ctx.fillStyle='#0f3d2e'; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(212,175,55,.35)'; ctx.lineWidth=3;
    for(var gx=60; gx<W; gx+=90){ for(var gy=60; gy<H; gy+=90){
      ctx.beginPath(); ctx.moveTo(gx,gy-32); ctx.lineTo(gx+32,gy); ctx.lineTo(gx,gy+32); ctx.lineTo(gx-32,gy); ctx.closePath(); ctx.stroke();
    }}
    ctx.fillStyle='rgba(15,61,46,.92)'; ctx.fillRect(70,70,W-140,H-140);
    ctx.strokeStyle=gold; ctx.lineWidth=6; ctx.strokeRect(70,70,W-140,H-140);
    ctx.textAlign='center'; ctx.fillStyle=gold; ctx.font='bold 58px Cairo, system-ui, sans-serif';
    ctx.fillText('إمساكية رمضان ١٤٤٨', W/2, 175);
    ctx.fillStyle=light; ctx.font='36px Cairo, system-ui, sans-serif';
    ctx.fillText(city.n+' · '+d.wd+' · '+d.g, W/2, 240);
    ctx.fillStyle=gold; ctx.font='bold 110px Cairo, system-ui, sans-serif';
    ctx.fillText(d.h+' رمضان', W/2, 400);
    dayRows(d).forEach(function(r,i){
      var y=500+i*105;
      ctx.fillStyle='rgba(212,175,55,.10)'; ctx.fillRect(120,y-56,W-240,84);
      ctx.fillStyle=light; ctx.textAlign='right'; ctx.font='42px Cairo, system-ui, sans-serif'; ctx.fillText(r[0], W-160, y);
      ctx.fillStyle=gold; ctx.textAlign='left'; ctx.font='bold 50px Cairo, system-ui, sans-serif'; ctx.fillText(r[1], 160, y);
    });
    ctx.textAlign='center'; ctx.fillStyle='rgba(247,239,216,.6)'; ctx.font='28px Cairo, system-ui, sans-serif';
    ctx.fillText('المواقيت من Aladhan — طريقة أم القرى', W/2, H-95);
  } else if(style==='night'){
    var grd=ctx.createLinearGradient(0,0,0,H); grd.addColorStop(0,'#0a1430'); grd.addColorStop(1,'#05070f');
    ctx.fillStyle=grd; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(255,255,255,.75)';
    for(var s=0;s<90;s++){ var sx=(s*137)%W, sy=(s*211)%Math.floor(H*0.55); ctx.beginPath(); ctx.arc(sx,sy,(s%3)+1,0,7); ctx.fill(); }
    ctx.fillStyle='#f7efd8'; ctx.beginPath(); ctx.arc(W-250,220,110,0,7); ctx.fill();
    ctx.fillStyle='#0a1430'; ctx.beginPath(); ctx.arc(W-300,190,100,0,7); ctx.fill();
    ctx.strokeStyle=gold; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(0,H-120); ctx.quadraticCurveTo(W*0.2,H-215,W*0.4,H-120); ctx.quadraticCurveTo(W*0.6,H-215,W*0.8,H-120); ctx.quadraticCurveTo(W*0.9,H-170,W,H-120); ctx.stroke();
    ctx.fillStyle='rgba(212,175,55,.10)'; ctx.fillRect(0,H-120,W,120);
    [180,W-180].forEach(function(lx){
      ctx.strokeStyle=gold; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(lx,120); ctx.lineTo(lx,300); ctx.stroke();
      ctx.fillStyle='rgba(212,175,55,.85)'; ctx.fillRect(lx-40,300,80,120);
      ctx.strokeRect(lx-40,300,80,120);
    });
    ctx.textAlign='center'; ctx.fillStyle=gold; ctx.font='bold 58px Cairo, system-ui, sans-serif';
    ctx.fillText('إمساكية رمضان ١٤٤٨', W/2, 470);
    ctx.fillStyle=light; ctx.font='36px Cairo, system-ui, sans-serif';
    ctx.fillText(city.n+' · '+d.wd+' · '+d.g, W/2, 535);
    ctx.fillStyle=gold; ctx.font='bold 96px Cairo, system-ui, sans-serif';
    ctx.fillText(d.h+' رمضان', W/2, 660);
    dayRows(d).forEach(function(r,i){
      var y=735+i*76;
      ctx.fillStyle='rgba(255,255,255,.06)'; ctx.fillRect(120,y-48,W-240,68);
      ctx.fillStyle=light; ctx.textAlign='right'; ctx.font='36px Cairo, system-ui, sans-serif'; ctx.fillText(r[0], W-160, y);
      ctx.fillStyle=gold; ctx.textAlign='left'; ctx.font='bold 42px Cairo, system-ui, sans-serif'; ctx.fillText(r[1], 160, y);
    });
    ctx.textAlign='center'; ctx.fillStyle='rgba(247,239,216,.55)'; ctx.font='26px Cairo, system-ui, sans-serif';
    ctx.fillText('المواقيت من Aladhan — طريقة أم القرى', W/2, H-40);
  }
}
function drawMonthA4(ctx,W,H){
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);
  ctx.textAlign='center'; ctx.fillStyle='#0f3d2e'; ctx.font='bold 54px Cairo, system-ui, sans-serif';
  ctx.fillText('إمساكية رمضان ١٤٤٨ — '+city.n, W/2, 90);
  ctx.font='30px Cairo, system-ui, sans-serif'; ctx.fillStyle='#555';
  ctx.fillText('المواقيت من Aladhan بطريقة أم القرى', W/2, 140);
  var head=['رمضان','اليوم','ميلادي','الإمساك','الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];
  var cols=head.length, m=40, tw=W-2*m, cw=tw/cols, y0=200, rh=Math.min(46,(H-260)/((days?days.length:29)+1));
  ctx.textAlign='center'; ctx.font='bold 24px Cairo, system-ui, sans-serif';
  head.forEach(function(h,i){
    var x=m+tw-((i+0.5)*cw);
    ctx.fillStyle='#0f3d2e'; ctx.fillRect(x-cw/2,y0,cw,rh);
    ctx.fillStyle='#fff'; ctx.fillText(h, x, y0+rh*0.7);
  });
  ctx.font='24px Cairo, system-ui, sans-serif';
  (days||[]).forEach(function(d,ri){
    var y=y0+rh*(ri+1);
    var vals=[d.h,d.wd,d.g,d.imsak,d.fajr,d.sunrise,d.dhuhr,d.asr,d.maghrib,d.isha];
    vals.forEach(function(v,i){
      var x=m+tw-((i+0.5)*cw);
      ctx.fillStyle= ri%2? '#f4f1e8':'#ffffff'; ctx.fillRect(x-cw/2,y,cw,rh);
      ctx.fillStyle='#111'; ctx.fillText(String(v), x, y+rh*0.7);
    });
  });
  ctx.strokeStyle='#0f3d2e'; ctx.lineWidth=2; ctx.strokeRect(m,y0,tw,rh*((days?days.length:29)+1));
}
function drawCard(){
  var c=el('rmdCanvas'); if(!c||!days) return;
  if(design==='a4'){ c.width=1240; c.height=1754; } else { c.width=1080; c.height=1350; }
  var ctx=c.getContext('2d'), W=c.width, H=c.height;
  var d=days[Math.min(Math.max(dayIdx()+shift,0),days.length-1)];
  if(design==='a4') drawMonthA4(ctx,W,H); else drawDayCard(ctx,W,H,d,design);
}
function saveImage(){
  var c=el('rmdCanvas'); if(!c) return;
  var name='imsakiya-ramadan-1448-'+city.n+'.png';
  function openTab(url){
    var w=null;
    try{ w=window.open('','_blank'); }catch(e){}
    if(w&&w.document){
      w.document.write('<!doctype html><meta name="viewport" content="width=device-width"><title>إمساكية رمضان</title><body style="margin:0;background:#111;text-align:center"><img src="'+url+'" style="max-width:100%;height:auto" alt="إمساكية"><div style="color:#fff;font-family:system-ui;padding:10px">اضغط مطولًا على الصورة واحفظها في الصور</div></body>');
      w.document.close(); return true;
    }
    var a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); return false;
  }
  var note=el('rmdImgNote');
  function fallback(){
    var url=c.toDataURL('image/png');
    var opened=openTab(url);
    if(note) note.textContent = opened ? 'فتحنا الصورة في تاب جديد — اضغط عليها مطولًا واحفظها في الصور.' : 'نزّلنا الصورة — لو مش لاقيها، اضغط على الصورة مطولًا واحفظها.';
  }
  if(c.toBlob){
    c.toBlob(function(blob){
      if(!blob){ fallback(); return; }
      var file=null; try{ file=new File([blob],name,{type:'image/png'}); }catch(e){}
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
        navigator.share({files:[file],title:'إمساكية رمضان ١٤٤٨'}).then(function(){
          if(note) note.textContent='اختار «حفظ الصورة» من نافذة المشاركة.';
        }).catch(function(){ fallback(); });
      } else fallback();
    },'image/png');
  } else fallback();
}
function printA4(){
  var c=el('rmdCanvas'); if(!c||!days) return;
  var prev=design; design='a4'; drawCard();
  var url=c.toDataURL('image/png');
  design=prev; setTimeout(drawCard,50);
  var w=window.open('','_blank');
  if(!w){ if(el('rmdImgNote')) el('rmdImgNote').textContent='المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة.'; return; }
  w.document.write('<!doctype html><title>إمساكية رمضان ١٤٤٨</title><style>@page{size:A4;margin:6mm}body{margin:0}img{width:100%;height:auto}</style><img src="'+url+'" onload="setTimeout(function(){window.print()},300)">');
  w.document.close();
}

/* ---------- المرحلة ٣: تقرير رمضان + بطاقات تهنئة ---------- */
function qiyamNights(){ return store.get('qiyam_'+YEAR,0); }
function reportStats(){
  var m=fastMap(), fasts=0;
  for(var k in m){ if(m[k]) fasts++; }
  var pages=store.get('khat_read',0);
  return {fasts:fasts, pages:pages, juz:Math.floor(pages/20), qiyam:qiyamNights()};
}
function reportHTML(){
  var s=reportStats();
  return '<div class="rmd-card"><div class="rmd-card-t">تقرير رمضان ١٤٤٨</div>'+
    '<div class="rmd-stats">'+
      '<div class="rmd-stat"><b>'+s.fasts+'</b><span>يوم صيام</span></div>'+
      '<div class="rmd-stat"><b>'+s.juz+'</b><span>جزء مقروء</span></div>'+
      '<div class="rmd-stat"><b>'+s.qiyam+'</b><span>ليلة قيام</span></div>'+
    '</div>'+
    '<button class="rmd-btn" id="rmdAddQiyam">+ سجّل ليلة قيام</button>'+
    '<div class="rmd-img-wrap" style="margin-top:10px"><canvas id="rmdReportCanvas" width="1080" height="1350"></canvas></div>'+
    '<button class="rmd-btn gold" id="rmdReportSave">حمّل التقرير صورة</button>'+
    '<div class="rmd-note" id="rmdReportNote">الأرقام من نشاطك على الجهاز بس — مفيش حساب ولا مشاركة تلقائية.</div></div>';
}
function drawReport(){
  var c=el('rmdReportCanvas'); if(!c) return;
  var ctx=c.getContext('2d'), W=c.width, H=c.height, s=reportStats();
  var gold='#d4af37', light='#f7efd8';
  var g=ctx.createLinearGradient(0,0,0,H);
  if(THEME==='zad'){ g.addColorStop(0,'#0b0b0b'); g.addColorStop(1,'#1a1409'); }
  else { g.addColorStop(0,'#0f3d2e'); g.addColorStop(1,'#08281d'); }
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=gold; ctx.lineWidth=8; ctx.strokeRect(40,40,W-80,H-80);
  ctx.textAlign='center';
  ctx.fillStyle=gold; ctx.font='bold 64px Cairo, system-ui, sans-serif';
  ctx.fillText(APPNAME, W/2, 170);
  ctx.fillStyle=light; ctx.font='bold 54px Cairo, system-ui, sans-serif';
  ctx.fillText('تقرير رمضان ١٤٤٨', W/2, 280);
  var rows=[['يوم صيام',s.fasts],['جزء مقروء',s.juz],['ليلة قيام',s.qiyam]];
  rows.forEach(function(r,i){
    var y=470+i*230;
    ctx.fillStyle='rgba(212,175,55,.12)'; ctx.fillRect(120,y-120,W-240,180);
    ctx.fillStyle=gold; ctx.font='bold 110px Cairo, system-ui, sans-serif';
    ctx.fillText(String(r[1]), W/2, y);
    ctx.fillStyle=light; ctx.font='40px Cairo, system-ui, sans-serif';
    ctx.fillText(r[0], W/2, y+55);
  });
  ctx.fillStyle='rgba(247,239,216,.75)'; ctx.font='32px Cairo, system-ui, sans-serif';
  ctx.fillText('تقبّل الله منا ومنكم', W/2, H-190);
  ctx.fillStyle=gold; ctx.font='bold 34px Cairo, system-ui, sans-serif';
  ctx.fillText(SITE.replace('https://',''), W/2, H-110);
}
var GREET=[
 {t:'رمضان كريم',s:'كل عام وأنتم بخير',bg:'#0f3d2e',fg:'#d4af37'},
 {t:'تهنئة بالشهر الكريم',s:'جعله الله شهر خير وبركة عليكم',bg:'#0b0b0b',fg:'#d4af37'},
 {t:'رمضان مبارك',s:'تقبّل الله صيامكم وقيامكم',bg:'#12324a',fg:'#e8c46a'}
];
var greetIdx=store.get('greet',0);
function greetHTML(){
  return '<div class="rmd-chips2">'+GREET.map(function(g,i){
      return '<button class="rmd-chip'+(i===greetIdx?' on':'')+'" data-greet="'+i+'">'+esc(g.t)+'</button>';
    }).join('')+'</div>'+
    '<div class="rmd-img-wrap"><canvas id="rmdGreetCanvas" width="1080" height="1080"></canvas></div>'+
    '<button class="rmd-btn gold" id="rmdGreetSave">حمّل بطاقة التهنئة</button>'+
    '<div class="rmd-note">بطاقة ١٠٨٠×١٠٨٠ جاهزة لواتساب — من غير أي أسماء أو بيانات شخصية.</div>';
}
function drawGreet(){
  var c=el('rmdGreetCanvas'); if(!c) return;
  var g=GREET[greetIdx]||GREET[0];
  var ctx=c.getContext('2d'), W=c.width, H=c.height;
  ctx.fillStyle=g.bg; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=g.fg; ctx.lineWidth=8; ctx.strokeRect(44,44,W-88,H-88);
  ctx.textAlign='center';
  ctx.fillStyle=g.fg; ctx.beginPath(); ctx.arc(W/2,300,120,0,7); ctx.fill();
  ctx.fillStyle=g.bg; ctx.beginPath(); ctx.arc(W/2+55,265,105,0,7); ctx.fill();
  ctx.fillStyle=g.fg; ctx.font='bold 72px Cairo, system-ui, sans-serif';
  ctx.fillText(g.t, W/2, 560);
  ctx.fillStyle='#f7efd8'; ctx.font='40px Cairo, system-ui, sans-serif';
  ctx.fillText(g.s, W/2, 650);
  ctx.fillStyle=g.fg; ctx.font='bold 34px Cairo, system-ui, sans-serif';
  ctx.fillText(APPNAME+' · '+SITE.replace('https://',''), W/2, H-110);
}
function saveCanvas(id,name){
  var c=el(id); if(!c) return;
  function openTab(url){
    var w=null; try{ w=window.open('','_blank'); }catch(e){}
    if(w&&w.document){
      w.document.write('<!doctype html><meta name="viewport" content="width=device-width"><title>'+name+'</title><body style="margin:0;background:#111;text-align:center"><img src="'+url+'" style="max-width:100%;height:auto"><div style="color:#fff;font-family:system-ui;padding:10px">اضغط مطولًا على الصورة واحفظها في الصور</div></body>');
      w.document.close(); return true;
    }
    var a=document.createElement('a'); a.href=url; a.download=name+'.png'; document.body.appendChild(a); a.click(); a.remove(); return false;
  }
  function fallback(){ openTab(c.toDataURL('image/png')); }
  if(c.toBlob){
    c.toBlob(function(b){
      if(!b){ fallback(); return; }
      var f=null; try{ f=new File([b],name+'.png',{type:'image/png'}); }catch(e){}
      if(f&&navigator.canShare&&navigator.canShare({files:[f]})&&navigator.share){ navigator.share({files:[f],title:name}).catch(fallback); }
      else fallback();
    },'image/png');
  } else fallback();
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
  else if(tab==='report') body=reportHTML();
  else if(tab==='greet') body=greetHTML();
  else if(tab==='image') body=imageHTML();
  else if(tab==='ahkam') body=ahkamHTML();
  else if(tab==='quiz') body=quizHTML();
  else if(tab==='badges') body=badgesHTML();
  else if(tab==='kids') body=kidsHTML();
  else if(tab==='goal') body=goalHTML();
  else if(tab==='search') body=searchHTML();
  else body=prepHTML();
  box.innerHTML = countdownHTML()+shareBlockHTML()+tabsHTML()+cityHTML()+body;
  var vr=el('view-ramadan'); if(vr) vr.classList.toggle('night', !!store.get('night',false));
  bind();
  if(tab==='image') drawCard();
  if(tab==='report') drawReport();
  if(tab==='greet') drawGreet();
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
  var nb2=el('rmdNight'); if(nb2) nb2.onclick=function(){ store.set('night', !store.get('night',false)); render(); };
  var sh=el('rmdShare'); if(sh) sh.onclick=function(){ doShare(false); };
  var shi=el('rmdShareImg'); if(shi) shi.onclick=function(){ doShare(true); };
  var sq=el('rmdSQ'); if(sq) sq.oninput=function(){ runSearch(); };
  var gw=box.querySelector('[data-sharewird]'); if(gw) gw.onclick=function(){ doShareText(wirdText()); };
  box.querySelectorAll('[data-goal]').forEach(function(b){ b.onclick=function(){ var g=b.dataset.goal; store.set('goal_type',g); store.set('goal_target', g==='khatma'?604:30); render(); }; });
  var ga=box.querySelector('[data-goaladd]'); if(ga) ga.onclick=function(){ var st=goalState(); if(st.g==='wird'){ store.set('wird_days', (store.get('wird_days',0)+1)); } render(); };
  box.querySelectorAll('[data-kid]').forEach(function(b){ b.onclick=function(){ var m=kidMap(); m[b.dataset.kid]=!m[b.dataset.kid]; kidSave(m); render(); }; });
  box.querySelectorAll('[data-q]').forEach(function(b){ b.onclick=function(){ QANS[b.dataset.q]=+b.dataset.a; render(); }; });
  box.querySelectorAll('[data-fast]').forEach(function(b){ b.onclick=function(){ var m=fastMap(),k=b.dataset.fast; m[k]=!m[k]; fastSave(m); render(); }; });
  box.querySelectorAll('[data-per]').forEach(function(b){ b.onclick=function(){ store.set('khat_per',parseInt(b.dataset.per,10)); render(); }; });
  box.querySelectorAll('[data-read]').forEach(function(b){ b.onclick=function(){ var v=parseInt(b.dataset.read,10); var cur=store.get('khat_read',0); store.set('khat_read', v===-1?0:Math.min(604,cur+v)); render(); }; });
  var nb=el('rmdNotifBtn'); if(nb) nb.onclick=function(){
    if(!notifSupported()){ var n=el('rmdNotifNote'); if(n) n.textContent='المتصفح لا يدعم التنبيهات.'; return; }
    if(Notification.permission==='granted'){ scheduleToday(); render(); return; }
    Notification.requestPermission().then(function(p){ render(); if(p==='granted') scheduleToday(); });
  };
  var rs=el('rmdReportSave'); if(rs) rs.onclick=function(){ saveCanvas('rmdReportCanvas','ramadan-report-1448'); };
  var rq=el('rmdAddQiyam'); if(rq) rq.onclick=function(){ store.set('qiyam_'+YEAR, qiyamNights()+1); render(); };
  var gs=el('rmdGreetSave'); if(gs) gs.onclick=function(){ saveCanvas('rmdGreetCanvas','ramadan-greeting-1448'); };
  box.querySelectorAll('[data-greet]').forEach(function(b){ b.onclick=function(){ greetIdx=parseInt(b.dataset.greet,10); store.set('greet',greetIdx); render(); }; });
  var dl=el('rmdDownload'); if(dl) dl.onclick=saveImage;
  var pr=el('rmdPrint'); if(pr) pr.onclick=printA4;
  box.querySelectorAll('[data-design]').forEach(function(b){ b.onclick=function(){ design=b.dataset.design; store.set('design',design); render(); }; });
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

/* ---------- المرحلة ٣: أحكام رمضان بمصادرها ---------- */
function ahkamHTML(){
  var S='<div class="rmd-src" style="font-size:12.5px;line-height:1.9;color:#6b7c8c;margin:6px 0 16px">';
  return '<div class="rmd-ahkam" style="line-height:2">'
  +'<h3 style="margin:4px 0 8px">زكاة الفطر</h3>'
  +'<p><b>المقدار:</b> صاع من قوت البلد، ويجزئ الأرز ونحوه، وصاع النبي صلى الله عليه وسلم أربع حفنات بكفي رجل معتدل الخلقة.</p>'
  +'<p><b>على من تجب:</b> على كل مسلم تلزمه مؤونة نفسه إذا فضل عنده عن قوته وقوت عياله يوم العيد وليلته صاع، ويخرج عن نفسه وعن كل مسلم يمونه.</p>'
  +'<p><b>الوقت:</b> من غروب شمس آخر يوم من رمضان إلى صلاة العيد، ويجوز إخراجها قبله بيوم أو يومين. ومن أخرها عن وقتها أثم، وعليه التوبة وإخراجها للفقراء.</p>'
  +'<p><b>القيمة:</b> لا يجوز إخراج القيمة في زكاة الفطر، وهو قول جمهور أهل العلم.</p>'
  +'<p><b>الجمعيات الخيرية:</b> هي بمثابة الوكيل عن المزكي، وليس لها أن تقبض إلا بقدر ما تستطيع صرفه للفقراء قبل صلاة العيد.</p>'
  +S+'المصدر: بيان المفتي العام للمملكة ورئيس هيئة كبار العلماء، وكالة الأنباء السعودية (واس)، ٢٧ رمضان ١٤٤٧هـ — <a href="https://www.spa.gov.sa/N2538111" target="_blank" rel="noopener">نص البيان</a></div>'

  +'<h3 style="margin:18px 0 8px">الفدية (الكبير والعجوز)</h3>'
  +'<p>إذا أفطر الرجل الكبير والمرأة العجوز ولم يستطيعا الصيام، فعليهما أن يطعما عن كل يوم مسكينًا، وهو مذهب الجمهور (الحنفية والشافعية والحنابلة)، وحُكي الإجماع على ذلك.</p>'
  +'<p>الدليل: قوله تعالى «وَعَلَى الَّذِينَ يُطِيقُونَهُ فِدْيَةٌ طَعَامُ مِسْكِينٍ» [البقرة: ١٨٤]، وقال ابن عباس رضي الله عنهما: «ليست بمنسوخة، هو الشيخ الكبير والمرأة الكبيرة لا يستطيعان أن يصوما، فيطعمان مكان كل يوم مسكينًا».</p>'
  +S+'المصدر: الموسوعة الفقهية — الدرر السنية، «ما يلزم الكبير والعجوز إذا أفطرا» — <a href="https://dorar.net/feqhia/2699" target="_blank" rel="noopener">الصفحة</a></div>'

  +'<h3 style="margin:18px 0 8px">الكفارة</h3>'
  +'<p><b>الجماع في نهار رمضان متعمدًا:</b> يفسد الصوم، وعليه القضاء والكفارة، وهي على الترتيب: عتق رقبة، فإن لم يجد فصيام شهرين متتابعين، فإن لم يستطع فإطعام ستين مسكينًا. والدليل حديث أبي هريرة رضي الله عنه في الصحيحين.</p>'
  +'<p><b>الأكل أو الشرب عمدًا بغير عذر:</b> يجب عليه القضاء فقط، ولا كفارة عليه — وهو مذهب الشافعية والحنابلة، واختاره ابن المنذر، وقال به طائفة من السلف؛ لأن الكفارة لم تثبت إلا في الجماع.</p>'
  +'<p style="font-size:14px;color:#6b7c8c">المسألة فيها خلاف بين المذاهب، فمن أراد الفتوى في حاله فليسأل أهل العلم.</p>'
  +S+'المصادر: الدرر السنية — «الجماع في نهار رمضان: حكمه وكفارته» <a href="https://dorar.net/feqhia/2719" target="_blank" rel="noopener">(الصفحة)</a>، و«الإفطار في نهار رمضان بغير عذر» <a href="https://dorar.net/feqhia/2813" target="_blank" rel="noopener">(الصفحة)</a></div>'

  +'<h3 style="margin:18px 0 8px">أحكام للصائم</h3>'
  +'<p><b>من أكل أو شرب ناسيًا:</b> فليتم صومه، فإنما أطعمه الله وسقاه — رواه البخاري ومسلم. ومن جامع ناسيًا فصومه صحيح ولا شيء عليه.</p>'
  +'<p><b>من أفطر ناسيًا ثم تذكر:</b> يمسك بقية يومه ولا شيء عليه.</p>'
  +S+'المصدر: الدرر السنية — الموسوعة الفقهية، «الجماع في نهار رمضان» — <a href="https://dorar.net/feqhia/2719" target="_blank" rel="noopener">الصفحة</a></div>'

  +'<p style="font-size:13px;color:#6b7c8c;margin-top:18px">الأحكام منقولة من مصادرها المذكورة أعلاه. التطبيق لا يفتي، وللفتوى في حالتك اسأل أهل العلم.</p>'
  +'</div>';
}


/* ---------- المرحلة ٣: مسابقة وشارات ---------- */
var QANS={};
/* أسئلة رمضان — كل جواب من حديث في الكتب التسعة برقمه، أو من نص القرآن الكريم.
   الأحاديث اتأكدت أرقامها من sunnah.com (البخاري/مسلم/أبو داود). */
function QUIZ(){ return [
 {q:'مقدار زكاة الفطر عن الفرد؟',a:['صاع من طعام أهل البلد','مدّان من القمح','مبلغ نقدي يحدده المزكي'],c:0,s:'المصدر: صحيح البخاري ١٥٠٣ و١٥٠٦ — «فرض رسول الله ﷺ زكاة الفطر صاعًا من تمر أو صاعًا من شعير»'},
 {q:'على من تجب زكاة الفطر؟',a:['على المسلمين الأحرار والعبيد والذكور والإناث والصغار والكبار','على من بلغ سن الرشد فقط','على الأغنياء فقط'],c:0,s:'المصدر: صحيح البخاري ١٥٠٣ و١٥١١ — «على العبد والحر والذكر والأنثى والصغير والكبير من المسلمين»'},
 {q:'متى تُخرج زكاة الفطر؟',a:['قبل خروج الناس إلى صلاة العيد','بعد صلاة العيد','في أول يوم من رمضان'],c:0,s:'المصدر: صحيح البخاري ١٥٠٩ — باب «الصدقة قبل العيد»، أمر النبي ﷺ بإخراجها قبل خروج الناس إلى الصلاة'},
 {q:'من أكل أو شرب ناسيًا وهو صائم؟',a:['يتم صومه ولا شيء عليه','عليه القضاء والكفارة','عليه القضاء فقط'],c:0,s:'المصدر: صحيح البخاري ١٩٣٣ وصحيح مسلم ١١٥٥ — «فليتم صومه فإنما أطعمه الله وسقاه»'},
 {q:'كفارة الجماع في نهار رمضان على الترتيب؟',a:['عتق رقبة، فإن لم يجد فصيام شهرين متتابعين، فإن لم يستطع فإطعام ستين مسكينًا','إطعام ستين مسكينًا ثم الصيام','الصدقة بما تيسر'],c:0,s:'المصدر: صحيح البخاري ١٩٣٦ وصحيح مسلم ١١١١'},
 {q:'الكبير العاجز عن الصيام الذي لا يقدر على القضاء؟',a:['فدية طعام مسكين عن كل يوم','لا شيء عليه','عليه القضاء فقط'],c:0,s:'المصدر: القرآن الكريم — البقرة ١٨٤: «وَعَلَى الَّذِينَ يُطِيقُونَهُ فِدْيَةٌ طَعَامُ مِسْكِينٍ»'},
 {q:'جزاء من صام رمضان إيمانًا واحتسابًا؟',a:['غُفر له ما تقدم من ذنبه','يُكتب له أجر شهرين','لا جزاء خاص له'],c:0,s:'المصدر: صحيح البخاري ٣٨ — «من صام رمضان إيمانًا واحتسابًا غُفر له ما تقدم من ذنبه»'},
 {q:'يُستحب أن يُفطر الصائم على؟',a:['رطب، فإن لم يجد فتمر، فإن لم يجد فماء','خبز ولحم','أي طعام كان بلا ترتيب'],c:0,s:'المصدر: سنن أبي داود ٢٣٥٥ — باب ما يُفطر عليه'}
]; }
function quizHTML(){
  var qs=QUIZ(), done=0, right=0;
  var cards=qs.map(function(x,i){
    var picked=QANS[i];
    if(picked!==undefined){ done++; if(picked===x.c) right++; }
    var opts=x.a.map(function(o,j){
      var cls='rmd-btn', mark='';
      if(picked!==undefined){
        if(j===x.c){ cls+=' on'; mark=' ✓'; }
        else if(j===picked){ mark=' ✗'; }
      }
      return '<button class="'+cls+'" data-q="'+i+'" data-a="'+j+'"'+(picked!==undefined?' disabled':'')+'>'+esc(o)+mark+'</button>';
    }).join(' ');
    return '<div class="rmd-card"><div class="rmd-card-t">'+(i+1)+'. '+esc(x.q)+'</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">'+opts+'</div>'+
      (picked!==undefined?'<div class="rmd-src" style="margin-top:8px">'+esc(x.s)+'</div>':'')+'</div>';
  }).join('');
  var best=store.get('quiz_best',-1);
  if(done===qs.length){
    var score=Math.round(right/qs.length*100);
    if(best<0||score>best){ store.set('quiz_best',score); best=score; }
  }
  var head='<div class="rmd-card"><div class="rmd-card-t">مسابقة أحكام رمضان</div>'+
    '<div class="rmd-prog-t">جاوبت '+done+' من '+qs.length+(done?(' · صح '+right):'')+(best>=0?(' · أفضل نتيجة '+best+'%'):'')+'</div>'+
    '<div class="rmd-note">كل سؤال إجابته من حديث في الكتب التسعة برقمه، أو من نص القرآن الكريم — والمصدر بيظهر تحت السؤال بعد ما تجاوب. النتيجة محفوظة على جهازك. التطبيق لا يفتي، وللفتوى في حالتك اسأل أهل العلم.</div></div>';
  return head+cards;
}
function badgesHTML(){
  var m=fastMap(), fastN=0; for(var k in m){ if(m[k]) fastN++; }
  var read=store.get('khat_read',0), best=store.get('quiz_best',-1);
  var total=days?days.length:30;
  var list=[
    ['🌱','أول يوم','تسجّل يوم صيام واحد',fastN>=1],
    ['🔟','عشرة أيام','تسجّل ١٠ أيام صيام',fastN>=10],
    ['🌗','نصف الشهر','تسجّل ١٥ يومًا',fastN>=15],
    ['🌙','الشهر كامل','تسجّل صيام الشهر كله',fastN>=total&&fastN>0],
    ['📖','ورد منتظم','١٠٠ صفحة في خطة الختم',read>=100],
    ['📗','ختم القرآن','٦٠٤ صفحات في خطة الختم',read>=604],
    ['🎯','مذاكرة','٦٠٪ أو أكتر في المسابقة',best>=60],
    ['🏅','إتقان','١٠٠٪ في المسابقة',best>=100]
  ];
  var got=list.filter(function(x){return x[3];}).length;
  return '<div class="rmd-card"><div class="rmd-card-t">شاراتك — '+got+' من '+list.length+'</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;margin-top:10px">'+
    list.map(function(x){
      return '<div style="border:1.5px solid '+(x[3]?'var(--gold,#d4a13a)':'#3a4a58')+';border-radius:14px;padding:10px;text-align:center;opacity:'+(x[3]?'1':'.55')+'">'+
        '<div style="font-size:26px">'+(x[3]?x[0]:'🔒')+'</div>'+
        '<div style="font-weight:700;margin-top:4px">'+esc(x[1])+'</div>'+
        '<div style="font-size:12.5px;line-height:1.7;margin-top:4px">'+esc(x[2])+'</div></div>';
    }).join('')+'</div>'+
    '<div class="rmd-note">الشارات بتتحسب من اللي سجّلته على جهازك: الصيام، خطة الختم، والمسابقة. مفيش حساب ولا رفع بيانات.</div></div>';
}


/* ---------- المرحلة ٣: قسم الأطفال (بدون صور ذوات أرواح) ---------- */
var KIDTASKS=[
 ['fast','صمت النهارده كله'],
 ['taraweeh','صليت التراويح'],
 ['quran','قريت صفحة من القرآن'],
 ['help','ساعدت ماما أو بابا'],
 ['sadaqa','عملت صدقة أو إحسان'],
 ['azkar','قلت أذكار الصباح والمساء']
];
function kidMap(){ return store.get('kids_'+YEAR,{}); }
function kidSave(m){ store.set('kids_'+YEAR,m); }
function kidsHTML(){
  var m=kidMap(), n=0, total=KIDTASKS.length;
  for(var k in m){ if(m[k]) n++; }
  var doneToday=0; KIDTASKS.forEach(function(t){ if(m[t[0]]) doneToday++; });
  var chips=KIDTASKS.map(function(t){
    var on=!!m[t[0]];
    return '<button class="rmd-btn" data-kid="'+t[0]+'" style="display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;margin-bottom:8px;'+(on?'border-color:#d4af37':'')+'">'
      +'<span>'+esc(t[1])+'</span><span style="font-size:18px">'+(on?'★':'☆')+'</span></button>';
  }).join('');
  var stars=Math.min(6,doneToday);
  return '<div class="rmd-card"><div class="rmd-card-t">رمضان مع الأطفال</div>'
    +'<div style="line-height:2;font-size:15px">'
    +'<p>رمضان فرصة إن الطفل يتعلم الصيام بالتدريج وبمحبة، من غير إجبار ومن غير عقاب. خليك قدوة قبله، وامدح المحاولة مش النتيجة بس.</p>'
    +'<p>والصيام بيتدرّب عليه الطفل بالتدريج. التطبيق مبيحددش سن التكليف ولا حكم الشرع في الأطفال — اسأل أهل العلم.</p>'
    +'</div>'
    +'<div style="text-align:center;font-size:26px;letter-spacing:6px;margin:12px 0;color:#d4af37">'
    +Array.apply(null,Array(6)).map(function(_,i){return i<stars?'★':'☆';}).join('')
    +'</div>'
    +'<div class="rmd-prog-t">مهام النهارده: '+doneToday+' من '+total+'</div>'
    +chips
    +'<div class="rmd-note">المهام بتتحفظ على جهازك بس. القسم ده زخرفة ونصوص ورموز هندسية — مفيش أي صور لذوات الأرواح.</div>'
    +'<div class="rmd-note">التطبيق لا يفتي، وللفتوى في حالتك اسأل أهل العلم.</div>'
    +'</div>';
}


/* ---------- المرحلة ٣: هدف رمضان + مشاركة الورد ---------- */
function wirdText(){
  var r=store.get('khat_read',0), pr=store.get('khat_per',20), p=Math.min(100,Math.round(r/604*100));
  return 'وردي في خطة ختم القرآن: '+r+' من ٦٠٤ صفحة — '+p+'٪ · باقي '+Math.max(1,Math.ceil((604-r)/pr))+' يوم.\nمن تطبيق '+APPNAME;
}
function doShareText(txt){
  if(navigator.share){
    navigator.share({title:APPNAME,text:txt}).then(function(){ note('اتفتحت نافذة المشاركة — اختار التطبيق.'); }).catch(function(){ note('المشاركة اتلغت.'); });
    return;
  }
  var ok=copyText(txt);
  note(ok?'اتنسخ الورد — الصقه في واتساب أو أي تطبيق.':'مقدرناش ننسخ تلقائيًا — حدد النص بإيدك.');
  if(ok) alert(txt);
}
var GOALS=[
 ['khatma','ختم القرآن','صفحة من ٦٠٤'],
 ['fast','صيام الشهر','يوم'],
 ['wird','ورد يومي','يوم']
];
function goalState(){
  var g=store.get('goal_type','khatma');
  var t=store.get('goal_target', g==='khatma'?604:(g==='fast'?30:30));
  return {g:g,t:t};
}
function goalProgress(g){
  if(g==='khatma') return store.get('khat_read',0);
  if(g==='fast'){ var m=fastMap(),n=0; for(var k in m){ if(m[k]) n++; } return n; }
  return store.get('wird_days',0);
}
function goalHTML(){
  var st=goalState(), cur=goalProgress(st.g), pct=Math.min(100,Math.round(cur/(st.t||1)*100));
  var chips=GOALS.map(function(x){
    return '<button class="rmd-chip'+(st.g===x[0]?' on':'')+'" data-goal="'+x[0]+'">'+esc(x[1])+'</button>';
  }).join('');
  var label=(GOALS.filter(function(x){return x[0]===st.g;})[0]||GOALS[0])[1];
  return '<div class="rmd-card"><div class="rmd-card-t">هدف رمضان</div>'+
    '<div class="rmd-chips2">'+chips+'</div>'+
    '<div class="rmd-prog"><span style="width:'+pct+'%"></span></div>'+
    '<div class="rmd-prog-t">'+esc(label)+': '+cur+' من '+st.t+' — '+pct+'٪</div>'+
    '<div class="rmd-row"><button class="rmd-btn" data-goaladd="1">+ سجّل يوم من هدفك</button>'+
    (st.g==='khatma'?'<button class="rmd-btn" data-tab="khatma">افتح خطة الختم</button>':'')+'</div>'+
    '<div class="rmd-note">الهدف والتقدّم محفوظين على جهازك. ختم القرآن بيتحسب من خطة الختم، والصيام من تتبع الصيام.</div>'+
    '<div class="rmd-row"><button class="rmd-btn" data-sharewird="1">شارك وردك النهارده</button></div>'+'<div class="rmd-note" id="rmdShareNote"></div></div>';
}


/* ---------- المرحلة ٣: البحث الموحد ---------- */
function searchIndex(){
  var idx=[];
  try{
    if(window.ATHKAR && window.ATHKAR.length){
      window.ATHKAR.forEach(function(c){
        (c.items||[]).forEach(function(it){ idx.push({t:it.t||'', s:it.f||'', src:c.name||'أذكار', kind:'ذكر'}); });
      });
    }
  }catch(e){}
  try{
    if(window.SCHOLARS && window.SCHOLARS.length){
      window.SCHOLARS.forEach(function(x){ idx.push({t:(x.title||'')+' — '+(x.name||''), s:'', src:'أدعية الشيوخ', kind:'تلاوة'}); });
    }
  }catch(e){}
  /* القرآن — من نص المصحف المعتمد المحمّل في التطبيق */
  if(QIDX) QIDX.forEach(function(r){ idx.push({t:r.t, s:r.ref, src:r.ref, kind:'آية', qs:r.s, qa:r.a}); });
  return idx;
}
/* ---------- فهرس القرآن للبحث (مرة واحدة) ---------- */
var QIDX=null, QLOAD=false;
function qnorm(s){
  return String(s||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'')
    .replace(/[\u0623\u0625\u0622\u0671\u0672\u0673]/g,'\u0627').replace(/\u0649/g,'\u064A')
    .replace(/\u0624/g,'\u0648').replace(/\u0626/g,'\u064A').replace(/\u0629/g,'\u0647')
    .replace(/[^\u0621-\u064A0-9\s]/g,' ').replace(/\s+/g,' ').trim();
}
function qLoad(cb){
  if(QIDX){cb&&cb();return;}
  if(QLOAD){var t=0;(function w(){if(!QIDX&&t++<50){setTimeout(w,120);}else{cb&&cb();}})();return;}
  QLOAD=true;
  var Q=window.__QURAN;
  if(Q&&Q.ayahs&&Q.ayahs.length){
    var names={};(Q.surahs||[]).forEach(function(x){names[x.n]=x.name;});
    var rows=[],k=0;
    (Q.surahs||[]).forEach(function(x){
      for(var i=1;i<=x.ayahs;i++){
        var tx=Q.ayahs[k++]||'';
        rows.push({t:tx, ref:'سورة '+(names[x.n]||x.n)+' — الآية '+i, s:x.n, a:i, n:qnorm(tx)});
      }
    });
    QIDX=rows;QLOAD=false;cb&&cb();return;
  }
  var pIdx=(typeof fetch==='function')?fetch('data/index.json').then(function(r){return r.json()}).catch(function(){return [];}):Promise.resolve([]);
  var pSr=(typeof fetch==='function')?fetch('data/search.json').then(function(r){return r.json()}).catch(function(){return [];}):Promise.resolve([]);
  Promise.all([pIdx,pSr]).then(function(res){
    var names={};(res[0]||[]).forEach(function(x){names[x.n]=String(x.name||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/^\s*سُ?و?ر?َةُ?\s*/,'').replace(/^سورة\s*/,'');});
    QIDX=(res[1]||[]).map(function(x){
      return {t:x.t||'', ref:'سورة '+(names[x.s]||('#'+x.s))+' — الآية '+x.a, s:x.s, a:x.a, n:qnorm(x.n||x.t||'')};
    });
    QLOAD=false;cb&&cb();
  }).catch(function(){QIDX=[];QLOAD=false;cb&&cb();});
}
function searchHTML(){
  return '<div class="rmd-card"><div class="rmd-card-t">بحث موحد</div>'+
    '<input id="rmdSQ" type="search" placeholder="ابحث في القرآن والأذكار والأدعية…" style="width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #cfdae5;font:inherit;background:#fff;color:#123" autocomplete="off">'+
    '<div id="rmdSRes" style="margin-top:10px"><div class="rmd-note">اكتب حرفين على الأقل.</div></div></div>';
}
function runSearch(){
  var inp=el('rmdSQ'), box=el('rmdSRes');
  if(!inp||!box) return;
  var q=(inp.value||'').trim();
  if(q.length<2){ box.innerHTML='<div class="rmd-note">اكتب حرفين على الأقل.</div>'; return; }
  if(!QIDX){
    box.innerHTML='<div class="rmd-note">بحمّل فهرس القرآن…</div>';
    qLoad(function(){ var i2=el('rmdSQ'); if(i2&&(i2.value||'').trim()===q) runSearch(); });
    return;
  }
  var qn=qnorm(q);
  var hits=searchIndex().filter(function(x){
    if(x.kind==='آية') return qn.length>1 && (qnorm(x.t).indexOf(qn)>-1);
    return (x.t+' '+x.s+' '+x.src).indexOf(q)>-1 || (qn.length>2 && qnorm(x.t+' '+x.s).indexOf(qn)>-1);
  });
  if(!hits.length){ box.innerHTML='<div class="rmd-note">مفيش نتائج لـ«'+esc(q)+'».</div>'; return; }
  var n=Math.min(hits.length,25);
  box.innerHTML='<div class="rmd-prog-t">'+hits.length+' نتيجة'+(hits.length>n?(' — أول '+n):'')+'</div>'+
    hits.slice(0,n).map(function(h){
      return '<div'+(h.kind==='آية'?(' data-qs="'+h.qs+'" data-qa="'+h.qa+'" style="cursor:pointer"'):'')+' style="border:1px solid rgba(0,0,0,.10);border-radius:12px;padding:10px 12px;margin-top:8px;line-height:1.9">'+
        '<div style="font-weight:700">'+esc(h.t.slice(0,(h.kind==='آية'?190:120)))+'</div>'+
        (h.s?'<div style="font-size:13.5px;opacity:.85;margin-top:4px">'+esc(h.s.slice(0,140))+'</div>':'')+
        '<div class="rmd-src">'+esc(h.kind)+' · '+esc(h.src)+(h.kind==='آية'?' — اضغط تفتحها في المصحف':'')+'</div></div>';
    }).join('');
  Array.prototype.forEach.call(box.querySelectorAll('[data-qs]'),function(n){
    n.onclick=function(){
      var s2=+n.getAttribute('data-qs'), a2=+n.getAttribute('data-qa');
      if(typeof window.openSurah==='function'){ try{ window.openSurah(s2,a2); return; }catch(e){} }
      if(typeof window.quranOpenSurah==='function'){ try{ window.quranOpenSurah(s2); return; }catch(e){} }
      if(typeof window.quranOpen==='function'){ try{ window.quranOpen(); return; }catch(e){} }
    };
  });
}

})();
