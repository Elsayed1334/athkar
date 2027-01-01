/* إمساكية رمضان ١٤٤٨ — تحميل صورة بأكثر من شكل
   مصدر المواقيت: Aladhan (طريقة أم القرى). ملف مشترك بين نور الله وزاد الذاكرين. */
(function(){
"use strict";
var CFG = window.IMS_DL_CFG || {};
var ACCENT = CFG.accent || '#d4af37';
var APP = CFG.appName || 'نور الله';
var SITE = CFG.site || '';
var SHOW_LIST = CFG.list !== false;

var CITIES = [
 {n:'بريدة',lat:26.326,lon:43.975},
 {n:'الرياض',lat:24.7136,lon:46.6753},
 {n:'جدة',lat:21.4858,lon:39.1925},
 {n:'مكة المكرمة',lat:21.3891,lon:39.8579},
 {n:'المدينة المنورة',lat:24.5247,lon:39.5692},
 {n:'الدمام',lat:26.4207,lon:50.0888},
 {n:'حائل',lat:27.5219,lon:41.6907},
 {n:'أبها',lat:18.2164,lon:42.5053},
 {n:'الطائف',lat:21.2703,lon:40.4158},
 {n:'القاهرة',lat:30.0444,lon:31.2357},
 {n:'الإسكندرية',lat:31.2001,lon:29.9187},
 {n:'المنصورة',lat:31.0409,lon:31.3785}
];
var DESIGNS = [['classic','كلاسيكي'],['lantern','فوانيس'],['kaaba','الكعبة'],['nabawi','المسجد النبوي'],['geo','هندسي'],['night','ليلي'],['gold','ذهبي'],['day','بطاقة اليوم']];
var PHOTOS = {kaaba:'imsakiya/kaaba.jpg', nabawi:'imsakiya/nabawi.jpg'};
var CREDIT = {kaaba:'صورة الكعبة: Shahin Olakara — CC BY 2.0 — ويكيميديا كومنز', nabawi:'صورة المسجد النبوي: Bjelica — CC0 — ويكيميديا كومنز'};
var ANCHOR = {kaaba:0.92, nabawi:0.60};
var IMGS = {};
var PAL = {
 classic:{bg:'#fbf8f1',head:'#0f3d2e',accent:'#a8842a',text:'#1d2b24',alt:'rgba(15,61,46,.055)',line:'rgba(15,61,46,.16)',htext:'#f7efd8'},
 geo:{bg:'#0f3d2e',head:'#0a2c21',accent:'#d4af37',text:'#f2ead2',alt:'rgba(212,175,55,.09)',line:'rgba(212,175,55,.26)',htext:'#f7efd8'},
 night:{bg:'#0a1430',head:'#060c1d',accent:'#e2c76d',text:'#e9e3d1',alt:'rgba(255,255,255,.05)',line:'rgba(226,199,109,.22)',htext:'#f2ecd9'},
 gold:{bg:'#fdf7e6',head:'#6f5210',accent:'#b8912f',text:'#3a2d0c',alt:'rgba(184,145,47,.10)',line:'rgba(111,82,16,.22)',htext:'#fdf7e6'},
 lantern:{bg:'#07120e',head:'#0c2a21',accent:'#e8c86a',text:'#efe7d2',alt:'rgba(232,200,106,.08)',line:'rgba(232,200,106,.20)',htext:'#f7efd8'},
 kaaba:{bg:'#fbf8f1',head:'#0f3d2e',accent:'#a8842a',text:'#1d2b24',alt:'rgba(15,61,46,.055)',line:'rgba(15,61,46,.16)',htext:'#f7efd8'},
 nabawi:{bg:'#f6f9f7',head:'#0c3a30',accent:'#9c7c22',text:'#182b25',alt:'rgba(12,58,48,.055)',line:'rgba(12,58,48,.16)',htext:'#f7efd8'}
};
var FONT = 'Cairo, Tajawal, system-ui, sans-serif';
var store = {
 get:function(k,d){ try{ var v=localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },
 set:function(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
var state = {
 host:null, city:null, days:null, design:store.get('imsdl_design','classic'),
 err:'', loading:false, mounted:false
};
css();
state.city = CITIES.filter(function(c){ return c.n===store.get('imsdl_city',''); })[0] || CITIES[0];

function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function $(id){ return document.getElementById(id); }
function pad(n){ return n<10?'0'+n:''+n; }
function clean(x){ return String(x||'').split(' ')[0]; }
var WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function wdOf(g){ try{ var t=new Date(+g.year,(+g.month.number)-1,+g.day,12,0,0); return isNaN(t.getTime())?'':WD[t.getDay()]; }catch(e){ return ''; } }
function arNum(n){ var m='٠١٢٣٤٥٦٧٨٩'; return String(n).replace(/[0-9]/g,function(d){ return m.charAt(+d); }); }

/* ---------- ستايل ---------- */
function css(){
 if($('imsdlStyle')) return;
 var s=document.createElement('style'); s.id='imsdlStyle';
 s.textContent =
 '.idl{margin:0 0 14px}'+
 '.idl-t{font-weight:800;font-size:16px;margin-bottom:4px;color:'+ACCENT+'}'+
 '.idl-s{font-size:12.5px;line-height:1.8;opacity:.8;margin-bottom:10px}'+
 '.idl-row{display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap}'+
 '.idl-sel{flex:1;min-width:150px;min-height:44px;border-radius:12px;border:1px solid '+ACCENT+'66;background:rgba(0,0,0,.25);color:inherit;font-family:inherit;font-size:14px;padding:0 12px}'+
 '.idl-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}'+
 '.idl-chip{white-space:nowrap;border:1px solid '+ACCENT+'55;background:rgba(255,255,255,.05);color:inherit;border-radius:999px;padding:8px 13px;font-size:13px;font-family:inherit;min-height:40px;cursor:pointer}'+
 '.idl-chip.on{background:'+ACCENT+';color:#10261c;font-weight:800;border-color:'+ACCENT+'}'+
 '.idl-wrap{width:100%;overflow:hidden;border-radius:14px;border:1px solid '+ACCENT+'44;background:rgba(0,0,0,.15);margin-bottom:10px}'+
 '.idl-wrap canvas{display:block;width:100%!important;max-width:100%!important;height:auto!important;min-width:0}'+
 '.idl-btn{display:block;width:100%;min-height:48px;border:0;border-radius:12px;background:'+ACCENT+';color:#10261c;font-weight:800;font-size:15px;font-family:inherit;margin-bottom:8px;cursor:pointer}'+
 '.idl-btn2{display:block;width:100%;min-height:44px;border:1px solid '+ACCENT+'66;border-radius:12px;background:transparent;color:inherit;font-size:13.5px;font-family:inherit;margin-bottom:8px;cursor:pointer}'+
 '.idl-note{font-size:12.5px;line-height:1.8;opacity:.85;min-height:18px;margin-bottom:8px}'+
 '.idl-prev{display:none;margin:6px 0 10px}'+
 '.idl-prev.on{display:block}'+
 '.idl-prev img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid '+ACCENT+'55}'+
 '.idl-prev .h{font-size:12px;opacity:.8;margin:6px 0 0;line-height:1.7}'+
 '.idl-list{margin-top:6px}'+
 '.idl-day{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:12px;background:rgba(0,0,0,.22);margin-bottom:6px}'+
 '.idl-day-h{min-width:96px}'+
 '.idl-day-h b{display:block;font-size:14px;color:'+ACCENT+'}'+
 '.idl-day-h span{display:block;font-size:11px;opacity:.7}'+
 '.idl-ts{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;flex:1}'+
 '.idl-t1{text-align:center;background:rgba(255,255,255,.05);border-radius:8px;padding:3px 2px}'+
 '.idl-t1 i{display:block;font-style:normal;font-size:9.5px;opacity:.65}'+
 '.idl-t1 b{display:block;font-size:12.5px;font-variant-numeric:tabular-nums}'+
 '.idl-t1.k b{color:'+ACCENT+'}'+
 '@media(max-width:359px){.idl-t1 i{font-size:9px}.idl-t1 b{font-size:11.5px}.idl-day-h{min-width:84px}}';
 document.head.appendChild(s);
}

/* ---------- المواقيت ---------- */
function cacheKey(c){ return 'imsdl_cal_'+c.n; }
function loadDays(c){
 var hit=store.get(cacheKey(c),null);
 if(hit && hit.t && (Date.now()-hit.t)<30*24*3600e3 && hit.d && hit.d.length) return Promise.resolve(hit.d);
 var u='https://api.aladhan.com/v1/hijriCalendar/1448/9?latitude='+c.lat+'&longitude='+c.lon+'&method=4';
 return fetch(u).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }).then(function(j){
   var arr=(j.data||[]).map(function(x){
     var t=x.timings, g=x.date.gregorian;
     return {h:parseInt(x.date.hijri.day,10),
       g:pad(parseInt(g.day,10))+'/'+pad(parseInt(g.month.number,10)),
       wd: wdOf(g) || (g.weekday&&(g.weekday.ar||g.weekday.en))||'',
       imsak:clean(t.Imsak), fajr:clean(t.Fajr), sunrise:clean(t.Sunrise),
       dhuhr:clean(t.Dhuhr), asr:clean(t.Asr), maghrib:clean(t.Maghrib), isha:clean(t.Isha)};
   });
   if(!arr.length) throw new Error('empty');
   store.set(cacheKey(c),{t:Date.now(),d:arr});
   return arr;
 });
}

/* ---------- الرسم ---------- */
function frame(ctx,W,H,pal,style){
 ctx.fillStyle=pal.bg; ctx.fillRect(0,0,W,H);
 if(style==='geo'){
   ctx.strokeStyle=pal.line; ctx.lineWidth=2;
   for(var gx=40;gx<W+80;gx+=96){ for(var gy=250;gy<H;gy+=96){
     ctx.beginPath(); ctx.moveTo(gx,gy-30); ctx.lineTo(gx+30,gy); ctx.lineTo(gx,gy+30); ctx.lineTo(gx-30,gy); ctx.closePath(); ctx.stroke();
   }}
 } else if(style==='night'){
   var seed=7;
   function rnd(){ seed=(seed*9301+49297)%233280; return seed/233280; }
   ctx.fillStyle='rgba(255,255,255,.55)';
   for(var i=0;i<140;i++){ var sx=rnd()*W, sy=250+rnd()*(H-250); ctx.beginPath(); ctx.arc(sx,sy,rnd()*1.8+0.6,0,7); ctx.fill(); }
 } else if(style==='gold'){
   ctx.strokeStyle=pal.line; ctx.lineWidth=2;
   for(var k=0;k<3;k++){ ctx.strokeRect(18+k*10,18+k*10,W-36-k*20,H-36-k*20); }
   var cs=[[60,300],[W-60,300],[60,H-60],[W-60,H-60]];
   cs.forEach(function(p){ ctx.beginPath(); ctx.arc(p[0],p[1],26,0,7); ctx.stroke(); });
 } else {
   ctx.strokeStyle=pal.line; ctx.lineWidth=2; ctx.strokeRect(18,18,W-36,H-36);
   ctx.strokeRect(28,28,W-56,H-56);
 }
}
function lantern(ctx,x,y,s,color,glow){
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(glow){ var g=ctx.createRadialGradient(0,70,4,0,70,90); g.addColorStop(0,'rgba(255,214,120,.55)'); g.addColorStop(1,'rgba(255,214,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,70,90,0,7); ctx.fill(); }
 ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=3; ctx.lineCap='round';
 ctx.beginPath(); ctx.moveTo(0,-40); ctx.lineTo(0,6); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(-15,6); ctx.lineTo(15,6); ctx.lineTo(10,16); ctx.lineTo(-10,16); ctx.closePath(); ctx.fill();
 ctx.beginPath(); ctx.moveTo(-20,16); ctx.lineTo(20,16); ctx.lineTo(27,86); ctx.lineTo(-27,86); ctx.closePath(); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(-12,16); ctx.lineTo(-16,86); ctx.moveTo(12,16); ctx.lineTo(16,86); ctx.stroke();
 ctx.beginPath(); ctx.arc(0,52,15,0,7); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(-27,86); ctx.lineTo(27,86); ctx.lineTo(19,98); ctx.lineTo(-19,98); ctx.closePath(); ctx.fill();
 ctx.beginPath(); ctx.moveTo(0,98); ctx.lineTo(0,110); ctx.stroke();
 ctx.restore();
}
function photoBand(ctx,W,pal,img,bh,key){
 if(img && img.naturalWidth){
   var iw=img.naturalWidth, ih=img.naturalHeight, sc=Math.max(W/iw,bh/ih);
   var dw=iw*sc, dh=ih*sc;
   var anc=(typeof ANCHOR!=='undefined'&&ANCHOR[key])?ANCHOR[key]:0.5;
   ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,bh); ctx.clip();
   try{ ctx.filter='brightness(1.22) contrast(1.06) saturate(1.06)'; }catch(e){}
   ctx.drawImage(img,(W-dw)/2,-(dh-bh)*anc,dw,dh);
   try{ ctx.filter='none'; }catch(e){}
   ctx.restore();
   var g=ctx.createLinearGradient(0,0,0,bh);
   g.addColorStop(0,'rgba(0,0,0,.94)'); g.addColorStop(.16,'rgba(0,0,0,.88)'); g.addColorStop(.32,'rgba(0,0,0,.55)'); g.addColorStop(.52,'rgba(0,0,0,.18)'); g.addColorStop(.76,'rgba(0,0,0,.24)'); g.addColorStop(1,'rgba(0,0,0,.88)');
   ctx.fillStyle=g; ctx.fillRect(0,0,W,bh);
 } else { ctx.fillStyle=pal.head; ctx.fillRect(0,0,W,bh); }
 ctx.fillStyle=pal.accent; ctx.fillRect(0,bh-7,W,7);
}
function headArt(ctx,W,pal,style){
 ctx.fillStyle=pal.head; ctx.fillRect(0,0,W,206);
 if(style==='night'){
   ctx.fillStyle='#f7efd8'; ctx.beginPath(); ctx.arc(W-150,96,64,0,7); ctx.fill();
   ctx.fillStyle=pal.head; ctx.beginPath(); ctx.arc(W-186,74,58,0,7); ctx.fill();
   ctx.fillStyle='rgba(255,255,255,.6)';
   [[120,60],[210,120],[300,52],[380,110],[70,140],[470,70],[540,130]].forEach(function(p){ ctx.beginPath(); ctx.arc(p[0],p[1],2.6,0,7); ctx.fill(); });
 } else if(style==='geo'){
   ctx.strokeStyle=pal.accent; ctx.lineWidth=3; ctx.globalAlpha=.5;
   for(var gx=30;gx<W;gx+=70){ ctx.beginPath(); ctx.moveTo(gx,40); ctx.lineTo(gx+22,96); ctx.lineTo(gx,152); ctx.lineTo(gx-22,96); ctx.closePath(); ctx.stroke(); }
   ctx.globalAlpha=1;
 } else if(style==='gold'){
   ctx.strokeStyle=pal.accent; ctx.lineWidth=2; ctx.globalAlpha=.55;
   for(var i=0;i<2;i++){ ctx.strokeRect(40+i*10,34+i*10,W-80-i*20,138-i*20); }
   ctx.globalAlpha=1;
 } else {
   ctx.fillStyle='rgba(247,239,216,.10)'; ctx.fillRect(0,196,W,10);
 }
}
function footer(ctx,W,H,pal,style){
 var hasC=!!(typeof CREDIT!=='undefined' && CREDIT && CREDIT[style]);
 var y1=hasC?H-96:H-86, y2=hasC?H-64:H-52;
 ctx.textAlign='center'; ctx.textBaseline='alphabetic';
 ctx.fillStyle=pal.accent; ctx.font='bold 26px '+FONT;
 ctx.fillText('المواقيت من Aladhan — طريقة أم القرى', W/2, y1);
 ctx.fillStyle=pal.text; ctx.globalAlpha=.72; ctx.font='22px '+FONT;
 ctx.fillText(APP+(SITE?' · '+SITE:'')+' · تأكد من تقويم بلدك قبل الصيام', W/2, y2);
 ctx.globalAlpha=1;
}
function drawMonth(ctx,W,H,pal,style){
 var isPhoto=(style==='kaaba'||style==='nabawi');
 var bh = isPhoto ? 430 : (style==='lantern' ? 300 : 206);
 frame(ctx,W,H,pal,style);
 if(isPhoto){
   photoBand(ctx,W,pal,IMGS[style],bh,style);
   var gt=ctx.createLinearGradient(0,88,0,292);
   gt.addColorStop(0,'rgba(0,0,0,0)'); gt.addColorStop(.22,'rgba(0,0,0,.60)'); gt.addColorStop(.62,'rgba(0,0,0,.58)'); gt.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=gt; ctx.fillRect(0,88,W,204);
 } else {
   headArt(ctx,W,pal,style);
   if(style==='lantern'){
     var lc=pal.accent;
     lantern(ctx,140,150,1.0,lc,true); lantern(ctx,W-140,120,1.0,lc,true);
     lantern(ctx,60,40,0.7,lc,false);   lantern(ctx,W-60,30,0.7,lc,false);
   }
 }
 ctx.textAlign='center'; ctx.textBaseline='alphabetic';
 ctx.save(); ctx.shadowColor='rgba(0,0,0,.85)'; ctx.shadowBlur=18; ctx.fillStyle=pal.accent; ctx.font='bold '+(isPhoto?66:62)+'px '+FONT;
 ctx.fillText('إمساكية رمضان ١٤٤٨ هـ', W/2, isPhoto?170:106); ctx.restore();
 ctx.save(); ctx.shadowColor='rgba(0,0,0,.8)'; ctx.shadowBlur=12; ctx.fillStyle=isPhoto?'#f7efd8':pal.htext; ctx.font='30px '+FONT;
 ctx.fillText(state.city.n+'  ·  ١ رمضان = ٨ فبراير ٢٠٢٧  ·  المواقيت بطريقة أم القرى', W/2, isPhoto?236:164); ctx.restore();
 if(isPhoto){ ctx.strokeStyle=pal.accent; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(W/2-120,270); ctx.lineTo(W/2+120,270); ctx.stroke(); }

 var days=state.days||[];
 var m=48, top=(isPhoto?470:(style==='lantern'?326:232)), bottom=118;
 var head=['رمضان','اليوم','ميلادي','الإمساك','الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];
 var w0=[78,152,130];
 var tw=(W-2*m-w0[0]-w0[1]-w0[2])/7;
 var widths=w0.concat([tw,tw,tw,tw,tw,tw,tw]);
 var xs=[], right=W-m;
 for(var i=0;i<widths.length;i++){ xs.push(right-widths[i]); right-=widths[i]; }
 var slots=days.length+2, rh=(H-bottom-top)/slots;
 ctx.fillStyle=pal.bg; ctx.fillRect(m-10,top-10,W-2*m+20,(H-bottom-top)+20);
 var y=top;
 function put(i,rowY,txt,color,font){
   ctx.fillStyle=color; ctx.font=font; ctx.textAlign='center'; ctx.textBaseline='middle';
   ctx.fillText(txt, xs[i]+widths[i]/2, rowY+rh/2);
 }
 function headRow(){
   ctx.fillStyle=pal.head; ctx.fillRect(m,y,W-2*m,rh);
   head.forEach(function(t,i){ put(i,y,t,pal.htext,'bold '+(rh>44?25:23)+'px '+FONT); });
   y+=rh;
 }
 headRow();
 days.forEach(function(d,idx){
   if(idx===15) headRow();
   if(idx%2===1){ ctx.fillStyle=pal.alt; ctx.fillRect(m,y,W-2*m,rh); }
   ctx.strokeStyle=pal.line; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(m,y+rh); ctx.lineTo(W-m,y+rh); ctx.stroke();
   var vals=[arNum(d.h),d.wd,d.g,d.imsak,d.fajr,d.sunrise,d.dhuhr,d.asr,d.maghrib,d.isha];
   vals.forEach(function(v,i){
     var strong=(i===0||i===8);
     put(i,y,String(v), strong?pal.accent:pal.text, (strong?'bold ':'')+(rh>44?25:23)+'px '+FONT);
   });
   y+=rh;
 });
 ctx.strokeStyle=pal.accent; ctx.lineWidth=2; ctx.strokeRect(m,top,W-2*m,y-top);
 footer(ctx,W,H,pal,style);
 if(CREDIT[style]){
   ctx.textAlign='center'; ctx.globalAlpha=.75; ctx.fillStyle=pal.text;
   var fs=18, txt=CREDIT[style];
   do{ ctx.font=fs+'px '+FONT; if(ctx.measureText(txt).width<=W-120) break; fs--; }while(fs>11);
   ctx.fillText(txt, W/2, H-30); ctx.globalAlpha=1;
 }
}
function drawDay(ctx,W,H,pal,style,d){
 frame(ctx,W,H,pal,style);
 ctx.fillStyle=pal.head; ctx.fillRect(0,0,W,250);
 if(style==='night'){
   ctx.fillStyle='#f7efd8'; ctx.beginPath(); ctx.arc(W-170,120,80,0,7); ctx.fill();
   ctx.fillStyle=pal.head; ctx.beginPath(); ctx.arc(W-214,94,72,0,7); ctx.fill();
 }
 ctx.textAlign='center'; ctx.textBaseline='alphabetic';
 ctx.fillStyle=pal.accent; ctx.font='bold 58px '+FONT;
 ctx.fillText('إمساكية رمضان ١٤٤٨', W/2, 112);
 ctx.fillStyle=pal.htext; ctx.font='36px '+FONT;
 ctx.fillText(state.city.n+' · '+d.wd+' · '+d.g, W/2, 186);
 var rows=[['الإمساك',d.imsak],['الفجر',d.fajr],['الشروق',d.sunrise],['الظهر',d.dhuhr],['العصر',d.asr],['المغرب',d.maghrib],['العشاء',d.isha]];
 ctx.fillStyle=pal.accent; ctx.font='bold 130px '+FONT;
 ctx.fillText(arNum(d.h)+' رمضان', W/2, 400);
 rows.forEach(function(r,i){
   var yy=520+i*106;
   ctx.fillStyle=pal.alt; ctx.fillRect(100,yy-60,W-200,88);
   ctx.textAlign='right'; ctx.fillStyle=pal.text; ctx.font='44px '+FONT;
   ctx.fillText(r[0], W-140, yy);
   ctx.textAlign='left'; ctx.fillStyle=(r[0]==='المغرب'||r[0]==='الإمساك')?pal.accent:pal.text;
   ctx.font='bold 54px '+FONT; ctx.fillText(r[1], 140, yy);
 });
 footer(ctx,W,H,pal,style);
}
function todayIndex(){
 if(!state.days) return 0;
 var now=new Date();
 for(var i=0;i<state.days.length;i++){
   var p=state.days[i].g.split('/');
   if(parseInt(p[0],10)===now.getDate() && parseInt(p[1],10)===(now.getMonth()+1)) return i;
 }
 return 0;
}
function ensureImg(style){
 var src=PHOTOS[style]; if(!src) return null;
 if(!IMGS[style]){
   var im=new Image(); im.onload=function(){ draw(); }; im.src=src; IMGS[style]=im;
 }
 return IMGS[style];
}
function draw(){
 var c=$('imsDlCanvas'); if(!c||!state.days) return;
 var d=state.days[todayIndex()];
 var ctx=c.getContext('2d');
 ensureImg(state.design);
 if(state.design==='day'){ c.width=1080; c.height=1350; drawDay(ctx,c.width,c.height,PAL.classic,'classic',d); }
 else { c.width=1240; c.height=1754; drawMonth(ctx,c.width,c.height,PAL[state.design]||PAL.classic,state.design); }
}

/* ---------- التحميل ---------- */
function note(t){ var n=$('imsDlNote'); if(n) n.textContent=t; }
function showPreview(blob,name){
 var box=$('imsDlPrev'); if(!box) return;
 var url=URL.createObjectURL(blob);
 box.className='idl-prev on';
 box.innerHTML='<img alt="إمساكية رمضان" src="'+url+'"><div class="h">لو مفيش تنزيل تلقائي: اضغط على الصورة مطولًا واختار «حفظ الصورة».</div>';
 box.setAttribute('data-name',name);
}
function fileName(){
 return 'imsakiya-ramadan-1448-'+(state.design==='day'?('day-'+state.days[todayIndex()].h):state.design)+'.png';
}
function nativeSave(c,name){
 try{
   if(window.NourApp && typeof window.NourApp.saveImage==='function'){
     var b64=c.toDataURL('image/png').split(',')[1];
     var r=window.NourApp.saveImage(b64,name);
     note((r&&String(r).indexOf('ok')===0) ? 'اتحفظت الصورة في معرض الصور (ألبوم NourAllah).' : ('مقدرناش نحفظ الصورة: '+r));
     return true;
   }
 }catch(e){}
 return false;
}
function save(){
 var c=$('imsDlCanvas'); if(!c||!state.days){ note('الإمساكية لسه بتتحمّل — استنى ثانية.'); return; }
 var name=fileName();
 if(nativeSave(c,name)) return;
 function viaAnchor(blob){
   try{
     var url=URL.createObjectURL(blob);
     var a=document.createElement('a'); a.href=url; a.download=name; a.rel='noopener';
     document.body.appendChild(a); a.click(); a.remove();
     setTimeout(function(){ URL.revokeObjectURL(url); },60000);
     note('تم تنزيل الصورة كاملة — تلاقيها في «التنزيلات» أو في الصور.');
   }catch(e){ note('مقدرناش ننزّل تلقائي — اضغط على الصورة تحت مطولًا واحفظها.'); }
   showPreview(blob,name);
 }
 if(c.toBlob){
   c.toBlob(function(blob){
     if(!blob){ var u=c.toDataURL('image/png'); var b=null; try{ b=u; }catch(e){} note('الصورة اتجهزت — اضغط عليها مطولًا واحفظها.'); if(b){ var box=$('imsDlPrev'); if(box){ box.className='idl-prev on'; box.innerHTML='<img alt="إمساكية رمضان" src="'+b+'"><div class="h">اضغط على الصورة مطولًا واختار «حفظ الصورة».</div>'; } } return; }
     var file=null; try{ file=new File([blob],name,{type:'image/png'}); }catch(e){}
     if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
       navigator.share({files:[file],title:'إمساكية رمضان ١٤٤٨'}).then(function(){
         note('اختار «حفظ الصورة» من نافذة المشاركة.');
       }).catch(function(){
         viaAnchor(blob);
       });
       showPreview(blob,name);
       return;
     }
     viaAnchor(blob);
   },'image/png');
 } else {
   var url=c.toDataURL('image/png');
   try{ var a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); }catch(e){}
   note('تم تجهيز الصورة — اضغط عليها مطولًا لو مش نزلت.');
 }
}
function printIt(){
 var c=$('imsDlCanvas'); if(!c||!state.days) return;
 var prev=state.design; if(prev==='day'){ state.design='classic'; draw(); }
 var url=c.toDataURL('image/png');
 state.design=prev;
 var w=window.open('','_blank');
 if(!w){ note('المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة.'); return; }
 w.document.write('<!doctype html><html dir="rtl"><title>إمساكية رمضان ١٤٤٨</title><style>@page{size:A4;margin:6mm}body{margin:0;background:#fff}img{width:100%;height:auto;display:block}</style><img src="'+url+'" onload="setTimeout(function(){window.print()},400)">');
 w.document.close();
 if(prev==='day') setTimeout(draw,80);
}

/* ---------- الواجهة ---------- */
function listHTML(){
 if(!state.days) return '';
 return '<div class="idl-list">'+state.days.map(function(d){
   var cells=[['الإمساك',d.imsak],['الفجر',d.fajr],['الشروق',d.sunrise],['الظهر',d.dhuhr],['العصر',d.asr],['المغرب',d.maghrib],['العشاء',d.isha]];
   return '<div class="idl-day"><div class="idl-day-h"><b>'+arNum(d.h)+' رمضان</b><span>'+esc(d.wd)+' · '+esc(d.g)+'</span></div>'+
     '<div class="idl-ts">'+cells.map(function(c){
       var key=(c[0]==='الإمساك'||c[0]==='المغرب')?' k':'';
       return '<div class="idl-t1'+key+'"><i>'+c[0]+'</i><b>'+esc(c[1])+'</b></div>';
     }).join('')+'</div></div>';
 }).join('')+'</div>';
}
function shell(){
 var h=state.host; if(!h) return;
 h.innerHTML=
  '<div class="idl">'+
   '<div class="idl-t">تحميل الإمساكية صورة</div>'+
   '<div class="idl-s">اختار المدينة والشكل، واضغط «حمّل الصورة» — الصورة بتنزل كاملة (كل الشهر في صورة واحدة) من غير ما تتقطع.</div>'+
   '<div class="idl-row"><select class="idl-sel" id="imsDlCity" aria-label="اختر المدينة">'+
     CITIES.map(function(c){ return '<option value="'+esc(c.n)+'"'+(c.n===state.city.n?' selected':'')+'>'+esc(c.n)+'</option>'; }).join('')+
   '</select></div>'+
   '<div class="idl-chips" id="imsDlChips">'+DESIGNS.map(function(x){
     return '<button type="button" class="idl-chip'+(state.design===x[0]?' on':'')+'" data-d="'+x[0]+'">'+x[1]+'</button>';
   }).join('')+'</div>'+
   '<div class="idl-wrap"><canvas id="imsDlCanvas" width="1240" height="1754"></canvas></div>'+
   '<button type="button" class="idl-btn" id="imsDlBtn">حمّل الصورة</button>'+
   '<button type="button" class="idl-btn2" id="imsDlPrint">اطبع أو احفظ PDF (A4)</button>'+
   '<div class="idl-note" id="imsDlNote">'+(state.loading?'بنجهز الإمساكية…':(state.err||''))+'</div>'+
   '<div class="idl-prev" id="imsDlPrev"></div>'+
   (SHOW_LIST?'<div id="imsDlList"></div>':'')+
  '</div>';
 $('imsDlCity').onchange=function(){ setCity(this.value); };
 Array.prototype.forEach.call(h.querySelectorAll('#imsDlChips .idl-chip'),function(b){
   b.onclick=function(){
     state.design=b.getAttribute('data-d'); store.set('imsdl_design',state.design);
     Array.prototype.forEach.call(h.querySelectorAll('#imsDlChips .idl-chip'),function(x){ x.className='idl-chip'+(x===b?' on':''); });
     var p=$('imsDlPrev'); if(p){ p.className='idl-prev'; p.innerHTML=''; }
     note(''); draw();
   };
 });
 $('imsDlBtn').onclick=save;
 $('imsDlPrint').onclick=printIt;
}
function setCity(name){
 var c=CITIES.filter(function(x){ return x.n===name; })[0]; if(!c) return;
 state.city=c; store.set('imsdl_city',c.n); state.days=null; state.err=''; state.loading=true;
 note('بنجهز الإمساكية…');
 var box=$('imsDlPrev'); if(box){ box.className='idl-prev'; box.innerHTML=''; }
 if(SHOW_LIST){ var l=$('imsDlList'); if(l) l.innerHTML='<div class="idl-note">بنجهز الإمساكية…</div>'; }
 loadDays(c).then(function(arr){
   state.days=arr; state.loading=false; state.err='';
   draw(); note('');
   if(SHOW_LIST){ var l2=$('imsDlList'); if(l2) l2.innerHTML=listHTML(); }
 }).catch(function(){
   state.loading=false; state.err='تعذر جلب المواقيت (محتاج نت) — جرّب تاني بعد شوية.';
   note(state.err);
   if(SHOW_LIST){ var l3=$('imsDlList'); if(l3) l3.innerHTML=''; }
 });
}
function mount(host){
 if(typeof host==='string') host=document.querySelector(host);
 if(!host) return;
 css();
 state.host=host;
 shell();
 var go=function(){ setCity(state.city.n); };
 if(document.fonts && document.fonts.ready){ document.fonts.ready.then(go); } else go();
}
window.ImsakiyaDL={ mount:mount, state:state, css:css };
})();
