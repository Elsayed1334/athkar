/* تحميل الملفات وحفظها للعمل أوفلاين (IndexedDB، أو ملفات التطبيق في الـAPK) */
window.DL=(function(){
  var DB='athkar-dl', ST='files', dbp=null;
  function db(){
    if(dbp) return dbp;
    dbp=new Promise(function(res,rej){
      var r=indexedDB.open(DB,1);
      r.onupgradeneeded=function(){ r.result.createObjectStore(ST); };
      r.onsuccess=function(){ res(r.result); };
      r.onerror=function(){ rej(r.error); };
    });
    return dbp;
  }
  function tx(mode){ return db().then(function(d){ return d.transaction(ST,mode).objectStore(ST); }); }
  function req(r){ return new Promise(function(res,rej){ r.onsuccess=function(){res(r.result)}; r.onerror=function(){rej(r.error)}; }); }
  function get(k){ return tx('readonly').then(function(s){ return req(s.get(k)); }); }
  function put(k,v){ return tx('readwrite').then(function(s){ return req(s.put(v,k)); }); }
  function del(k){ return tx('readwrite').then(function(s){ return req(s.delete(k)); }); }
  function allKeys(){ return tx('readonly').then(function(s){ return req(s.getAllKeys()); }); }

  function native(){ return (window.NativeDL && window.NativeDL.save)?window.NativeDL:null; }

  var SZVER='v22';   /* لو حجم الملفات اتغيّر نرفع الرقم ده عشان الكاش القديم ما يلخبطش */
  function headSize(url){
    var ck='dlsz:'+SZVER+':'+url;
    var c=localStorage.getItem(ck);
    if(c) return Promise.resolve(+c);
    return fetch(url,{method:'HEAD'}).then(function(r){
      var n=+r.headers.get('content-length')||0;
      if(n) localStorage.setItem(ck,n);
      return n;
    }).catch(function(){ return 0; });
  }

  /* تحميل مع دعم الاستكمال: بنحفظ الجزء اللي نزل كل ~1ميجا */
  function download(url,key,onProgress){
    var partKey=key+'.part';
    return get(partKey).then(function(part){
      var start=(part&&part.size)||0;
      var headers={};
      if(start) headers.Range='bytes='+start+'-';
      return fetch(url,{headers:headers}).then(function(r){
        if(!r.ok) throw new Error('HTTP '+r.status);
        if(start && r.status===200){ start=0; part=null; }   /* السيرفر مابيدعمش الاستكمال */
        var total=start;
        var cl=+r.headers.get('content-length')||0;
        var cr=r.headers.get('content-range');
        if(cr&&/\/(\d+)/.test(cr)) total=+cr.match(/\/(\d+)/)[1];
        else if(cl) total=start+cl;
        var chunks=start&&part?[part]:[], got=start, last=start;
        var reader=r.body.getReader();
        function pump(){
          return reader.read().then(function(x){
            if(x.done) return;
            chunks.push(x.value); got+=x.value.length;
            if(onProgress) onProgress(got,total);
            if(got-last>1048576){
              last=got;
              var soFar=new Blob(chunks);
              put(partKey,soFar).catch(function(){});
              chunks=[soFar]; /* keep memory low */
            }
            return pump();
          });
        }
        return pump().then(function(){
          var blob=new Blob(chunks,{type:'audio/mpeg'});
          /* لو التحميل ناقص من الآخر ماينفعش نحفظه — ده اللي كان بيخلي الصوت يبقى مظبوط مرة ومقطوع مرة */
          if(total && blob.size!==total){ del(partKey).catch(function(){}); throw new Error('الملف ناقص '+blob.size+'/'+total); }
          if(start&&blob.size){
            /* لو الاستكمال ما اشتغلش (السيرفر رجّع الملف كامل) منخلطش */
            if(cr===null && start){ blob=blob; }
          }
          return put(key,blob).then(function(){ return del(partKey); }).then(function(){
            if(onProgress) onProgress(blob.size,blob.size);
            return blob.size;
          });
        });
      });
    });
  }

  function saved(key){ return get(key).then(function(b){ return b?b.size:0; }).catch(function(){ return 0; }); }

  function usedSpace(){
    return allKeys().then(function(ks){
      var t=0;
      return ks.reduce(function(p,k){
        return p.then(function(){
          return get(k).then(function(b){ if(b&&b.size&&k.indexOf('.part')<0) t+=b.size; });
        });
      },Promise.resolve()).then(function(){ return t; });
    }).catch(function(){ return 0; });
  }

  function clearAll(){
    return allKeys().then(function(ks){
      return Promise.all(ks.map(function(k){ return del(k); }));
    }).catch(function(){});
  }

  /* التشغيل من الكاش لازم يبقى فوري — مفيش أي طلب شبكة هنا */
  function objectUrl(key){
    return get(key).then(function(b){ return b?URL.createObjectURL(b):null; }).catch(function(){ return null; });
  }

  return {get:get,put:put,del:del,download:download,saved:saved,usedSpace:usedSpace,clearAll:clearAll,objectUrl:objectUrl,headSize:headSize,keys:allKeys,native:native};
})();
