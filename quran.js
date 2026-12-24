/* v218 — المصحف الشريف: نص عثماني (تنزيل) + صوت ٨ قرّاء + تحميل للسور */
(function(){
  var Q=null, R=null, rec=0, sty=0, curSurah=1, loading=false;
  function $(id){return document.getElementById(id)}
  function sv(v){
    var vs=document.querySelectorAll('.view');
    for(var i=0;i<vs.length;i++) vs[i].classList.toggle('active', vs[i].id==='view-'+v);
    var want=(v==='settings')?'more':v;
    var tb=document.querySelectorAll('.tab');
    for(var j=0;j<tb.length;j++) tb[j].classList.toggle('active', tb[j].dataset.v===want);
    window.scrollTo(0,0);
  }
  function pad(n){return ('00'+n).slice(-3)}
  function idx(n){var i=0;for(var k=0;k<n-1;k++)i+=Q.surahs[k].ayahs;return i}
  function recObj(){return R[rec]}
  function srv(){var r=R[rec];var st=r.styles[sty]||r.styles[0];return st.server}
  function styleLabel(){var r=R[rec];var st=r.styles[sty]||r.styles[0];return r.name+' — '+st.label}

  function ensure(cb){
    if(Q&&R){cb();return}
    if(window.__QURAN&&window.__RECITERS){
      Q=window.__QURAN; R=window.__RECITERS.reciters;
      $('qSrc').textContent='النص: '+Q.source+' — السور ١١٤ والآيات '+Q.ayahs.length+'، والصوت من mp3quran.net (تحققنا من سور ١ و٣٦ و١١٤ لكل قارئ).';
      renderReciters(); renderList(); cb(); return;
    }
    $('quranList').innerHTML='<div class="note">تعذر تحميل بيانات المصحف.</div>';
  }

  function renderReciters(){
    var h='', lastG='';
    for(var i=0;i<R.length;i++){
      if(R[i].group!==lastG){ lastG=R[i].group; h+='<div class="qgroup">'+lastG+'</div>'; }
      h+='<button class="rbtn qrec'+(i===rec?' on':'')+'" data-r="'+i+'">'+R[i].name+(R[i].styles.length>1?' <b>'+R[i].styles.length+' روايات</b>':' <b>'+R[i].styles[0].label+'</b>')+'</button>';
    }
    $('qReciters').innerHTML=h;
    Array.prototype.forEach.call($('qReciters').querySelectorAll('.qrec'),function(b){
      b.onclick=function(){ rec=parseInt(b.dataset.r,10); sty=0; renderReciters(); renderStyles(); };
    });
    renderStyles();
  }

  function renderStyles(){
    var box=$('qStyles'); if(!box) return;
    var r=R[rec];
    if(!r || r.styles.length<2){ box.innerHTML=''; return; }
    var h='<span class="qlab">الرواية:</span>';
    for(var i=0;i<r.styles.length;i++){
      h+='<button class="chip qsty'+(i===sty?' on':'')+'" data-s="'+i+'">'+r.styles[i].label+'</button>';
    }
    box.innerHTML=h;
    Array.prototype.forEach.call(box.querySelectorAll('.qsty'),function(b){
      b.onclick=function(){ sty=parseInt(b.dataset.s,10); renderStyles(); };
    });
  }

  function renderList(){
    var h='';
    for(var i=0;i<Q.surahs.length;i++){
      var s=Q.surahs[i];
      h+='<button class="qs" data-s="'+s.n+'"><span class="qsn">'+s.n+'</span><span class="qst">'+s.name+'</span><span class="qsa">'+s.ayahs+' آية</span></button>';
    }
    $('quranList').innerHTML=h;
    Array.prototype.forEach.call($('quranList').querySelectorAll('.qs'),function(b){
      b.onclick=function(){ openSurah(parseInt(b.dataset.s,10)); };
    });
  }

  function openSurah(n){
    curSurah=n;
    var s=Q.surahs[n-1], start=idx(n), h='';
    for(var k=0;k<s.ayahs;k++){
      h+='<div class="qay"><span class="qayn">'+(k+1)+'</span><span class="qayt">'+Q.ayahs[start+k]+'</span></div>';
    }
    $('sTitle').textContent=s.name+' — '+s.ayahs+' آية';
    $('sBody').innerHTML=h;
    $('sPlay').textContent='▶ تشغيل: '+s.name;
    sv('surah');
    window.scrollTo(0,0);
  }

  function url(n){ return srv()+pad(n)+'.mp3' }
  function fileName(n){ return 'quran-'+pad(n)+'-'+recObj().name.replace(/[^\u0621-\u064A0-9a-zA-Z]+/g,'-')+'-'+(recObj().styles[sty]||recObj().styles[0]).label+'.mp3' }

  function saveBlob(name,blob,btn){
    var fr=new FileReader();
    fr.onload=function(){
      try{ var b64=String(fr.result).split(',')[1]; window.Android.saveFileB64(name,b64,'audio/mpeg'); }
      catch(e){ alert('تعذر الحفظ على الجهاز'); }
      if(btn){btn.disabled=false;btn.textContent=btn.dataset.t||btn.textContent}
    };
    fr.readAsDataURL(blob);
  }

  function download(n,btn){
    if(btn){btn.dataset.t=btn.textContent; btn.disabled=true; btn.textContent='... جاري التحميل'}
    fetch(url(n)).then(function(r){ if(!r.ok) throw new Error('http'); return r.blob(); })
      .then(function(b){ saveBlob(fileName(n),b,btn); })
      .catch(function(){ if(btn){btn.disabled=false;btn.textContent=btn.dataset.t||btn.textContent} alert('تعذر تحميل الصوت — تحقق من الاتصال'); });
  }

  function downloadAll(btn){
    if(!confirm('تحميل المصحف كاملًا بصوت '+recObj().name+'؟ الحجم كبير (قد يتجاوز ٢٠٠ ميجا) ويحتاج وقتًا واتصالًا جيدًا.'))return;
    var n=1; btn.disabled=true;
    function next(){
      if(n>114){ btn.disabled=false; btn.textContent=btn.dataset.t||'⬇ المصحف كامل'; alert('تم تحميل المصحف كاملًا'); return; }
      btn.textContent='تحميل '+n+' / ١١٤';
      fetch(url(n)).then(function(r){return r.blob()}).then(function(b){
        saveBlob(fileName(n),b,null); n++; setTimeout(next,400);
      }).catch(function(){ btn.disabled=false; btn.textContent=btn.dataset.t||'⬇ المصحف كامل'; alert('توقف التحميل عند السورة '+n); });
    }
    next();
  }


  function bindNav(){
    var q=$('navQuran'); if(q) q.onclick=function(){ window.quranOpen(); };
    var a=$('navAdhkar'); if(a) a.onclick=function(){ try{renderHome()}catch(e){} sv('cats'); };
    var b=$('navAbt'); if(b) b.onclick=function(){ sv('abtahel'); };
    var w=$('navWall'); if(w) w.onclick=function(){ if(window.__openWall){window.__openWall()} else {sv('wall')} };
    var m=$('navMore'); if(m) m.onclick=function(){ sv('more'); };
    var lg=document.querySelector('#view-home .zad-home img, #view-home .zad-home');
    if(lg){ lg.style.cursor='pointer'; lg.onclick=function(){ try{renderHome()}catch(e){} sv('home'); }; }
    var titles=document.querySelectorAll('.storybar .stitle');
    for(var i=0;i<titles.length;i++){ titles[i].style.cursor='pointer'; titles[i].title='الرئيسية'; titles[i].onclick=function(){ sv('home'); }; }
  }
  window.quranOpen=function(){ sv('quran'); ensure(function(){}); };

  document.addEventListener('DOMContentLoaded',function(){
    var oq=$('openQuran'); if(oq) oq.onclick=function(){ window.quranOpen(); };
    var qb=$('qBack'); if(qb) qb.onclick=function(){ sv('library'); };
    var sb=$('sBack'); if(sb) sb.onclick=function(){ sv('quran'); };
    var pl=$('sPlay'); if(pl) pl.onclick=function(){ var a=window.__qa||(window.__qa=new Audio()); a.src=url(curSurah); a.play().catch(function(){alert('تعذر التشغيل — تحقق من الاتصال')}); };
    var dl=$('sDl'); if(dl) dl.onclick=function(){ download(curSurah,dl); };
    var al=$('sAll'); if(al) al.onclick=function(){ downloadAll(al); };
    var pv=$('sPrev'); if(pv) pv.onclick=function(){ if(curSurah>1) openSurah(curSurah-1); };
    var nx=$('sNext'); if(nx) nx.onclick=function(){ if(curSurah<114) openSurah(curSurah+1); };
    bindNav();
    var st=$('openSettings'); if(st) st.onclick=function(){ sv('settings'); };
  });
})();
