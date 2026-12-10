// TTC website behavior: opening intro + donation picker.
(function () {
  // ---------- Opening intro ----------
  // Choose with ?intro=crest | montage | legacy | brotherhood | none  (default: crest)
  var DEFAULT_INTRO = 'crest';
  var params = new URLSearchParams(location.search);
  var choice = (params.get('intro') || DEFAULT_INTRO).toLowerCase();
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var root = document.getElementById('intro-root');
  var tpl = document.getElementById('intro-' + choice);
  var timers = [];

  function finish() {
    timers.forEach(clearTimeout);
    timers = [];
    root.innerHTML = '';
    document.body.classList.remove('intro-on');
  }

  if (tpl && !reduce && choice !== 'none') {
    root.appendChild(tpl.content.cloneNode(true));
    document.body.classList.add('intro-on');
    root.querySelectorAll('[data-skip]').forEach(function (b) { b.addEventListener('click', finish); });
    timers.push(setTimeout(finish, parseInt(tpl.dataset.duration, 10) || 7000));
    if (choice === 'legacy') runCounter();
  }

  function runCounter() {
    var yearEl = root.querySelector('[data-year]');
    var bar = root.querySelector('[data-progress]');
    var cap = root.querySelector('[data-caption]');
    function caption(y) {
      return y < 1998 ? 'Founded October 3, 1991 at Morgan State University'
        : y < 2007 ? 'Serving Baltimore, D.C., Philadelphia, California & the Tri-State'
        : y < 2017 ? 'Community Service · Mentorship · Brotherhood · Entrepreneurship'
        : y < 2024 ? 'Developing men of purpose, integrity and impact'
        : 'Funding scholarships for Morgan State freshmen';
    }
    function tick(y) {
      yearEl.textContent = y;
      bar.style.width = Math.round(((y - 1991) / 35) * 100) + '%';
      cap.textContent = caption(y);
      if (y < 2026) {
        var left = 2026 - y;
        timers.push(setTimeout(function () { tick(y + 1); }, left < 6 ? 170 : left < 12 ? 110 : 65));
      }
    }
    timers.push(setTimeout(function () { tick(1991); }, 700));
    timers.push(setTimeout(function () {
      root.querySelector('[data-counting]').hidden = true;
      root.querySelector('[data-final]').hidden = false;
    }, 4900));
  }

  // ---------- Donation picker ----------
  var state = { f: 'monthly', a: '50' };
  var label = document.getElementById('donate-label');
  document.querySelectorAll('.pick').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var g = btn.dataset.group;
      state[g] = btn.dataset.value;
      document.querySelectorAll('.pick[data-group="' + g + '"]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      if (label) {
        label.textContent = 'Donate' + (state.a === 'Other' ? '' : ' $' + state.a) + (state.f === 'monthly' ? ' Monthly' : '');
      }
    });
  });
})();

// ---------- Phone menu ----------
(function () {
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;
  function open() { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.body.classList.add('menu-open'); menu.querySelector('.mm-close').focus(); }
  function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); }
  btn.addEventListener('click', open);
  menu.querySelector('.mm-close').addEventListener('click', close);
  menu.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) close(); });
})();

/* Tap to pause the About timeline on phones */
document.querySelectorAll('.tl-viewport').forEach(function(v){v.addEventListener('click',function(){v.classList.toggle('paused')})});

/* About: counting legacy timeline (1991 -> 2026) */
(function(){
  var sec=document.getElementById('legacy-timeline'); if(!sec) return;
  var p=new URLSearchParams(location.search);
  var slide=document.getElementById('timeline');
  if(p.get('timeline')==='slide'){sec.remove();return;} else if(slide){slide.remove();}
  var data=JSON.parse(sec.querySelector('[data-lt-data]').textContent);
  var yEl=sec.querySelector('[data-lt-year]'),fill=sec.querySelector('[data-lt-fill]'),cap=sec.querySelector('[data-lt-cap]');
  var ticks=sec.querySelectorAll('.lt-tick');
  var S=1991,E=2026,timer=null,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(y){
    yEl.textContent=y; fill.style.width=((y-S)/(E-S)*100)+'%';
    ticks.forEach(function(t){t.classList.toggle('on',+t.dataset.y<=y)});
    var m=null; data.forEach(function(d){if(d[0]<=y)m=d});
    if(cap&&m&&cap.dataset.y!=m[0]){cap.classList.add('fade');setTimeout(function(){cap.textContent=m[1];cap.dataset.y=m[0];cap.classList.remove('fade')},300);
    }
    return data.some(function(d){return d[0]===y});
  }
  function run(){
    clearTimeout(timer); sec.classList.remove('done');
    if(reduce){show(E);sec.classList.add('done');return;}
    var y=S; (function step(){show(y); if(y>=E){timer=setTimeout(function(){y=S;step();},2600);return;} y++; timer=setTimeout(step,260);})();
  }
  show(S);
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){run();io.disconnect();}},{threshold:.35});io.observe(sec);}else run();
})();

