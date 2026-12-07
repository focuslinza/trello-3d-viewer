// БЛОК «КПД» ДЛЯ АНАЛИТИКИ (решение Асхата, 01.12.2026). Один и тот же блок в «Аналитике продаж», «Аналитике производства»
// и «Аналитике снабжения»: журнал показателей по дням. Данные — /kpd-history; видит руководитель.
//   kpdBlock(el, worker, from, to, ['cut','bend','weld','assembly'])
(function(){
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function money(v){ return Math.round(+v||0).toLocaleString('ru-RU'); }
  function tok(){ try{ return localStorage.getItem('ms_board_token')||''; }catch(e){ return ''; } }
  function col(p){ return p>=100?'#1f845a':p>=50?'#b26a00':'#c9372c'; }
  var DOW=['вс','пн','вт','ср','чт','пт','сб'];
  window.kpdBlock=function(el, worker, from, to, keys){
    if(!el) return;
    el.innerHTML='<h4 style="margin:18px 0 4px;font-size:14px">КПД</h4><div style="opacity:.7;font-size:12.5px">Загрузка…</div>';
    fetch(worker+'/kpd-history?from='+encodeURIComponent(from)+'&to='+encodeURIComponent(to),{ credentials:'include', headers:{'X-MS-Token':tok()} })
      .then(function(r){ return r.json(); }).then(function(j){
        if(!j||!j.ok){ el.innerHTML=''; return; }   // не руководитель — блока нет
        var L={}; (j.keys||[]).forEach(function(k){ L[k[0]]=k[1]; });
        var h='<h4 style="margin:18px 0 4px;font-size:14px">КПД</h4>'+
          '<div style="opacity:.75;font-size:12.5px;line-height:1.45">План дня на участок — <b>'+money(j.plan)+' ₸</b> (это 100%)'+((keys.indexOf('eng')>=0&&j.engPlan&&j.engPlan!==j.plan)?', у инженеров — <b>'+money(j.engPlan)+' ₸</b>: их заказы ещё не оплачены':'')+'. Засчитывается вся сумма заказа по счёту. '+
          'Среднее считается без воскресений. Сегодняшний день ещё идёт.</div>';
        // плитки: средний % и сколько дней план выполнен
        h+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">';
        keys.forEach(function(k){
          if(k==='req'){   // «Заявки в срок» — не деньги: закрыто в срок ÷ (закрыто + висят просроченными)
            var okS=0, clS=0, dn=0, ps=0; j.days.forEach(function(d){ var q=d.st.req&&d.st.req.q; if(!q||q.pct==null) return; dn++; ps+=q.pct; okS+=q.ok; clS+=q.closed; });
            var av=dn?Math.round(ps/dn):null;
            h+='<div style="border:1px solid rgba(128,128,128,.4);border-radius:10px;padding:10px 14px;min-width:150px"><b style="display:block;font-size:19px;font-weight:800;color:'+(av==null?'inherit':col(av))+'">'+(av==null?'—':av+'%')+'</b>'+
              '<span style="font-size:12px;opacity:.8">Заявки в срок · в среднем за день</span><div style="font-size:12px;opacity:.8;margin-top:3px">закрыто '+clS+', из них в срок '+okS+'<br>срок: срочная 1 день, обычная 3 дня</div></div>'; return; }
          var n=0, s=0, ok=0, sum=0; j.days.forEach(function(d){ if(d.dow===0) return; n++; s+=d.st[k].pct; sum+=d.st[k].sum; if(d.st[k].pct>=100) ok++; });
          var avg=n?Math.round(s/n):0;
          h+='<div style="border:1px solid rgba(128,128,128,.4);border-radius:10px;padding:10px 14px;min-width:150px"><b style="display:block;font-size:19px;font-weight:800;color:'+col(avg)+'">'+avg+'%</b>'+
            '<span style="font-size:12px;opacity:.8">'+esc(L[k]||k)+' · в среднем за день</span><div style="font-size:12px;opacity:.8;margin-top:3px">план выполнен: '+ok+' из '+n+' дн.<br>всего '+money(sum)+' ₸</div></div>'; });
        h+='</div>';
        // журнал по дням
        h+='<table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:13px"><thead><tr><th style="text-align:left;padding:6px 8px;border-bottom:1px solid rgba(128,128,128,.4);font-size:11.5px;opacity:.75">День</th>'+
          keys.map(function(k){ return '<th style="text-align:right;padding:6px 8px;border-bottom:1px solid rgba(128,128,128,.4);font-size:11.5px;opacity:.75">'+esc(L[k]||k)+'</th>'; }).join('')+'</tr></thead><tbody>';
        j.days.forEach(function(d){
          h+='<tr'+(d.dow===0?' style="opacity:.55"':'')+'><td style="padding:6px 8px;border-bottom:1px solid rgba(128,128,128,.25);white-space:nowrap">'+d.day.slice(8,10)+'.'+d.day.slice(5,7)+' <span style="opacity:.65">'+DOW[d.dow]+(d.day===j.today?' · сегодня':'')+'</span></td>'+
            keys.map(function(k){ var x=d.st[k];
              if(k==='req'){ var q=x&&x.q; return '<td style="padding:6px 8px;border-bottom:1px solid rgba(128,128,128,.25);text-align:right;white-space:nowrap">'+(q&&q.pct!=null?'<b style="color:'+col(q.pct)+'">'+q.pct+'%</b> <span style="opacity:.75">· в срок '+q.ok+' из '+q.closed+(q.over?' · висит '+q.over:'')+'</span>':'<span style="opacity:.5">—</span>')+'</td>'; }
              return '<td style="padding:6px 8px;border-bottom:1px solid rgba(128,128,128,.25);text-align:right;white-space:nowrap">'+
              (x.sum>0?'<b style="color:'+col(x.pct)+'">'+x.pct+'%</b> <span style="opacity:.75">· '+money(x.sum)+' ₸ · '+x.n+' зак.</span>':'<span style="opacity:.5">—</span>')+'</td>'; }).join('')+'</tr>'; });
        h+='</tbody></table>';
        el.innerHTML=h;
      }).catch(function(){ el.innerHTML=''; });
  };
})();
