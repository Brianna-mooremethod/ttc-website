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
