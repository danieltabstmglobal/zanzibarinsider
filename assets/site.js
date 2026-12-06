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

/* Wetter, Gezeiten und Radio-Meldungen (Daten über /api/weather und /api/news, beide aus dem Fumba Town Radio) */
(function(){
  var lang=document.body.getAttribute('data-lang')||'de',de=lang==='de',TZ='Africa/Dar_es_Salaam';
  var loc=de?'de-DE':'en-GB';
  var W=[[0,'☀️','Klar','Clear'],[1,'🌤️','Überwiegend sonnig','Mostly sunny'],[2,'⛅','Teils bewölkt','Partly cloudy'],[3,'☁️','Bewölkt','Cloudy'],[45,'🌫️','Dunst','Haze'],
    [51,'🌦️','Niesel','Drizzle'],[61,'🌧️','Leichter Regen','Light rain'],[63,'🌧️','Regen','Rain'],[65,'🌧️','Starker Regen','Heavy rain'],
    [80,'🌦️','Schauer','Showers'],[82,'⛈️','Starke Schauer','Heavy showers'],[95,'⛈️','Gewitter','Thunderstorm']];
  function wc(c){var r=W[0];W.forEach(function(x){if(c>=x[0])r=x});return{ico:r[1],txt:de?r[2]:r[3]}}
  var DIRS=de?['N','NO','O','SO','S','SW','W','NW']:['N','NE','E','SE','S','SW','W','NW'];
  function dir(d){return DIRS[Math.round(((d%360)+360)%360/45)%8]}
  function n(v,d){return v==null?'–':(Math.round(v*Math.pow(10,d||0))/Math.pow(10,d||0)).toLocaleString(loc)}
  function hm(ts){return new Date(ts*1000).toLocaleTimeString('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit'})}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var L={hi:de?'Hochwasser':'High tide',lo:de?'Niedrigwasser':'Low tide',rise:de?'Steigt':'Rising',fall:de?'Fällt':'Falling',now:de?'jetzt':'now',
         swim:de?'Gut zum Baden heute:':'Best for a swim today:',today:de?'Heute':'Today',tom:de?'Morgen':'Tomorrow'};

  /* Gezeitenkurve wie in der Radio-App: Kurve des Tages, Strich für jetzt, Hoch- und Niedrigwasser, Badefenster */
  function drawTide(box,td){
    var now=Date.now()/1000,day0=Math.floor((now+10800)/86400)*86400-10800,day1=day0+86400;
    var ev=td.events||[],next=ev.filter(function(e){return e.ts>now}),today=ev.filter(function(e){return e.ts>=day0&&e.ts<day1});
    var nx=next[0];
    function q(k){return box.querySelector('[data-k="'+k+'"]')}
    q('tnow').textContent=nx?(nx.kind==='high'?L.rise:L.fall)+' · '+(nx.kind==='high'?L.hi:L.lo)+' '+nx.time:'';
    var pts=(td.curve||[]).filter(function(p){return p[0]>=day0-3600&&p[0]<=day1+3600});
    if(pts.length>=4){
      var lv=pts.map(function(p){return p[1]}),mn=Math.min.apply(null,lv)-.2,mx=Math.max.apply(null,lv)+.2,Wd=340,H=120,top=18,bot=96;
      var X=function(t){return(t-day0)/86400*Wd},Y=function(v){return bot-(v-mn)/(mx-mn)*(bot-top)};
      var P=pts.map(function(p){return[X(p[0]),Y(p[1])]}),d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1);
      for(var i=0;i<P.length-1;i++){var p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
        d+=' C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+' '+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+' '+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1)}
      var swim='',swimTxt='',dh=today.filter(function(e){return e.kind==='high'&&e.ts>=day0+7*3600&&e.ts<=day0+18*3600&&e.ts+7200>now})[0];
      if(dh){var a=Math.max(dh.ts-7200,day0+7*3600,now),b=Math.min(dh.ts+7200,day0+18.5*3600);
        if(b>a){swim='<rect class="swimz" x="'+X(a)+'" y="'+(top-6)+'" width="'+(X(b)-X(a))+'" height="'+(bot-top+6)+'" rx="6"/>';swimTxt='🏊 '+L.swim+' '+hm(a)+' – '+hm(b)}}
      var labels=today.map(function(e){var x=Math.min(Math.max(X(e.ts),18),Wd-18),y=Y(e.level);
        return '<circle cx="'+X(e.ts)+'" cy="'+y+'" r="3.5" class="dot"/><text x="'+x+'" y="'+(e.kind==='high'?y-8:y+16)+'" text-anchor="middle">'+e.time+'</text>'}).join('');
      var nowX=X(now),ticks=[6,12,18].map(function(h){return'<text class="sm" x="'+X(day0+h*3600)+'" y="'+(H-4)+'" text-anchor="middle">'+('0'+h).slice(-2)+':00</text>'}).join('');
      q('tsvg').innerHTML=swim+'<path class="water" d="'+d+' L'+X(pts[pts.length-1][0])+' '+bot+' L'+X(pts[0][0])+' '+bot+'Z"/><path class="line" d="'+d+'"/>'+
        '<line class="now" x1="'+nowX+'" x2="'+nowX+'" y1="'+(top-8)+'" y2="'+bot+'"/><text class="sm" x="'+Math.min(nowX,Wd-14)+'" y="'+(top-10)+'" text-anchor="middle">'+L.now+'</text>'+labels+ticks;
      q('tswim').hidden=!swimTxt;q('tswim').textContent=swimTxt;
    }
    q('tev').innerHTML=today.map(function(e){return'<div class="'+(e.ts<now?'past':'')+'"><b>'+e.time+'</b>'+(e.kind==='high'?L.hi:L.lo)+'</div>'}).join('');
    var tom=ev.filter(function(e){return e.ts>=day1&&e.ts<day1+86400});
    q('tmore').textContent=tom.length?L.tom+': '+tom.map(function(e){return(e.kind==='high'?'▲ ':'▼ ')+e.time}).join('  '):'';
    return nx;
  }

  var wxPill=document.querySelector('.wxpill'),sec=document.querySelector('[data-wx]'),sec2=sec&&sec.closest('section');
  if(wxPill||sec){
    fetch('/api/weather').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
      var f=j.forecast,c=f.current,d=f.daily,s=j.marine||{},w=wc(c.weather_code),nx=null;
      if(sec2){
        var q=function(k){return sec2.querySelector('[data-k="'+k+'"]')};
        q('ico').textContent=w.ico;q('temp').textContent=n(c.temperature_2m)+' °C';
        q('hl').textContent=n(d.temperature_2m_min[0])+'° – '+n(d.temperature_2m_max[0])+'°';
        q('rain').textContent=n(d.precipitation_probability_max[0]||0)+' %';
        q('wind').textContent=n(c.wind_speed_10m)+' km/h '+dir(c.wind_direction_10m);
        q('hum').textContent=n(c.relative_humidity_2m)+' %';
        q('sea').textContent=s.current&&s.current.sea_surface_temperature!=null?n(s.current.sea_surface_temperature,1)+' °C':'–';
        q('waves').textContent=s.daily&&s.daily.wave_height_max?n(s.daily.wave_height_max[0],1)+' m':'–';
        q('sun').textContent='↑ '+d.sunrise[0].slice(11,16)+' · ↓ '+d.sunset[0].slice(11,16);
        q('upd').textContent=w.txt+' · '+(de?'Stand ':'As of ')+(c.time||'').slice(11,16)+(de?' Uhr':'');
        if(j.week&&j.week.length){
          q('days').innerHTML=j.week.map(function(x,i){var v=wc(x.code),dt=new Date(x.date+'T12:00:00+03:00');
            var nm=i===0?L.today:i===1?L.tom:dt.toLocaleDateString(loc,{weekday:'short',day:'numeric',month:'numeric',timeZone:TZ});
            return '<div class="wx-day"><b>'+nm+'</b><span class="wx-ico" title="'+v.txt+'">'+v.ico+'</span><span class="wx-t">'+n(x.tmax)+'° <i>'+n(x.tmin)+'°</i></span>'+
              '<span>💧 '+n(x.rainProb)+' %</span><span>💨 '+n(x.wind)+' '+dir(x.windDir)+'</span><span>UV '+n(x.uv)+'</span></div>'}).join('');
        }else{q('days').hidden=true;sec.classList.add('noweek')}
        try{nx=drawTide(sec2.querySelector('.wx-tide'),j.tide)}catch(e){}
      }else if(j.tide&&j.tide.events){
        var now=Date.now()/1000;nx=(j.tide.events||[]).filter(function(e){return e.ts>now})[0];
      }
      if(wxPill){
        wxPill.querySelector('.wp-w').textContent=w.ico+' '+n(c.temperature_2m)+'°';
        wxPill.querySelector('.wp-t').textContent=nx?'🌊 '+(nx.kind==='high'?L.hi:L.lo)+' '+nx.time:'';
        wxPill.hidden=false;
      }
    }).catch(function(){if(sec2){var u=sec2.querySelector('[data-k="upd"]');if(u)u.textContent=de?'Wetterdaten gerade nicht verfügbar.':'Weather data currently unavailable.'}});
  }

  /* Meldungen aus dem Fumba Town Radio */
  var rn=document.querySelector('[data-rnews]');
  if(rn){
    var list=rn.querySelector('[data-k="list"]'),chips=[].slice.call(rn.querySelectorAll('.chip')),all=[],cat='zanzibar',pb=rn.querySelector('.rn-play'),audio=null;
    function when(t){var dt=new Date(t);return dt.toLocaleString(loc,{weekday:'short',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit',timeZone:TZ})}
    function draw(){
      var rows=all.filter(function(s){return s.cat===cat});
      list.innerHTML=rows.length?rows.map(function(s){
        return '<article class="rn"><span class="nmeta">'+when(s.time)+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.text)+'</p>'+
          '<p class="small muted src">'+(de?'Quelle':'Source')+': '+s.sources.map(function(x){return'<a href="'+esc(x.url)+'" rel="noopener">'+esc(x.name)+'</a>'}).join(', ')+'</p></article>'}).join(''):
        '<p class="muted">'+(de?'Gerade keine Meldungen.':'No items right now.')+'</p>';
    }
    chips.forEach(function(c){c.addEventListener('click',function(){chips.forEach(function(x){x.classList.remove('on')});c.classList.add('on');cat=c.dataset.cat;draw()})});
    fetch('/api/news?lang='+lang).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
      all=d.stories||[];draw();
      if(d.bulletin){pb.hidden=false;pb.addEventListener('click',function(){
        if(!audio){audio=new Audio(d.bulletin.audio);audio.addEventListener('ended',function(){pb.firstChild.textContent='▶ '})}
        if(audio.paused){audio.play();pb.firstChild.textContent='❚❚ '}else{audio.pause();pb.firstChild.textContent='▶ '}})}
    }).catch(function(){list.innerHTML='<p class="muted">'+(de?'Meldungen gerade nicht verfügbar.':'News currently unavailable.')+'</p>'});
  }
})();
