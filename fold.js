// СВОРАЧИВАЕМЫЕ КАТЕГОРИИ (решение Асхата, 02.12.2026). Панель руководителя: «Финансы», «Аналитика», «Цены», «Настройки».
// Каждая категория — заголовок, по нажатию раскрывается и сворачивается; по умолчанию свёрнуто, чтобы нужное находилось
// без прокрутки. Что раскрыто — запоминается на этом компьютере. Сами данные и поля не трогаются: скрытые поля сохраняются как обычно.
//   msFold(корень, { ns:'имя раздела', head:'h3', stop:'.savebar', on:function(){ return true; } })
(function(){
  if(window.msFold) return;
  var st=document.createElement('style');
  st.textContent='.msf-x{display:none!important}.msf-h{cursor:pointer;user-select:none;padding:9px 10px!important;margin:8px 0 0!important;border:1px solid rgba(128,128,128,.35);border-radius:9px;background:rgba(128,128,128,.10)}'+
    '.msf-h:hover{border-color:#4f7cff}.msf-h::before{content:"\\25B8";display:inline-block;width:16px;opacity:.8}.msf-h.msf-o::before{content:"\\25BE"}.msf-h.msf-o{margin-bottom:8px!important}'+
    '.msf-all{display:flex;gap:8px;margin:0 0 6px;font-size:12.5px}.msf-all a{color:#579dff;cursor:pointer;text-decoration:underline}';
  (document.head||document.documentElement).appendChild(st);
  function get(k){ try{ return localStorage.getItem('msfold|'+k)==='1'; }catch(e){ return false; } }
  function set(k,v){ try{ if(v) localStorage.setItem('msfold|'+k,'1'); else localStorage.removeItem('msfold|'+k); }catch(e){} }
  window.msFold=function(root,o){
    if(!root) return; o=o||{}; var ns=o.ns||'x', t=null, busy=false;
    function key(h){ return ns+'|'+String(h.textContent||'').replace(/\s+/g,' ').trim().slice(0,70); }
    function body(h){ var out=[], n=h.nextElementSibling;
      while(n){ if(n.matches&&(n.matches(o.head)||(o.stop&&n.matches(o.stop)))) break; out.push(n); n=n.nextElementSibling; } return out; }
    function paint(h){ var open=get(key(h)); h.classList.toggle('msf-o',open); body(h).forEach(function(n){ n.classList.toggle('msf-x',!open); }); }
    function clear(){ [].forEach.call(root.querySelectorAll('.msf-x'),function(n){ n.classList.remove('msf-x'); }); [].forEach.call(root.querySelectorAll('.msf-h'),function(n){ n.classList.remove('msf-h','msf-o'); n.__msf=0; }); var b=root.querySelector('.msf-all'); if(b) b.remove(); }
    function apply(){
      if(busy) return; busy=true;
      try{
        if(o.on && !o.on()){ clear(); return; }
        var hs=[].filter.call(root.querySelectorAll(o.head),function(h){ return String(h.textContent||'').trim() && !(o.skip&&h.closest(o.skip)); });
        hs.forEach(function(h){
          if(!h.__msf){ h.__msf=1; h.classList.add('msf-h'); h.title='Нажмите, чтобы раскрыть или свернуть';
            h.addEventListener('click',function(e){ if(!h.classList.contains('msf-h')) return; if(e.target.closest&&e.target.closest('a,button,input,select,textarea,label')) return; set(key(h),!get(key(h))); paint(h); }); }
          else h.classList.add('msf-h');
          paint(h);
        });
        // «раскрыть всё / свернуть всё» — над первой категорией
        if(hs.length>2 && !root.querySelector('.msf-all')){ var bar=document.createElement('div'); bar.className='msf-all';
          bar.innerHTML='<a data-a="1">раскрыть всё</a><a data-a="0">свернуть всё</a>';
          bar.addEventListener('click',function(e){ var a=e.target.getAttribute&&e.target.getAttribute('data-a'); if(a==null) return;
            [].forEach.call(root.querySelectorAll('.msf-h'),function(h){ set(key(h),a==='1'); paint(h); }); });
          hs[0].parentNode.insertBefore(bar,hs[0]); }
      } finally { setTimeout(function(){ busy=false; },0); }
    }
    apply();
    try{ new MutationObserver(function(){ if(busy) return; clearTimeout(t); t=setTimeout(apply,80); }).observe(root,{childList:true,subtree:true}); }catch(e){}
    return apply;
  };
})();
