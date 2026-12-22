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
  // Daten direkt von Open-Meteo (der Server von Vercel wird dort gedrosselt). Gezeiten aus dem Meeresspiegel-Modell,
  // um 33 Minuten an die harmonische Gezeitentabelle für Sansibar angeglichen (wie im Fumba Town Radio).
  var TZ='&timezone=Africa%2FDar_es_Salaam&forecast_days=7';
  function get(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
  function marine(lat,lon){return get('https://marine-api.open-meteo.com/v1/marine?latitude='+lat+'&longitude='+lon+TZ+'&cell_selection=sea&current=sea_surface_temperature&daily=wave_height_max&hourly=sea_level_height_msl')}
  function ev(h){var o=[],t=h.time||[],l=h.sea_level_height_msl||[];
    for(var i=1;i<l.length-1;i++){var a=l[i-1],b=l[i],c=l[i+1];if(a==null||b==null||c==null)continue;
      var hi=b>a&&b>=c,lo=b<a&&b<=c;if(!hi&&!lo)continue;var den=a-2*b+c,off=den?Math.max(-.5,Math.min(.5,.5*(a-c)/den)):0;
      var ms=new Date(t[i]+':00+03:00').getTime()+off*36e5+33*6e4,loc=new Date(ms+3*36e5).toISOString();
      o.push({kind:hi?'high':'low',date:loc.slice(0,10),time:loc.slice(11,16),level:b-.25*(a-c)*off})}
    return o}
  Promise.all([
    get('https://api.open-meteo.com/v1/forecast?latitude=-6.165&longitude=39.199'+TZ+'&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max,sunrise,sunset'),
    marine(-6.30,39.20),marine(-6.27,39.56)
  ]).then(function(r){var f=r[0],mw=r[1],me=r[2],D=f.daily,cu=f.current||{};
    return {updated:cu.time,current:{temp:cu.temperature_2m,feels:cu.apparent_temperature,humidity:cu.relative_humidity_2m,code:cu.weather_code,wind:cu.wind_speed_10m,windDir:cu.wind_direction_10m,time:cu.time,sea:mw.current&&mw.current.sea_surface_temperature},
      days:D.time.map(function(t,i){return{date:t,code:D.weather_code[i],tmax:D.temperature_2m_max[i],tmin:D.temperature_2m_min[i],rainProb:D.precipitation_probability_max[i],rain:D.precipitation_sum[i],wind:D.wind_speed_10m_max[i],windDir:D.wind_direction_10m_dominant[i],uv:D.uv_index_max[i],sunrise:(D.sunrise[i]||'').slice(11),sunset:(D.sunset[i]||'').slice(11),waves:mw.daily&&mw.daily.wave_height_max[i]}}),
      tides:{west:ev(mw.hourly||{}),east:ev(me.hourly||{})}}
  }).then(function(d){
    var c=d.current,w=wc(c.code),t0=d.days[0]||{};
    q('ico').textContent=w.ico;q('temp').textContent=n(c.temp)+' °C';
    q('feels').textContent=n(c.feels)+' °C';q('hum').textContent=n(c.humidity)+' %';
    q('wind').textContent=n(c.wind)+' km/h '+dir(c.windDir);q('sea').textContent=n(c.sea,1)+' °C';
    q('sun').textContent='↑ '+(t0.sunrise||'–')+' · ↓ '+(t0.sunset||'–');
    q('upd').textContent=w.txt+' · '+(de?'Stand ':'As of ')+(c.time||d.updated||'').slice(11,16)+(de?' Uhr':'')+' (Stone Town)';
    q('days').innerHTML=d.days.map(function(x,i){var v=wc(x.code);
      return '<div class="wx-day"><b>'+day(x.date,i)+'</b><span class="wx-ico" title="'+v.txt+'">'+v.ico+'</span>'+
        '<span class="wx-t">'+n(x.tmax)+'° <i>'+n(x.tmin)+'°</i></span>'+
        '<span title="'+n(x.rain,1)+' mm">💧 '+n(x.rainProb)+' %</span>'+
        '<span>💨 '+n(x.wind)+' '+dir(x.windDir)+'</span>'+
        '<span>UV '+n(x.uv)+'</span><span>🌊 '+n(x.waves,1)+' m</span></div>'}).join('');
    q('tw').innerHTML=tides(d.tides.west,d.days);q('te').innerHTML=tides(d.tides.east,d.days);
  }).catch(function(){q('upd').textContent=de?'Wetterdaten gerade nicht verfügbar.':'Weather data currently unavailable.'});
})();

