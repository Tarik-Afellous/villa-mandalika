/* Villa Mandalika — script commun aux propositions A et B (préprod)
   Calendrier (availability.json à la racine du site), formulaire (mailto), bouton fixe, révélations. */
(function(){
  var EMAIL='contact@villa-mandalika.fr';
  var $=function(id){return document.getElementById(id);};
  var y=$('yr'); if(y) y.textContent=new Date().getFullYear();

  /* En-tête : fond au défilement */
  var hdr=$('hdr');
  function onScroll(){ if(hdr){ hdr.classList.toggle('solid', window.scrollY>40); } }
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});

  /* Bouton « Demander mes dates » fixe : visible après l'accueil, caché sur le calendrier / formulaire */
  var bar=$('stickyCta');
  if(bar && 'IntersectionObserver' in window){
    var heroOn=true, formOn=false;
    var upd=function(){ bar.classList.toggle('on', !heroOn && !formOn); };
    var hero=document.querySelector('[data-hero]');
    if(hero){ new IntersectionObserver(function(e){ heroOn=e[0].isIntersecting; upd(); },{threshold:.15}).observe(hero); }
    var zones=[].slice.call(document.querySelectorAll('#dispos,#contact')), vis={};
    var zo=new IntersectionObserver(function(es){ es.forEach(function(e){ vis[e.target.id]=e.isIntersecting; }); formOn=!!(vis.dispos||vis.contact); upd(); },{threshold:.08});
    zones.forEach(function(z){ zo.observe(z); });
  }

  /* Révélations douces (une seule fois) */
  var rv=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){ io.observe(el); });
  } else { rv.forEach(function(el){ el.classList.add('in'); }); }

  /* Formulaire */
  var datesErr=$('datesErr');
  function goDispos(e){ if(e) e.preventDefault(); var d=$('dispos'); if(d) d.scrollIntoView({behavior:'smooth'}); }
  if($('pickDatesLink')) $('pickDatesLink').addEventListener('click',goDispos);
  if($('dates')) $('dates').addEventListener('click',goDispos);
  if($('devisForm')) $('devisForm').addEventListener('submit',function(e){
    e.preventDefault();
    var g=function(id){ var el=$(id); return el?(el.value||'').trim():''; };
    var dates=g('dates');
    if(!dates){ datesErr.textContent='Choisissez d’abord vos dates dans le calendrier.'; datesErr.classList.add('on'); goDispos(); return; }
    datesErr.classList.remove('on');
    var sujet='Demande — '+g('type')+' — Villa Mandalika';
    var corps='Bonjour,\n\nJe souhaite des informations pour la Villa Mandalika.\n\n'+
      'Projet : '+g('type')+'\nDates souhaitées : '+dates+'\n'+
      'Nom : '+g('nom')+'\nTéléphone : '+(g('tel')||'-')+'\nEmail : '+g('email')+'\n\n'+
      'Message :\n'+(g('msg')||'-')+'\n\nMerci.';
    window.location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent(sujet)+'&body='+encodeURIComponent(corps);
  });

  /* Calendrier des disponibilités (synchronisé avec Airbnb, qui regroupe les autres plateformes) */
  (function(){
    var monthsEl=$('calMonths'); if(!monthsEl) return;
    var selEl=$('calSel'),goBtn=$('calGo'),updEl=$('calUpd'),prevBtn=$('calPrev'),nextBtn=$('calNext');
    var WD=['L','M','M','J','V','S','D'];
    var MN=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    var blocked={}, checkIn=null, checkOut=null;
    var today=new Date(); today.setHours(0,0,0,0);
    var view=new Date(today.getFullYear(),today.getMonth(),1);
    var minView=new Date(view), maxView=new Date(today.getFullYear(),today.getMonth()+11,1);
    function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
    function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x;}
    function same(a,b){return iso(a)===iso(b);}
    function fmt(d){return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();}
    function toShow(){var w=monthsEl.getAttribute('data-months'); if(w) return +w; return window.innerWidth<720?1:2;}
    function busyBetween(a,b){for(var d=new Date(a);d<b;d=addDays(d,1)){if(blocked[iso(d)])return true;}return false;}
    function render(){
      monthsEl.innerHTML=''; var n=toShow();
      for(var k=0;k<n;k++){ monthsEl.appendChild(buildMonth(new Date(view.getFullYear(),view.getMonth()+k,1))); }
      prevBtn.disabled=view<=minView;
      nextBtn.disabled=new Date(view.getFullYear(),view.getMonth()+n-1,1)>=maxView;
    }
    function buildMonth(m){
      var w=document.createElement('div'); w.className='cal-m';
      var h=document.createElement('div'); h.className='cal-mh'; h.textContent=MN[m.getMonth()]+' '+m.getFullYear(); w.appendChild(h);
      var g=document.createElement('div'); g.className='cal-grid';
      WD.forEach(function(x){var c=document.createElement('div');c.className='wd';c.textContent=x;g.appendChild(c);});
      var startDow=(new Date(m.getFullYear(),m.getMonth(),1).getDay()+6)%7;
      for(var i=0;i<startDow;i++){var e=document.createElement('div');e.className='cal-d empty';g.appendChild(e);}
      var days=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
      for(var dd=1;dd<=days;dd++){
        var date=new Date(m.getFullYear(),m.getMonth(),dd);
        var cell=document.createElement('button'); cell.type='button'; cell.textContent=dd; var cls='cal-d';
        if(date<today){cls+=' past';cell.disabled=true;}
        else if(blocked[iso(date)]){cls+=' busy';cell.disabled=true;cell.setAttribute('aria-label',dd+' '+MN[m.getMonth()]+' : réservé');}
        else{cls+=' free';(function(dt){cell.addEventListener('click',function(){pick(dt);});})(date);}
        if(checkIn&&checkOut&&date>=checkIn&&date<=checkOut){cls+=(same(date,checkIn)||same(date,checkOut))?' sel':' inrange';}
        else if(checkIn&&!checkOut&&same(date,checkIn)){cls+=' sel';}
        cell.className=cls; g.appendChild(cell);
      }
      w.appendChild(g); return w;
    }
    function pick(date){
      if(!checkIn||checkOut){checkIn=date;checkOut=null;}
      else if(date<=checkIn){checkIn=date;checkOut=null;}
      else if(busyBetween(checkIn,date)){checkIn=date;checkOut=null;}
      else{checkOut=date;}
      update(); render();
    }
    function update(){
      if(checkIn&&checkOut){var n=Math.round((checkOut-checkIn)/864e5);selEl.textContent='Du '+fmt(checkIn)+' au '+fmt(checkOut)+' · '+n+' nuit'+(n>1?'s':'');goBtn.disabled=false;}
      else if(checkIn){selEl.textContent='Arrivée le '+fmt(checkIn)+'. Choisissez le jour du départ.';goBtn.disabled=true;}
      else{selEl.textContent='Touchez votre jour d’arrivée.';goBtn.disabled=true;}
    }
    goBtn.addEventListener('click',function(){
      if(!(checkIn&&checkOut))return;
      var f=$('dates'); if(f){ f.value='Du '+fmt(checkIn)+' au '+fmt(checkOut); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); }
      if(datesErr) datesErr.classList.remove('on');
      var c=$('contact'); if(c) c.scrollIntoView({behavior:'smooth'});
      setTimeout(function(){var nm=$('nom'); if(nm) nm.focus({preventScroll:true});},700);
    });
    prevBtn.addEventListener('click',function(){view=new Date(view.getFullYear(),view.getMonth()-1,1);render();});
    nextBtn.addEventListener('click',function(){view=new Date(view.getFullYear(),view.getMonth()+1,1);render();});
    var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(render,150);});
    fetch('../availability.json?cb='+Date.now()).then(function(r){return r.json();}).then(function(d){
      (d.blocked||[]).forEach(function(b){var s=new Date(b.from+'T00:00:00'),e=new Date(b.to+'T00:00:00');for(var x=new Date(s);x<e;x=addDays(x,1)){blocked[iso(x)]=1;}});
      if(d.updated && updEl){updEl.textContent='Calendrier synchronisé, mis à jour le '+fmt(new Date(d.updated))+'.';}
      render();
    }).catch(function(){render();});
    update(); render();
  })();

  /* Onglets (proposition A) */
  [].slice.call(document.querySelectorAll('[role="tablist"]')).forEach(function(list){
    var tabs=[].slice.call(list.querySelectorAll('[role="tab"]'));
    function sel(t){
      tabs.forEach(function(x){ var on=x===t; x.setAttribute('aria-selected',on); x.tabIndex=on?0:-1; var p=$(x.getAttribute('aria-controls')); if(p) p.hidden=!on; });
    }
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){sel(t);});
      t.addEventListener('keydown',function(e){ var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(k){ e.preventDefault(); var n=tabs[(i+k+tabs.length)%tabs.length]; sel(n); n.focus(); } });
    });
  });

  /* Diaporama d'accueil (proposition B) */
  var slides=[].slice.call(document.querySelectorAll('.hero-slide'));
  if(slides.length>1 && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var si=0, cap=$('heroCap');
    setInterval(function(){
      slides[si].classList.remove('on'); si=(si+1)%slides.length; var s=slides[si];
      var im=s.querySelector('img'); if(im && im.loading==='lazy') im.loading='eager';
      s.classList.add('on'); if(cap) cap.textContent=s.getAttribute('data-cap')||'';
    },6000);
  }

  /* Carrousels défilants : boutons précédent / suivant */
  [].slice.call(document.querySelectorAll('[data-scroller]')).forEach(function(w){
    var track=w.querySelector('.track'); if(!track) return;
    var p=w.querySelector('.sc-prev'), n=w.querySelector('.sc-next');
    function step(){ var f=track.querySelector(':scope > *'); return f? f.getBoundingClientRect().width+16 : 300; }
    if(p) p.addEventListener('click',function(){ track.scrollBy({left:-step(),behavior:'smooth'}); });
    if(n) n.addEventListener('click',function(){ track.scrollBy({left:step(),behavior:'smooth'}); });
    var bar=w.querySelector('.sc-progress i');
    if(bar) track.addEventListener('scroll',function(){ var m=track.scrollWidth-track.clientWidth; bar.style.width=(m>0? (track.scrollLeft/m*100):100)+'%'; },{passive:true});
  });
})();
