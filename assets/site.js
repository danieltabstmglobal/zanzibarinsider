(function(){
  var h=document.querySelector('.site-header');
  var b=document.querySelector('.burger');
  var n=document.querySelector('.nav');
  var noHero=!document.querySelector('.hero');function onScroll(){h.classList.toggle('solid',noHero||window.scrollY>40)}
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  if(b&&n){b.addEventListener('click',function(){
    var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)
  })}
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(el){io.observe(el)});
  }else{els.forEach(function(el){el.classList.add('in')})}
})();

/* Verzeichnis: Filter, Formulare */
(function(){
  var lang=document.body.getAttribute('data-lang')||'de';
  var T={de:{ok:'Danke! Wir prüfen das und melden uns bei Bedarf.',err:'Das hat nicht geklappt. Bitte schreib uns per E-Mail.',wait:'Wird gesendet …',cnt:' Einträge'},
         en:{ok:'Thank you! We will review it and get back to you if needed.',err:'That did not work. Please email us instead.',wait:'Sending …',cnt:' entries'}};
  var t=T[lang]||T.en;
  var list=document.getElementById('entries');
  if(list){
    var cat='',only=false,q='';
    var items=[].slice.call(list.querySelectorAll('.entry'));
    var chips=[].slice.call(document.querySelectorAll('.chip'));
    var none=document.getElementById('none'),count=document.getElementById('count');
    function apply(){
      var n=0;
      items.forEach(function(e){
        var ok=(!cat||e.dataset.cat===cat)&&(!only||e.dataset.status==='verified')&&(!q||e.dataset.search.indexOf(q)>-1);
        e.classList.toggle('hide',!ok);if(ok)n++;
      });
      if(none)none.hidden=n>0;
      if(count)count.textContent=n+t.cnt;
    }
    chips.forEach(function(c){c.addEventListener('click',function(){
      chips.forEach(function(x){x.classList.remove('on')});c.classList.add('on');cat=c.dataset.cat;apply()})});
    var qi=document.getElementById('q');if(qi)qi.addEventListener('input',function(){q=qi.value.trim().toLowerCase();apply()});
    var oc=document.getElementById('onlyok');if(oc)oc.addEventListener('change',function(){only=oc.checked;apply()});
    var m=location.search.match(/[?&]c=([a-z]+)/);
    if(m){chips.forEach(function(c){if(c.dataset.cat===m[1])c.click()})}
    apply();
  }
  var opened=Date.now();
  function send(form,payload){
    var msg=form.querySelector('.fmsg');msg.className='fmsg small';msg.textContent=t.wait;
    payload.lang=lang;payload.elapsed=Date.now()-opened;
    fetch('/api/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
      .then(function(r){if(!r.ok)throw 0;msg.className='fmsg good';msg.textContent=t.ok;form.reset()})
      .catch(function(){msg.className='fmsg err';msg.textContent=t.err});
  }
  document.querySelectorAll('.cform').forEach(function(f){f.addEventListener('submit',function(e){
    e.preventDefault();var d=new FormData(f);
    send(f,{type:'kommentar',entry:f.dataset.entry,name:d.get('name'),text:d.get('text'),website:d.get('website')})})});
  var tf=document.getElementById('tippform');
  if(tf)tf.addEventListener('submit',function(e){
    e.preventDefault();var d=new FormData(tf);
    send(tf,{type:'tipp',cat:d.get('cat'),name:d.get('name'),text:d.get('text'),contact:d.get('contact'),from:d.get('from'),website:d.get('website')})});
})();

/* Radio und Newsletter */
(function(){
  var lang=document.body.getAttribute('data-lang')||'de';
  var r=document.querySelector('.radio');
  if(r){
    var btn=r.querySelector('.rplay'),ico=r.querySelector('.ri'),np=r.querySelector('.rnp'),a=null,timer=null;
    function title(){fetch(r.dataset.np,{cache:'no-store'}).then(function(x){return x.json()}).then(function(d){
      var s=d&&d.now_playing&&d.now_playing.song;if(s&&s.text)np.textContent=s.text}).catch(function(){})}
    btn.addEventListener('click',function(){
      if(!a){a=new Audio();a.preload='none'}
      if(a.paused){a.src=r.dataset.stream+'?t='+Date.now();a.play().then(function(){
        r.classList.add('on');ico.textContent='❚❚';btn.setAttribute('aria-label',btn.dataset.pause);title();timer=setInterval(title,30000)
      }).catch(function(){window.open(r.dataset.app,'_blank')})}
      else{a.pause();a.removeAttribute('src');a.load();r.classList.remove('on');ico.textContent='▶';btn.setAttribute('aria-label',btn.dataset.play);clearInterval(timer)}
    });
  }
  var T={de:{ok:'Fast geschafft: Bitte bestätige die Anmeldung in der E-Mail, die wir dir gerade geschickt haben.',bad:'Bitte gib eine gültige E-Mail-Adresse ein.',err:'Das hat nicht geklappt. Bitte versuch es später noch einmal.',wait:'Wird gesendet …'},
         en:{ok:'Almost done: please confirm your subscription in the email we just sent you.',bad:'Please enter a valid email address.',err:'That did not work. Please try again later.',wait:'Sending …'}};
  var t=T[lang]||T.en,opened=Date.now();
  document.querySelectorAll('.nlform').forEach(function(f){f.addEventListener('submit',function(e){
    e.preventDefault();var m=f.querySelector('.fmsg'),em=f.email.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){m.className='fmsg small err';m.textContent=t.bad;return}
    m.className='fmsg small';m.textContent=t.wait;
    fetch('/api/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'newsletter',email:em,lang:lang,website:f.website.value,elapsed:Date.now()-opened})})
      .then(function(x){return x.json().then(function(d){return{s:x.status,d:d}})})
      .then(function(o){if(o.d.ok){m.className='fmsg small good';m.textContent=t.ok;f.reset()}else{m.className='fmsg small err';m.textContent=o.s===400?t.bad:t.err}})
      .catch(function(){m.className='fmsg small err';m.textContent=t.err});
  })});
})();

/* Wetter und Gezeiten */
(function(){
  var box=document.querySelector('[data-wx]');if(!box)return;
  var de=box.dataset.lang==='de',sec=box.closest('section');
  function q(k){return sec.querySelector('[data-k="'+k+'"]')}
  var W=[[0,'☀️','Klar','Clear'],[1,'🌤️','Überwiegend sonnig','Mostly sunny'],[2,'⛅','Teils bewölkt','Partly cloudy'],[3,'☁️','Bewölkt','Cloudy'],[45,'🌫️','Dunst','Haze'],[48,'🌫️','Dunst','Haze'],
    [51,'🌦️','Niesel','Drizzle'],[53,'🌦️','Niesel','Drizzle'],[55,'🌦️','Niesel','Drizzle'],[61,'🌧️','Leichter Regen','Light rain'],[63,'🌧️','Regen','Rain'],[65,'🌧️','Starker Regen','Heavy rain'],
    [80,'🌦️','Schauer','Showers'],[81,'🌧️','Schauer','Showers'],[82,'⛈️','Starke Schauer','Heavy showers'],[95,'⛈️','Gewitter','Thunderstorm'],[96,'⛈️','Gewitter','Thunderstorm'],[99,'⛈️','Gewitter','Thunderstorm']];
  function wc(c){var r=W[0];W.forEach(function(x){if(c>=x[0])r=x});return{ico:r[1],txt:de?r[2]:r[3]}}
  var DIRS=de?['N','NO','O','SO','S','SW','W','NW']:['N','NE','E','SE','S','SW','W','NW'];
  function dir(d){return DIRS[Math.round(((d%360)+360)%360/45)%8]}
  function n(v,d){return v==null?'–':(Math.round(v*Math.pow(10,d||0))/Math.pow(10,d||0)).toLocaleString(de?'de-DE':'en-GB')}
  function day(s,i){if(i===0)return de?'Heute':'Today';if(i===1)return de?'Morgen':'Tomorrow';
    var d=new Date(s+'T12:00:00+03:00');return d.toLocaleDateString(de?'de-DE':'en-GB',{weekday:'short',day:'numeric',month:'numeric',timeZone:'Africa/Dar_es_Salaam'})}
  function tides(list,days){
    var by={};list.forEach(function(e){(by[e.date]=by[e.date]||[]).push(e)});
    return '<table class="tbl tide"><tbody>'+days.slice(0,4).map(function(d,i){var es=by[d.date]||[];
      return '<tr><th>'+day(d.date,i)+'</th><td>'+es.map(function(e){return '<span class="t '+e.kind+'">'+(e.kind==='high'?'▲ ':'▼ ')+e.time+' <i>'+(e.level>0?'+':'')+n(e.level,1)+' m</i></span>'}).join('')+'</td></tr>'}).join('')+'</tbody></table>'+
      '<p class="small muted">▲ '+(de?'Hochwasser':'High tide')+' · ▼ '+(de?'Niedrigwasser':'Low tide')+'</p>'}
  fetch('/api/weather').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
    var c=d.current,w=wc(c.code),t0=d.days[0]||{};
    q('ico').textContent=w.ico;q('temp').textContent=n(c.temp)+' °C';
    q('feels').textContent=n(c.feels)+' °C';q('hum').textContent=n(c.humidity)+' %';
    q('wind').textContent=n(c.wind)+' km/h '+dir(c.windDir);q('sea').textContent=n(c.sea,1)+' °C';
    q('sun').textContent='↑ '+(t0.sunrise||'–')+' · ↓ '+(t0.sunset||'–');
    q('upd').textContent=w.txt+' · '+(de?'Stand ':'As of ')+(c.time||d.updated||'').slice(11,16)+(de?' Uhr':'')+' (Stone Town)';
    q('days').innerHTML=d.days.map(function(x,i){var v=wc(x.code);
      return '<div class="wx-day"><b>'+day(x.date,i)+'</b><span class="wx-ico" title="'+v.txt+'">'+v.ico+'</span>'+
        '<span class="wx-t">'+n(x.tmax)+'° <i>'+n(x.tmin)+'°</i></span>'+
        '<span>💧 '+n(x.rainProb)+' %'+(x.rain?' · '+n(x.rain,1)+' mm':'')+'</span>'+
        '<span>💨 '+n(x.wind)+' km/h '+dir(x.windDir)+'</span>'+
        '<span>UV '+n(x.uv)+' · 🌊 '+n(x.waves,1)+' m</span></div>'}).join('');
    q('tw').innerHTML=tides(d.tides.west,d.days);q('te').innerHTML=tides(d.tides.east,d.days);
  }).catch(function(){q('upd').textContent=de?'Wetterdaten gerade nicht verfügbar.':'Weather data currently unavailable.'});
})();