/* The Food & Trip Seekers: Tipps live aus der Fumba-Town-Radio-App (gebaute Karten bleiben stehen, falls das Laden scheitert) */
(function(){
  var grid=document.querySelector('[data-seekers]'); if(!grid||!window.fetch)return;
  var de=(document.body.getAttribute('data-lang')||'de')==='de', radio=grid.getAttribute('data-radio'), limit=+grid.getAttribute('data-limit')||0, kind='';
  var CUI={swahili:['Swahili-Küche','Swahili cuisine'],seafood:['Fisch & Grill','Seafood & grill'],indian:['Indisch','Indian'],italian:['Italienisch','Italian'],asian:['Asiatisch','Asian'],fusion:['Fusion Asiatisch/Afrikanisch','Fusion Asian / African'],international:['International','International'],burgers:['Burger & Pizza','Burgers & pizza'],local:['Ganz lokal / Streetfood','Very local / street food'],coffee:['Café & Bäckerei','Coffee bar & bakery'],musicbar:['Musikbar','Music bar'],nightclub:['Nachtclub','Night club']};
  var RES={always:['Reservierung nötig','Reservation needed'],recommended:['Reservierung empfohlen','Reservation recommended'],no:['Keine Reservierung nötig','No reservation needed']};
  var area='', rate=0;
  var TAGS={rooftop:['🏙','Dachterrasse','Rooftop'],seaview:['🌊','Meerblick','Sea view'],livemusic:['🎶','Livemusik','Live music'],family:['👨‍👩‍👧','Familie & Kinder','Family & kids'],sunset:['🌅','Sonnenuntergang','Sunset'],beach:['🏖','Am Strand','On the beach'],seafood:['🐟','Fisch & Seafood','Seafood'],vegetarian:['🥗','Vegetarisch','Vegetarian'],breakfast:['☕','Frühstück & Kaffee','Breakfast & coffee'],romantic:['💛','Romantisch','Romantic'],swim:['🤿','Baden & Schnorcheln','Swimming & snorkelling'],nature:['🌿','Natur','Nature'],culture:['🏛','Kultur & Geschichte','Culture & history'],rainy:['☔','Bei Regen','Rainy day']};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function t(d,en){return de?d:en}
  function card(x,air){
    var title=(de&&x.title_de)||x.title, text=(de&&x.text_de)||x.text, note=(de&&x.note_de)||x.note, place=(de&&x.place_de)||x.place, hours=(de&&x.hours_de)||x.hours, links=[];
    var ck=x.checked||x.at||''; if(de&&ck.length===10)ck=ck.slice(8,10)+'.'+ck.slice(5,7)+'.'+ck.slice(0,4);
    if(x.maps)links.push('<a href="'+e(x.maps)+'" rel="noopener" target="_blank">📍 '+t('Karte','Map')+'</a>');
    if(x.menu)links.push('<a href="'+e(x.menu)+'" rel="noopener" target="_blank">🍽 '+t('Speisekarte','Menu')+'</a>');
    if(x.url)links.push('<a href="'+e(x.url)+'" rel="noopener" target="_blank">'+t('Mehr','More')+' →</a>');
    links.push('<a href="'+radio+'/#seekers/'+e(x.id)+'" rel="noopener">'+t('In der Radio-App','In the radio app')+' →</a>');
    var tags=(x.tags||[]).filter(function(k){return TAGS[k]}).map(function(k){return '<span>'+TAGS[k][0]+' '+(de?TAGS[k][1]:TAGS[k][2])+'</span>'}).join('');
    var I=de?0:1;
    var meta=(hours?'<li>🕒 '+e(hours)+'</li>':'')+(x.phone?'<li>📞 <a href="tel:'+e(x.phone.replace(/[^+0-9]/g,''))+'">'+e(x.phone)+'</a>'+(x.wa?' · <a href="https://wa.me/'+e(x.wa.replace(/[^0-9]/g,''))+'" rel="noopener" target="_blank">WhatsApp</a>':'')+'</li>':'')
      +(x.signature?'<li>⭐ '+e(x.signature)+'</li>':'')
      +((x.cuisine||[]).length?'<li>🍴 '+x.cuisine.filter(function(k){return CUI[k]}).map(function(k){return CUI[k][I]}).join(' · ')+'</li>':'')
      +(x.coffee_tzs?'<li>☕ Americano '+(+x.coffee_tzs).toLocaleString(de?'de':'en')+' TZS'+(rate?' (≈ '+(x.coffee_tzs/rate).toLocaleString(de?'de':'en',{style:'currency',currency:'EUR'})+')':'')+'</li>':'')
      +(RES[x.reserve]?'<li>📅 '+RES[x.reserve][I]+(x.reserve_contact?': '+e(x.reserve_contact):'')+'</li>':'')
      +(x.events?'<li>🎶 '+e(x.events)+'</li>':'');
    var gal=(x.gallery||[]).length?'<div class="skgal">'+x.gallery.map(function(n){return '<a href="'+radio+'/seekers-img/'+e(n)+'" target="_blank" rel="noopener"><img src="'+radio+'/seekers-img/'+e(n)+'" alt="" loading="lazy"></a>'}).join('')+'</div>':'';
    return '<article class="skc in" data-kind="'+e(x.kind)+'" data-area="'+e(x.area||'')+'">'+(x.img?'<img src="'+radio+'/seekers-img/'+e(x.img)+'" alt="" loading="lazy">':'')+'<div class="in">'
      +(air?'<span class="skair">🎙 '+t('Heute im Radio um ','On the radio today at ')+e(air)+'</span>':'')
      +'<p class="skm"><span class="skb">'+(x.kind==='trip'?t('Ausflug','Trip'):t('Essen','Food'))+'</span>'+(x.price?'<b>'+e(x.price)+'</b>':'')+e(place)+'</p>'
      +'<h3>'+e(title)+'</h3><p>'+e(text)+'</p>'+(tags?'<div class="sktags">'+tags+'</div>':'')+gal+(meta?'<ul class="meta">'+meta+'</ul>':'')
      +'<p class="sklinks">'+links.join(' ')+'</p>'+(note?'<p class="small muted">ℹ️ '+e(note)+'</p>':'')
      +'<p class="small muted">'+t('Stand','Updated')+': '+e(ck)+(x.likes?' · ♥ '+x.likes:'')+'</p></div></article>';
  }
  function filt(){[].forEach.call(grid.children,function(c){c.classList.toggle('hide',(!!kind&&c.getAttribute('data-kind')!==kind)||(!!area&&c.getAttribute('data-area')!==area))})}
  [].forEach.call(document.querySelectorAll('.skareas .chip'),function(b,i,all){b.addEventListener('click',function(){var on=area!==b.getAttribute('data-a');
    [].forEach.call(all,function(x){x.classList.remove('on')});if(on)b.classList.add('on');area=on?b.getAttribute('data-a'):'';filt()})});
  [].forEach.call(document.querySelectorAll('.skchips:not(.skareas) .chip'),function(b,i,all){b.addEventListener('click',function(){
    [].forEach.call(all,function(x){x.classList.remove('on')});b.classList.add('on');kind=b.getAttribute('data-k');filt()})});
  fetch(grid.getAttribute('data-seekers'),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
    rate=j.tzs_per_eur||0; var items=j.items||[]; if(!items.length)return; var air={};
    (j.onair||[]).forEach(function(s){if(!s.aired)s.tips.forEach(function(id){air[id]=s.at})});
    items.sort(function(a,b){return (air[b.id]?1:0)-(air[a.id]?1:0)});
    if(limit)items=items.slice(0,limit);
    grid.innerHTML=items.map(function(x){return card(x,air[x.id])}).join(''); filt();
  }).catch(function(){});
})();

