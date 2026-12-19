/* ➕ زاد الذاكرين — أدوات: عدّاد التسبيح بهدف يومي، خطة الورد، إحصائياتي، وحجم الخط */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
function load(n,d){try{var s=localStorage.getItem(n);return s?JSON.parse(s):d}catch(e){return d}}
function save(n,v){try{localStorage.setItem(n,JSON.stringify(v))}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function ar(n){try{return Number(n).toLocaleString('ar-EG')}catch(e){return String(n)}}

/* ---------- عدّاد التسبيح ---------- */
var DHIKR=[
  {id:'subhan',t:'سبحان الله وبحمده',g:'متفق عليه'},
  {id:'hamd',t:'الحمد لله',g:'رواه مسلم'},
  {id:'akbar',t:'الله أكبر',g:'متفق عليه'},
  {id:'tahlil',t:'لا إله إلا الله وحده لا شريك له',g:'متفق عليه'},
  {id:'istighfar',t:'أستغفر الله وأتوب إليه',g:'متفق عليه'},
  {id:'salawat',t:'اللهم صلِّ وسلم على نبينا محمد',g:'من صيغ الصلاة على النبي'}
];
function tasbData(){ var d=load('zad_tasb',{}); if(!d[today()]) d[today()]={}; return d; }
function tasbAdd(id){
  var d=tasbData(); d[today()][id]=(d[today()][id]||0)+1; save('zad_tasb',d); renderCounter();
}
function tasbReset(){ var d=tasbData(); d[today()]={}; save('zad_tasb',d); renderCounter(); }
function target(){ return load('zad_tasb_target',100); }

function renderCounter(){
  var box=$('#zadCounterBox'); if(!box) return;
  var d=tasbData()[today()]||{};
  var tg=target();
  var total=0; for(var k in d) total+=d[k];
  var pct=Math.min(100,Math.round(total/tg*100));
  box.innerHTML=
    '<div class="card">'+
      '<button class="btn ghost" data-zadback="1" style="width:auto;margin-bottom:8px">⬅ الأقسام</button>'+'<div class="card-title">📿 عدّاد التسبيح — هدف اليوم</div>'+
      '<div style="display:flex;gap:8px;margin:10px 0">'+
        [33,100,1000].map(function(g){return '<button class="btn '+(g===tg?'':'ghost')+'" data-tg="'+g+'" style="flex:1">'+ar(g)+'</button>'}).join('')+
      '</div>'+
      '<div style="height:10px;border-radius:8px;background:rgba(128,128,128,.18);overflow:hidden;margin:6px 0 10px">'+
        '<div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#1f6f57,#4fbf9b)"></div></div>'+
      '<div class="src-note" style="margin:0 0 10px">'+ar(total)+' من '+ar(tg)+' ('+ar(pct)+'%)</div>'+
      DHIKR.map(function(x){
        var c=d[x.id]||0;
        return '<div style="display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:8px;border-radius:12px;background:rgba(128,128,128,.07)">'+
          '<div style="flex:1"><div style="font-weight:800">'+esc(x.t)+'</div>'+
          '<div class="src-note" style="margin:0;font-size:11px">'+esc(x.g)+'</div></div>'+
          '<div style="font-weight:800;color:#c08b2c;min-width:34px;text-align:center">'+ar(c)+'</div>'+
          '<button class="btn" data-add="'+x.id+'" style="width:auto;padding:8px 14px">+</button>'+
        '</div>';
      }).join('')+
      '<button class="btn ghost" id="zadTasbReset" style="width:100%;margin-top:4px">تصفير عدّاد اليوم</button>'+
    '</div>';
  box.querySelectorAll('[data-tg]').forEach(function(b){ b.onclick=function(){ save('zad_tasb_target',+b.dataset.tg); renderCounter(); }; });
  box.querySelectorAll('[data-add]').forEach(function(b){ b.onclick=function(){ tasbAdd(b.dataset.add); }; });
  var r=$('#zadTasbReset'); if(r) r.onclick=tasbReset;
  box.querySelectorAll('[data-zadback]').forEach(function(b){ b.onclick=function(){ showView('home'); }; });
}

/* ---------- خطة الورد ---------- */
var WIRD=[
  {id:'sabah',t:'أذكار الصباح'},
  {id:'masa',t:'أذكار المساء'},
  {id:'quran',t:'ورد القرآن (صفحة على الأقل)'},
  {id:'salawat',t:'الصلاة على النبي ١٠٠ مرة'},
  {id:'istighfar',t:'الاستغفار ١٠٠ مرة'},
  {id:'kahf',t:'سورة الكهف (يوم الجمعة)'},
  {id:'sadaqa',t:'صدقة اليوم'}
];
function wirdData(){ var d=load('zad_wird',{}); if(!d[today()]) d[today()]={}; return d; }
function renderWird(){
  var box=$('#zadWirdBox'); if(!box) return;
  var d=wirdData()[today()]||{};
  var done=WIRD.filter(function(x){return d[x.id]}).length;
  var pct=Math.round(done/WIRD.length*100);
  var streak=streakDays('zad_wird');
  box.innerHTML='<div class="card">'+
    '<button class="btn ghost" data-zadback="1" style="width:auto;margin-bottom:8px">⬅ الأقسام</button>'+'<div class="card-title">🌿 خطة الورد اليومي</div>'+
    '<div style="height:10px;border-radius:8px;background:rgba(128,128,128,.18);overflow:hidden;margin:8px 0 6px">'+
      '<div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#1f6f57,#4fbf9b)"></div></div>'+
    '<div class="src-note" style="margin:0 0 10px">'+ar(done)+' من '+ar(WIRD.length)+' — سلسلة التزام '+ar(streak)+' يوم</div>'+
    WIRD.map(function(x){
      var on=!!d[x.id];
      return '<button class="btn '+(on?'':'ghost')+'" data-wird="'+x.id+'" style="width:100%;text-align:right;margin-bottom:8px;padding:12px">'+
        (on?'✓ ':'')+esc(x.t)+'</button>';
    }).join('')+
  '</div>';
  box.querySelectorAll('[data-wird]').forEach(function(b){
    b.onclick=function(){ var d=wirdData(); d[today()][b.dataset.wird]=!d[today()][b.dataset.wird]; save('zad_wird',d); renderWird(); };
  });
  box.querySelectorAll('[data-zadback]').forEach(function(b){ b.onclick=function(){ showView('home'); }; });
}
function streakDays(key){
  var all=load(key,{}), n=0, d=new Date();
  for(var i=0;i<400;i++){
    var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    var day=all[k]; if(!day) break;
    var any=false; for(var x in day){ if(day[x]){ any=true; break; } }
    if(!any) break;
    n++; d.setDate(d.getDate()-1);
  }
  return n;
}

/* ---------- إحصائياتي ---------- */
function renderStats(){
  var box=$('#zadStatsBox'); if(!box) return;
  var tasb=load('zad_tasb',{}), wird=load('zad_wird',{});
  var days=[]; var d=new Date();
  for(var i=0;i<14;i++){
    var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    var t=0; for(var x in (tasb[k]||{})) t+=tasb[k][x];
    var w=0; for(var y in (wird[k]||{})) if(wird[k][y]) w++;
    days.push({k:k,t:t,w:w,label:k.slice(8)});
    d.setDate(d.getDate()-1);
  }
  days.reverse();
  var maxT=Math.max.apply(null,days.map(function(x){return x.t}).concat([1]));
  var monthT=0, monthW=0;
  var mPrefix=today().slice(0,7);
  for(var k2 in tasb){ if(k2.indexOf(mPrefix)===0){ for(var z in tasb[k2]) monthT+=tasb[k2][z]; } }
  for(var k3 in wird){ if(k3.indexOf(mPrefix)===0){ for(var z2 in wird[k3]) if(wird[k3][z2]) monthW++; } }
  box.innerHTML='<div class="card">'+
    '<button class="btn ghost" data-zadback="1" style="width:auto;margin-bottom:8px">⬅ الأقسام</button>'+'<div class="card-title">📊 إحصائياتي</div>'+
    '<div style="display:flex;gap:10px;margin:10px 0">'+
      '<div style="flex:1;text-align:center;padding:10px;border-radius:12px;background:rgba(31,111,87,.12)"><div style="font-size:22px;font-weight:800">'+ar(monthT)+'</div><div class="src-note" style="margin:0">تسبيح هذا الشهر</div></div>'+
      '<div style="flex:1;text-align:center;padding:10px;border-radius:12px;background:rgba(192,139,44,.14)"><div style="font-size:22px;font-weight:800">'+ar(monthW)+'</div><div class="src-note" style="margin:0">ورد منجز</div></div>'+
    '</div>'+
    '<div class="src-note" style="margin:12px 0 6px">آخر ١٤ يومًا</div>'+
    '<div style="display:flex;align-items:flex-end;gap:4px;height:90px">'+
      days.map(function(x){ var h=Math.round(x.t/maxT*84)+3;
        return '<div style="flex:1;text-align:center"><div style="height:'+h+'px;background:linear-gradient(180deg,#4fbf9b,#1f6f57);border-radius:5px 5px 0 0"></div><div style="font-size:9px;opacity:.6;margin-top:2px">'+x.label+'</div></div>';
      }).join('')+
    '</div>'+
    '<div class="src-note" style="margin-top:12px">سلسلة الورد: '+ar(streakDays('zad_wird'))+' يوم متتابع.</div>'+
  '</div>';
}

/* ---------- حجم الخط ---------- */
function applyFont(){
  var f=load('zad_font',1);
  document.documentElement.style.setProperty('--zscale',f);
  document.body.style.fontSize=(16*f)+'px';
}
function fontStep(dir){
  var f=load('zad_font',1);
  f=Math.min(1.6,Math.max(.85,+(f+dir*0.1).toFixed(2)));
  save('zad_font',f); applyFont();
}

/* ---------- الأزرار والتنقل ---------- */
function injectHome(){
  var grid=document.getElementById('cats'); if(!grid||document.getElementById('zadTools')) return;
  var wrap=document.createElement('div'); wrap.id='zadTools';
  wrap.innerHTML='<div class="grid" style="margin-top:12px">'+
    '<button class="ccard" data-zad="counter" style="--c:#1f6f57"><span style="font-size:22px">📿</span><b>عدّاد التسبيح</b><small>هدف يومي</small></button>'+
    '<button class="ccard" data-zad="wird" style="--c:#c08b2c"><span style="font-size:22px">🌿</span><b>خطة الورد</b><small>متابعة يومية</small></button>'+
    '<button class="ccard" data-zad="stats" style="--c:#2f7d63"><span style="font-size:22px">📊</span><b>إحصائياتي</b><small>هذا الشهر</small></button>'+
    '</div>';
  grid.parentNode.insertBefore(wrap, grid.nextSibling);
  wrap.querySelectorAll('[data-zad]').forEach(function(b){
    b.onclick=function(){ showView('zad-'+b.dataset.zad); renderAll(); };
  });
  // أزرار حجم الخط جنب زر الوضع الليلي
  if(!document.getElementById('zadFontBtns')){
    var host=document.querySelector('.hstats')||document.querySelector('.top');
    if(host){
      var fb=document.createElement('div'); fb.id='zadFontBtns'; fb.style.cssText='display:flex;gap:4px';
      fb.innerHTML='<button class="icon-btn" id="zadFontMinus" title="تصغير الخط">A−</button><button class="icon-btn" id="zadFontPlus" title="تكبير الخط">A+</button>';
      host.appendChild(fb);
      document.getElementById('zadFontMinus').onclick=function(){ fontStep(-1); };
      document.getElementById('zadFontPlus').onclick=function(){ fontStep(1); };
    }
  }
}
function renderAll(){ renderCounter(); renderWird(); renderStats(); }

function showView(v){
  var vs=document.querySelectorAll('.view');
  for(var i=0;i<vs.length;i++) vs[i].classList.remove('active');
  var t=document.getElementById('view-'+v); if(t) t.classList.add('active');
  var tabs=document.querySelectorAll('.tab');
  for(var j=0;j<tabs.length;j++) tabs[j].classList.toggle('active', tabs[j].dataset.v===v);
  window.scrollTo(0,0);
}
window.ZADshow=showView;
document.addEventListener('DOMContentLoaded',function(){ applyFont(); injectHome(); renderAll(); });
if(document.readyState!=='loading'){ applyFont(); injectHome(); renderAll(); }
window.ZAD={renderAll,fontStep};
})();