/* About gallery: show more + lightbox */
(function(){
  var g=document.querySelector('[data-gallery]'); if(!g) return;
  var more=document.querySelector('[data-gal-more]'); if(more) more.addEventListener('click',function(){g.classList.add('all')});
  var lb=document.querySelector('[data-lightbox]'),img=lb.querySelector('img'),cap=lb.querySelector('figcaption');
  var items=[].slice.call(g.querySelectorAll('[data-full]')),cur=0;
  function open(i){cur=(i+items.length)%items.length;var b=items[cur];img.src=b.dataset.full;img.alt=b.querySelector('img').alt;cap.textContent=b.querySelector('img').alt;lb.hidden=false;document.body.style.overflow='hidden';}
  function close(){lb.hidden=true;document.body.style.overflow='';items[cur].focus();}
  items.forEach(function(b,i){b.addEventListener('click',function(){open(i)})});
  lb.querySelector('.lb-close').addEventListener('click',close);
  lb.querySelector('.lb-prev').addEventListener('click',function(){open(cur-1)});
  lb.querySelector('.lb-next').addEventListener('click',function(){open(cur+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')open(cur-1);if(e.key==='ArrowRight')open(cur+1);});
})();

/* Event card slideshows */
document.querySelectorAll('[data-slides]').forEach(function(box){
  var imgs=box.querySelectorAll('img'),dots=box.querySelector('.cs-dots'),i=0,t;
  imgs.forEach(function(_,n){var d=document.createElement('i');d.addEventListener('click',function(){go(n);restart()});dots.appendChild(d)});
  function go(n){i=(n+imgs.length)%imgs.length;imgs.forEach(function(im,k){im.classList.toggle('on',k===i)});[].forEach.call(dots.children,function(d,k){d.classList.toggle('on',k===i)})}
  function restart(){clearInterval(t);if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)t=setInterval(function(){go(i+1)},4000)}
  box.querySelector('.cs-prev').addEventListener('click',function(){go(i-1);restart()});
  box.querySelector('.cs-next').addEventListener('click',function(){go(i+1);restart()});
  var x0=null;box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  box.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));restart()}x0=null});
  go(0);restart();
});

/* Testimony video cover */
document.querySelectorAll('[data-tvid]').forEach(function(box){
  var v=box.querySelector('video'),c=box.querySelector('.tvid-cover');
  c.addEventListener('click',function(){box.classList.add('playing');v.controls=true;v.play();v.focus();});
  v.addEventListener('ended',function(){box.classList.remove('playing');v.controls=false;v.currentTime=0;});
});

/* Donate panel: works on every device (no email app needed) */
(function(){
  var btns=document.querySelectorAll('[data-give]'); if(!btns.length) return;
  var m=document.createElement('div'); m.className='give-modal'; m.hidden=true;
  m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','give-title');
  m.innerHTML='<div class="give-card"><button type="button" class="give-close" aria-label="Close">&times;</button>'+
    '<div class="give-eyebrow">THANK YOU FOR GIVING</div><h2 id="give-title">Online giving is almost ready.</h2>'+
    '<p>Our secure online donation page is being set up. In the meantime, email us and we’ll reply with a safe way to give<span data-give-amt></span>.</p>'+
    '<div class="give-email"><span>support@ttc1991.com</span><button type="button" data-copy>Copy</button></div>'+
    '<a class="give-btn" data-mail href="#">Open my email app</a>'+
    '<p class="give-alt">Prefer to give items? <a href="https://www.amazon.com/registries/gl/guest-view/DRNN11CCBJGR" target="_blank" rel="noopener">Shop our Amazon wish list</a>.</p></div>';
  document.body.appendChild(m);
  var amt=m.querySelector('[data-give-amt]'),mail=m.querySelector('[data-mail]'),copy=m.querySelector('[data-copy]'),last=null;
  function open(e){e.preventDefault(); last=e.currentTarget;
    var t=(last.textContent||'').trim(); var gift=/\$/.test(t)?t.replace(/^Donate\s*/,'').replace(/^Give\s*/,''):'';
    amt.textContent=gift?' (your gift: '+gift+')':'';
    mail.href='mailto:support@ttc1991.com?subject='+encodeURIComponent('I would like to donate to TTC'+(gift?' - '+gift:''));
    m.hidden=false; document.body.style.overflow='hidden'; m.querySelector('.give-close').focus();}
  function close(){m.hidden=true; document.body.style.overflow=''; if(last) last.focus();}
  btns.forEach(function(b){b.addEventListener('click',open)});
  m.querySelector('.give-close').addEventListener('click',close);
  m.addEventListener('click',function(e){if(e.target===m)close()});
  document.addEventListener('keydown',function(e){if(!m.hidden&&e.key==='Escape')close()});
  copy.addEventListener('click',function(){
    var done=function(){copy.textContent='Copied!';setTimeout(function(){copy.textContent='Copy'},1800)};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText('support@ttc1991.com').then(done,function(){})}
    else{var r=document.createRange();r.selectNodeContents(m.querySelector('.give-email span'));var s=getSelection();s.removeAllRanges();s.addRange(r);done();}
  });
})();