/* Tipp an die Seekers senden (landet direkt in der Datenbank der Radio-App, Redaktion prüft) */
(function(){
  var f=document.querySelector('form.skform'); if(!f||!window.FormData)return;
  var de=(document.body.getAttribute('data-lang')||'de')==='de', msg=f.querySelector('.skmsg'), ph=f.querySelector('[name=photo]'), rl=f.querySelector('[name=rights]').parentNode;
  ph.addEventListener('change',function(){rl.hidden=!ph.files.length});
  function say(t,ok){msg.textContent=t;msg.className='skmsg '+(ok?'ok':'err');msg.hidden=false}
  f.addEventListener('submit',function(ev){ev.preventDefault();
    if(f.elements['title'].value.trim().length<3||f.elements['text'].value.trim().length<20)return say(de?'Bitte einen Titel und ein paar Sätze schreiben.':'Please add a title and a few sentences.');
    if(ph.files.length&&!f.elements['rights'].checked)return say(de?'Bitte bestätigen, dass Sie das Foto weitergeben dürfen.':'Please confirm that you may share the photo.');
    var fd=new FormData(f); fd.append('type','tip'); if(!ph.files.length)fd.delete('photo');
    var b=f.querySelector('button'); b.disabled=true;
    fetch(f.getAttribute('data-api'),{method:'POST',body:fd}).then(function(r){return r.json().then(function(j){return [r.ok,j]})}).then(function(a){
      if(!a[0]||!a[1].ok)throw new Error(a[1].error||'Fehler');
      f.reset(); rl.hidden=true; say(de?'Danke! Ihr Tipp ist beim Seekers-Team angekommen. Wenn er passt, steht er bald in der Radio-App und hier.':'Thank you! Your tip has reached the Seekers team. If it fits, you will find it in the radio app and here soon.',true);
    }).catch(function(x){say(x.message||(de?'Keine Verbindung – bitte noch einmal versuchen.':'No connection – please try again.'))}).then(function(){b.disabled=false});
  });
})();
