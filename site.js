// Page polish: scroll reveals, header shadow, current year.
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

  // "Everything you run, at a glance": a working copy of the Home details. Pick an app, start / stop / restart it, read its log, see its settings.
  var APPS = {
    book: { name: 'Book Club', port: 8100, up: 'up 3 days', on: true, folder: 'C:\\Apps\\book-club', cmd: 'npm start',
      log: ['> book-club@1.4.0 start', '> node server.js', 'Listening on 0.0.0.0:8100', 'GET / 200 12ms', 'GET /vote 200 8ms', 'POST /vote 201 15ms  (Anna voted: Project Hail Mary)', 'GET /members 200 6ms'] },
    track: { name: 'Package tracker', port: 8101, up: 'up 26 hours', on: true, folder: 'C:\\Apps\\tracker', cmd: 'python app.py',
      log: [' * Serving Flask app "tracker"', ' * Running on http://0.0.0.0:8101', 'Checked 5 packages: 1 out for delivery', '"GET / HTTP/1.1" 200', 'UPS 1Z84A…: Out for delivery (Columbus, OH)', '"GET /api/packages HTTP/1.1" 200'] },
    food: { name: 'Family recipes', port: 8102, up: 'up 9 days', on: true, folder: 'C:\\Apps\\recipes\\dist', cmd: 'Serve a folder of files',
      log: ['Serving C:\\Apps\\recipes\\dist on port 8102', 'GET /index.html 200', 'GET /recipes/lasagna.html 200', 'GET /search?q=pancakes 200', 'GET /recipes/pancakes.html 200'] },
    shop: { name: 'Shop dashboard', port: 8103, up: 'up just now', on: false, folder: 'C:\\Apps\\shop-dash', cmd: 'npm run start',
      log: ['> shop-dash@0.9.2 start', '> node index.js', 'Listening on 0.0.0.0:8103', 'Synced 37 orders from the till', 'Low stock: 5 items'] }
  };
  function dash() {
    var box = d.querySelector('[data-dash]'); if (!box) return;
    var q = function (s) { return box.querySelector(s); }, cur = 'book', view = '', busy = false, toastT = 0;
    var tiles = box.querySelectorAll('.m[data-app]'), scr = box.querySelectorAll('[data-scr]'), ov = function (k) { return q('[data-ov="' + k + '"]'); };
    function btn(act, label, pri) { var b = d.createElement('button'); b.type = 'button'; b.dataset.act = act; b.textContent = label; if (pri) b.className = 'pri'; if (view === act) b.className += ' act'; if (busy && act !== 'logs' && act !== 'edit') b.disabled = true; return b; }
    function toast(t) { var el = q('[data-dtoast]'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 1600); }
    function draw() {
      var a = APPS[cur];
      for (var i = 0; i < tiles.length; i++) { var k = tiles[i].dataset.app, t = APPS[k]; tiles[i].classList.toggle('sel', k === cur); tiles[i].setAttribute('aria-selected', String(k === cur)); tiles[i].classList.toggle('ok', t.on); tiles[i].classList.toggle('off', !t.on); tiles[i].classList.toggle('busy', !!t.busy); }
      for (var j = 0; j < scr.length; j++) scr[j].classList.toggle('on', scr[j].dataset.scr === cur && a.on);
      ov('off').classList.toggle('on', !a.on && !a.busy && !view);
      ov('busy').classList.toggle('on', !!a.busy && !view); q('[data-busyw]').textContent = a.busy || '';
      var lg = ov('logs'); lg.classList.toggle('on', view === 'logs'); if (view === 'logs') { lg.textContent = a.log.join('\n'); lg.scrollTop = lg.scrollHeight; }
      ov('edit').classList.toggle('on', view === 'edit');
      q('[data-ename]').textContent = a.name; q('[data-efolder]').textContent = a.folder; q('[data-ecmd]').textContent = a.cmd; q('[data-eport]').textContent = a.port;
      q('[data-durl]').textContent = '192.168.1.20:' + a.port;
      q('[data-dname]').textContent = a.name;
      var stt = q('[data-dstate]'); stt.className = 'live' + (a.busy ? ' busy' : a.on ? '' : ' off');
      stt.lastChild.textContent = a.busy ? a.busy : a.on ? 'Running \u00b7 ' + a.up : 'Stopped';
      var ad = q('[data-daddr]'); ad.textContent = '';
      if (a.on && !a.busy) ['192.168.1.20', '100.101.4.7'].forEach(function (ip) { var b = d.createElement('button'); b.type = 'button'; b.dataset.copy = ip + ':' + a.port; b.textContent = ip + ':' + a.port; b.title = 'Click to copy'; ad.appendChild(b); });
      else { var n = d.createElement('span'); n.className = 'none'; n.textContent = a.busy ? 'Getting ready…' : 'Not reachable while stopped'; ad.appendChild(n); }
      var bs = q('[data-dbtns]'); bs.textContent = '';
      if (a.on) { bs.appendChild(btn('open', 'Open', true)); bs.appendChild(btn('restart', 'Restart')); bs.appendChild(btn('stop', 'Stop')); }
      else bs.appendChild(btn('start', 'Start', true));
      bs.appendChild(btn('logs', 'Logs')); bs.appendChild(btn('edit', 'Edit'));
    }
    function run(k, word, then) { var a = APPS[k]; a.busy = word; busy = true; view = ''; draw(); setTimeout(function () { a.busy = ''; busy = false; then(a); draw(); }, 1100); }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('.m[data-app]');
      if (t) { if (busy) return; cur = t.dataset.app; view = ''; return draw(); }
      var c = e.target.closest('[data-copy]');
      if (c) { try { navigator.clipboard.writeText('http://' + c.dataset.copy); } catch (x) {} return toast('Copied http://' + c.dataset.copy); }
      if (e.target.closest('[data-shot]') && APPS[cur].on && !view && !busy) return toast('Opens ' + APPS[cur].name + ' in the built-in browser');
      var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
      var act = b.dataset.act, a = APPS[cur];
      if (act === 'logs' || act === 'edit') { view = view === act ? '' : act; return draw(); }
      if (act === 'open') return toast('Opens ' + a.name + ' in the built-in browser');
      if (act === 'stop') { a.on = false; view = ''; draw(); return toast(a.name + ' stopped'); }
      if (act === 'start') return run(cur, 'Starting…', function (x) { x.on = true; x.up = 'up just now'; x.log = x.log.concat(['Started again.', 'Listening on 0.0.0.0:' + x.port]); });
      if (act === 'restart') return run(cur, 'Restarting…', function (x) { x.up = 'up just now'; x.log = x.log.concat(['Restarted.', 'Listening on 0.0.0.0:' + x.port]); });
    });
    draw();
  }

  function go() {
    var y = d.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
    reveals(); header(); dash();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
})();
