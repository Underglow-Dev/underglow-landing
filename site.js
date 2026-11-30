// Page polish: scroll reveals, header shadow, current year, and the hero's little show (a hover moves across the servers, the phone opens each one).
// No tracking, no network. Respects reduced motion.
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) root.classList.add('anim');

  function reveals() {
    var els = d.querySelectorAll('.reveal');
    if (reduce || !('IntersectionObserver' in window)) { for (var i = 0; i < els.length; i++) els[i].classList.add('in'); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  function header() {
    var top = d.querySelector('.top'); if (!top) return;
    var f = function () { top.classList.toggle('stuck', window.scrollY > 8); };
    f(); window.addEventListener('scroll', f, { passive: true });
  }

  // the drawn app: a hover walks over the servers; the phone shows the one under it
  var COLORS = { 'Book Club': '#1f7a4d', 'Package tracker': '#2563eb', 'Family recipes': '#ea580c', 'Shop dashboard': '#7c3aed', 'Discord bot': '#db2777' };
  function hero() {
    var grid = d.querySelector('[data-grid]'), tip = d.querySelector('[data-tip]'), phone = d.querySelector('[data-phone]'), title = d.querySelector('[data-ptitle]'), addr = d.querySelector('[data-addr]'), clock = d.querySelector('.clock');
    if (clock) { var t = function () { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }; t(); setInterval(t, 15000); }
    if (!grid || !tip) return;
    var srv = grid.querySelectorAll('.srv[data-name]'), i = 0, body = grid.parentElement;
    function show(n) {
      for (var k = 0; k < srv.length; k++) srv[k].classList.toggle('hot', k === n);
      var s = srv[n], b = body.getBoundingClientRect(), r = s.getBoundingClientRect();
      tip.querySelector('b').textContent = s.getAttribute('data-name');
      tip.querySelector('span').textContent = s.getAttribute('data-up') + ' · port ' + s.getAttribute('data-port');
      tip.classList.add('on');
      tip.style.transform = 'translate(' + Math.round(r.left - b.left + r.width / 2 - tip.offsetWidth / 2) + 'px,' + Math.round(r.bottom - b.top + 8) + 'px)';
      if (phone) { var c = COLORS[s.getAttribute('data-name')] || '#1f7a4d'; phone.style.setProperty('--pa', c); title.textContent = s.getAttribute('data-name'); addr.textContent = '192.168.1.20:' + s.getAttribute('data-port'); }
    }
    show(0);
    if (reduce) return;
    setInterval(function () { if (d.hidden) return; i = (i + 1) % srv.length; show(i); }, 2600);
    window.addEventListener('resize', function () { show(i); });
  }

  function go() {
    var y = d.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
    reveals(); header(); hero();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
})();
