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
  var ticks=sec.querySelectorAll('.lt-tick'),imgs=sec.querySelectorAll('.lt-photo img');
  var S=1991,E=2026,timer=null,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(y){
    yEl.textContent=y; fill.style.width=((y-S)/(E-S)*100)+'%';
    ticks.forEach(function(t){t.classList.toggle('on',+t.dataset.y<=y)});
    var m=null; data.forEach(function(d){if(d[0]<=y)m=d});
    if(m&&cap.dataset.y!=m[0]){cap.classList.add('fade');setTimeout(function(){cap.textContent=m[1];cap.dataset.y=m[0];cap.classList.remove('fade')},300);
      imgs.forEach(function(i){i.classList.toggle('on',+i.dataset.y===m[0])});}
    return data.some(function(d){return d[0]===y});
  }
  function run(){
    clearTimeout(timer); sec.classList.remove('done');
    if(reduce){show(E);sec.classList.add('done');return;}
    var y=S; (function step(){var hit=show(y); if(y>=E){sec.classList.add('done');return;} y++; timer=setTimeout(step,hit?1500:150);})();
  }
  show(S);
  sec.querySelector('[data-lt-replay]').addEventListener('click',run);
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){run();io.disconnect();}},{threshold:.35});io.observe(sec);}else run();
})();
