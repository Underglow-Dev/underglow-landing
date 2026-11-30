// Download page: points the button at the newest Windows installer on the public releases repo
// (a stable release if there is one, else the newest beta) and shows the after-checkout note (?billing=success|canceled).
(function () {
  'use strict';
  var REPO = 'Underglow-Dev/underglow-releases';
  var SETUP = /^UnderGlow-Setup-(\d+\.\d+\.\d+)\.exe$/;

  function pick(list) {
    var ok = (Array.isArray(list) ? list : []).filter(function (r) { return r && !r.draft; });
    var withExe = function (r) { return (r.assets || []).some(function (a) { return SETUP.test(a.name); }); };
    var rel = ok.filter(function (r) { return !r.prerelease && withExe(r); })[0] || ok.filter(withExe)[0];
    if (!rel) return null;
    var a = rel.assets.filter(function (x) { return SETUP.test(x.name); })[0];
    return { url: a.browser_download_url, version: SETUP.exec(a.name)[1], size: a.size };
  }

  function run() {
    var billing = new URLSearchParams(location.search).get('billing');
    document.querySelectorAll('[data-billing]').forEach(function (el) { el.hidden = el.getAttribute('data-billing') !== billing; });

    var btn = document.querySelector('[data-dl]'), ver = document.querySelector('[data-dlver]');
    if (!btn) return;
    fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=15', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (list) {
        var got = pick(list);
        if (!got) throw new Error('no installer');
        btn.href = got.url;
        if (ver) ver.textContent = 'Version ' + got.version + (got.size ? ' · ' + Math.round(got.size / 1048576) + ' MB' : '');
      })
      .catch(function () { if (ver) ver.textContent = 'Opens the downloads page.'; }); // the button already points at the releases page
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
