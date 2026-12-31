/* v218 — المصحف الشريف: نص عثماني (تنزيل) + صوت ٨ قرّاء + تحميل للسور */
(function(){
  var Q=null, R=null, rec=0, sty=0, curSurah=1, loading=false;
  var MS={mode:'list',theme:'day',fs:100};
  var AUTO=(localStorage.getItem('zad-auto')!=='0');
  var curVar={sh:-1,cl:-1};
  function paintAuto(){
    var b=$('qpAuto'); if(!b) return;
    b.textContent = AUTO ? 'التشغيل المتواصل: يعمل (اضغط للإيقاف)' : 'التشغيل المتواصل: متوقف (اضغط للتشغيل)';
    b.classList.toggle('on',AUTO);
  }
  /* مشغّل التلاوات المتنوعة: شريط ظاهر باسم الشيخ والعنوان + سابق/تالي + إغلاق + بث مباشر */
  var varTimer=null;
  function varBar(){
    var b=document.getElementById('varPlayer');
    if(b) return b;
    b=document.createElement('div'); b.id='varPlayer'; b.className='vplayer';
    b.innerHTML='<button class="vpv" aria-label="السابق">‹</button>'
      +'<div class="vpmeta"><b id="vpName">—</b><span id="vpTitle">—</span></div>'
      +'<button class="vpn" aria-label="التالي">›</button>'
      +'<button class="vpx" aria-label="إغلاق">✕</button>';
    document.body.appendChild(b);
    b.querySelector('.vpv').onclick=function(){ if(curVar && curVar.cl>0) playVarietyClip(curVar.sh,curVar.cl-1); else if(curVar && curVar.sh>0){ var V=window.__VARIETY; var p=V.sheikhs[curVar.sh-1]; playVarietyClip(curVar.sh-1,p.clips.length-1); } };
    b.querySelector('.vpn').onclick=function(){ var V=window.__VARIETY; if(!curVar||!V) return; if(this.textContent==='↻'){ playVarietyClip(curVar.sh,curVar.cl); return; } var sh=V.sheikhs[curVar.sh]; if(curVar.cl+1<sh.clips.length) playVarietyClip(curVar.sh,curVar.cl+1); else if(curVar.sh+1<V.sheikhs.length) playVarietyClip(curVar.sh+1,0); };
    b.querySelector('.vpx').onclick=function(){ stopVariety(); };
    return b;
  }
  function stopVariety(){
    if(varTimer){ clearTimeout(varTimer); varTimer=null; }
    var a=window.__qva; if(a){ try{a.pause();}catch(e){} }
    var b=document.getElementById('varPlayer'); if(b) b.classList.remove('on');
    Array.prototype.forEach.call(document.querySelectorAll('#qVarietyClips .qclip'),function(x){ x.classList.remove('on'); });
  }
  function varFail(msg){
    var b=document.getElementById('varPlayer'); if(!b) return;
    var t=b.querySelector('#vpTitle'); if(t) t.textContent=msg||'تعذر التشغيل — جرّب تاني';
    var nx=b.querySelector('.vpn'); if(nx) nx.textContent='↻';
  }
  function playVarietyClip(sh,cl){
    var V=window.__VARIETY; if(!V||!V.sheikhs[sh]) return;
    var clip=V.sheikhs[sh].clips[cl]; if(!clip) return;
    curVar={sh:sh,cl:cl};
    var b=varBar(); b.classList.add('on');
    var n=b.querySelector('#vpName'), t=b.querySelector('#vpTitle'), nx=b.querySelector('.vpn');
    if(n) n.textContent=V.sheikhs[sh].name||'';
    if(t) t.textContent=clip.t||'';
    if(nx) nx.textContent='›';
    Array.prototype.forEach.call(document.querySelectorAll('#qVarietyClips .qclip'),function(x){ x.classList.remove('on'); });
    var rows=document.querySelectorAll('#qVarietyClips .qclip');
    for(var i=0;i<rows.length;i++){ var pb=rows[i].querySelector('.qplay'); if(pb && +pb.dataset.sh===sh && +pb.dataset.cl===cl){ rows[i].classList.add('on'); } }
    var a=window.__qva||(window.__qva=new Audio());
    try{ a.pause(); }catch(e){}
    a.preload='auto';
    a.onplaying=function(){ if(varTimer){ clearTimeout(varTimer); varTimer=null; } var bb=document.getElementById('varPlayer'); if(bb){ bb.classList.remove('failed'); } };
    a.onerror=function(){ varFail('تعذر التشغيل — اضغط ↻ للمحاولة'); };
    a.onended=function(){
      if(!AUTO) return;
      var sh2=V.sheikhs[sh];
      if(cl+1<sh2.clips.length){ playVarietyClip(sh,cl+1); }
      else if(sh+1<V.sheikhs.length){ playVarietyClip(sh+1,0); }
    };
    a.src=clip.u;
    var pr=a.play(); if(pr&&pr.catch) pr.catch(function(){ varFail('تعذر التشغيل — اضغط ↻ للمحاولة'); });
    if(varTimer) clearTimeout(varTimer);
    varTimer=setTimeout(function(){
      try{ if(a.readyState<2 || a.currentTime<0.05){ varFail('الشبكة بطيئة — اضغط ↻ للمحاولة'); } }catch(e){}
    }, 8000);
  }
  function loadMS(){ try{ var s=JSON.parse(localStorage.getItem('zad-mushaf')||'{}'); if(s&&s.mode)MS=s; }catch(e){} }
  function saveMS(){ try{ localStorage.setItem('zad-mushaf',JSON.stringify(MS)); }catch(e){} }
  function applyMS(){
    var b=$('sBody'); if(!b) return;
    b.className='qayahs'+(MS.mode==='mushaf'?' mushaf':'')+' t-'+(MS.theme||'day');
    b.style.fontSize=(MS.fs||100)+'%';
    if($('qFsz')) $('qFsz').textContent=(MS.fs||100)+'%';
    Array.prototype.forEach.call(document.querySelectorAll('#qDisp .qdb'),function(x){
      if(x.dataset.mode) x.classList.toggle('on', x.dataset.mode===MS.mode);
      if(x.dataset.theme) x.classList.toggle('on', x.dataset.theme===MS.theme);
    });
  }
  function $(id){return document.getElementById(id)}
  var __hT=null;
  function hint(msg){
    var el=$('qhint');
    if(!el){ el=document.createElement('div'); el.id='qhint'; el.className='qhint'; document.body.appendChild(el); }
    el.textContent=msg; el.classList.add('on');
    if(__hT) clearTimeout(__hT);
    __hT=setTimeout(function(){ el.classList.remove('on'); },2400);
  }
  function sv(v){
    var vs=document.querySelectorAll('.view');
    for(var i=0;i<vs.length;i++) vs[i].classList.toggle('active', vs[i].id==='view-'+v);
    var want=(v==='settings')?'more':v;
    var tb=document.querySelectorAll('.tab');
    for(var j=0;j<tb.length;j++) tb[j].classList.toggle('active', tb[j].dataset.v===want);
    window.scrollTo(0,0);
  }

  var playingRec=-1, playingSty=-1;
  function pInfo(n){
    var r=R[rec]||{name:'',styles:[{label:''}]};
    var st=r.styles[sty]||r.styles[0]||{label:''};
    var su=(Q&&Q.surahs[n-1])?Q.surahs[n-1].name:'';
    return {name:r.name, riwaya:st.label, surah:su};
  }
  function paintPlayer(n){
    var i=pInfo(n);
    if($('qpName')) $('qpName').textContent=i.name;
    if($('qpRiwaya')) $('qpRiwaya').textContent=i.riwaya;
    if($('qpSurah')) $('qpSurah').textContent='سورة '+i.surah;
    if($('qmName')) $('qmName').textContent=i.name+' — '+i.riwaya;
    if($('qmMeta')) $('qmMeta').textContent='سورة '+i.surah;
  }
  function markPlaying(){
    Array.prototype.forEach.call(document.querySelectorAll('#qReciters .qrec'),function(b){
      b.classList.toggle('playing', parseInt(b.dataset.r,10)===playingRec && playingRec>=0);
    });
  }
  function showMini(on){
    var m=$('qMini'); if(!m) return;
    m.hidden=!on;
    document.body.classList.toggle('has-qmini',!!on);
  }
  function pad(n){return ('00'+n).slice(-3)}
  function arNum(n){ return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]}) }
  function idx(n){var i=0;for(var k=0;k<n-1;k++)i+=Q.surahs[k].ayahs;return i}
  function recObj(){return R[rec]}
  function srv(){var r=R[rec];var st=r.styles[sty]||r.styles[0];return st.server}
  function styleLabel(){var r=R[rec];var st=r.styles[sty]||r.styles[0];return r.name+' — '+st.label}

  function ensure(cb){
    if(Q&&R){cb();return}
    if(window.__QURAN&&window.__RECITERS){
      Q=window.__QURAN; R=window.__RECITERS.reciters;
      $('qSrc').textContent='النص: '+Q.source+' — السور ١١٤ والآيات '+Q.ayahs.length+'، والصوت من mp3quran.net (تحققنا من سور ١ و٣٦ و١١٤ لكل قارئ).';
      renderReciters(); renderList(); renderVariety(); cb(); return;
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
      b.onclick=function(){ rec=parseInt(b.dataset.r,10); sty=0; renderReciters(); renderStyles(); hint('اختر السورة من أسفل'); };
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
      h+='<div class="qay"><span class="qayn">'+arNum(k+1)+'</span><span class="qayt">'+Q.ayahs[start+k]+'</span></div>';
    }
    if(n!==1 && n!==9){ h='<div class="qbasm">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>'+h; }
    $('sTitle').textContent=s.name+' — '+s.ayahs+' آية';
    $('sBody').innerHTML=h;
    $('sPlay').textContent='▶ تشغيل: '+s.name;
    paintPlayer(n);
    applyMS();
    sv('surah');
    try{history.pushState({q:'surah'},'')}catch(e){}
    window.scrollTo(0,0);
  }

  function recSurahList(){ var r=recObj(); return (r && r.surahs && r.surahs.length)?r.surahs:null }
  function stepSurah(dir){
    var list=recSurahList(), n=curSurah;
    if(list){
      var i=list.indexOf(n); if(i<0) i=0;
      var j2=i+dir; if(j2<0||j2>=list.length) return;
      n=list[j2];
    } else { n=curSurah+dir; if(n<1||n>114) return; }
    var wasPlaying=(window.__qa && !window.__qa.paused);
    openSurah(n);
    if(wasPlaying && $('sPlay')) $('sPlay').click();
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

  function renderVariety(){
    var V=window.__VARIETY; if(!V||!V.sheikhs) return;
    var box=$('qVariety'); if(!box) return;
    box.innerHTML=V.sheikhs.map(function(sh,i){return '<button class="rbtn qvar" data-i="'+i+'">'+sh.name+' <b>'+sh.clips.length+' تلاوة</b></button>'}).join('');
    Array.prototype.forEach.call(box.querySelectorAll('.qvar'),function(b){
      b.onclick=function(){ showVarietyClips(parseInt(b.dataset.i,10)); hint('تلاوات الشيخ تحت'); };
    });
    showVarietyClips(0);
  }
  function showVarietyClips(i){
    var V=window.__VARIETY; if(!V||!V.sheikhs[i]) return;
    var sh=V.sheikhs[i], h='<div class="qgroup">'+sh.name+'</div>';
    for(var k=0;k<sh.clips.length;k++){
      h+='<div class="qclip"><span class="qclipt">'+sh.clips[k].t+'</span>'+
         '<button class="qplay" data-u="'+sh.clips[k].u+'" data-sh="'+i+'" data-cl="'+k+'">▶</button>'+
         '<button class="qdl" data-u="'+sh.clips[k].u+'" data-n="'+sh.name+'">⬇</button></div>';
    }
    var box=$('qVarietyClips'); box.innerHTML=h;
    box.querySelectorAll('.qplay').forEach(function(b){
      b.onclick=function(){ playVarietyClip(parseInt(b.dataset.sh,10),parseInt(b.dataset.cl,10)); };
    });
    box.querySelectorAll('.qdl').forEach(function(b){
      b.onclick=function(){
        var btn=b; btn.disabled=true; btn.textContent='…';
        fetch(b.dataset.u).then(function(r){return r.blob()}).then(function(bl){
          var fr=new FileReader(); fr.onload=function(){
            try{ window.Android.saveFileB64('tilawa-'+Date.now()+'.mp3', String(fr.result).split(',')[1], 'audio/mpeg'); }catch(e){ alert('تعذر الحفظ'); }
            btn.disabled=false; btn.textContent='⬇';
          }; fr.readAsDataURL(bl);
        }).catch(function(){ btn.disabled=false; btn.textContent='⬇'; alert('تعذر التحميل'); });
      };
    });
  }
  function stopAudio(){ try{ if(window.__qa){ window.__qa.pause(); } }catch(e){} showMini(false); if($('qMiniToggle')) $('qMiniToggle').textContent='▶'; }
  window.quranOpenSurah=function(n){ try{ window.quranOpen(); }catch(e){} setTimeout(function(){ try{ openSurah(n); window.scrollTo(0,0); }catch(e){} },300); };
  window.quranOpen=function(){ sv('quran'); try{history.pushState({q:'quran'},'')}catch(e){} ensure(function(){}); };

  document.addEventListener('DOMContentLoaded',function(){
    var oq=$('openQuran'); if(oq) oq.onclick=function(){ window.quranOpen(); };
    var qb=$('qBack'); if(qb) qb.onclick=function(){ sv('library'); };
    var sb=$('sBack'); if(sb) sb.onclick=function(){ sv('quran'); };
    var pl=$('sPlay'); if(pl) pl.onclick=function(){
      var a=window.__qa||(window.__qa=new Audio());
      a.src=url(curSurah);
      playingRec=rec; playingSty=sty; markPlaying(); paintPlayer(curSurah); showMini(true);
      a.play().then(function(){ if($('qMiniToggle')) $('qMiniToggle').textContent='⏸'; }).catch(function(){ alert('تعذر التشغيل — تحقق من الاتصال'); });
      a.onended=function(){
        if(AUTO){ var before=curSurah; stepSurah(1); if(curSurah!==before && $('sPlay')) $('sPlay').click(); return; }
        showMini(false);
      };
    };
    var qc=$('qpClose'); if(qc) qc.onclick=function(){ stopAudio(); sv('quran'); };
    window.addEventListener('popstate',function(){
      var act=document.querySelector('.view.active');
      var id=act?act.id:'';
      if(id==='view-surah'){ sv('quran'); }
      else if(id==='view-quran'){ sv('library'); }
    });
    var mt=$('qMiniToggle'); if(mt) mt.onclick=function(){ var a=window.__qa; if(!a) return; if(a.paused){ a.play(); mt.textContent='⏸'; } else { a.pause(); mt.textContent='▶'; } };
    var ms=$('qMiniStop'); if(ms) ms.onclick=function(){ var a=window.__qa; if(a){ a.pause(); } showMini(false); };
    var dl=$('sDl'); if(dl) dl.onclick=function(){ download(curSurah,dl); };
    var al=$('sAll'); if(al) al.onclick=function(){ downloadAll(al); };
    var pv=$('sPrev'); if(pv) pv.onclick=function(){ if(curSurah>1) openSurah(curSurah-1); };
    var nx=$('sNext'); if(nx) nx.onclick=function(){ stepSurah(1); };
    var qpv=$('qpPrev'); if(qpv) qpv.onclick=function(e){ e.stopPropagation(); stepSurah(-1); };
    var qpn=$('qpNext'); if(qpn) qpn.onclick=function(e){ e.stopPropagation(); stepSurah(1); };
    var qpl=$('qPlayer'); if(qpl) qpl.onclick=function(e){ if(e.target.closest('button')) return; openSurah(curSurah); window.scrollTo(0,0); };
    var qm=$('qMini'); if(qm) qm.onclick=function(e){ if(e.target.closest('button')) return; openSurah(curSurah); };
    Array.prototype.forEach.call(document.querySelectorAll('#qDisp .qdb'),function(x){
      x.onclick=function(){
        if(x.dataset.mode){ MS.mode=x.dataset.mode; }
        else if(x.dataset.theme){ MS.theme=x.dataset.theme; }
        else if(x.id==='qFPlus'){ MS.fs=Math.min(160,(MS.fs||100)+10); }
        else if(x.id==='qFMinus'){ MS.fs=Math.max(70,(MS.fs||100)-10); }
        saveMS(); applyMS();
      };
    });
    var au=$('qpAuto'); if(au) au.onclick=function(e){ e.stopPropagation(); AUTO=!AUTO; try{localStorage.setItem('zad-auto',AUTO?'1':'0')}catch(err){} paintAuto(); };
    loadMS(); applyMS(); paintAuto();
    bindNav();
    var st=$('openSettings'); if(st) st.onclick=function(){ sv('settings'); };
    window.__openSurah=openSurah;
    window.__setMushaf=function(){ MS.mode='mushaf'; saveMS(); applyMS(); };
  });
})();
