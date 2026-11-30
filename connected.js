// Where a "Sign in with Google" (or another connector sign-in) ends: UnderGlow's sign-in relay sends the browser here with ?s=<result>.
// On success the tab tries to close itself; browsers only allow that for tabs a script opened, so the text says to close it otherwise.
(function () {
  var s = (new URLSearchParams(location.search).get('s') || 'ok').toLowerCase();
  var M = {
    ok: ['Connected to UnderGlow', 'You can close this tab and go back to UnderGlow.'],
    cancelled: ['Sign-in cancelled', 'Nothing was connected. You can close this tab.'],
    expired: ['Sign-in expired', 'Start again from UnderGlow (Settings → Connectors).'],
    invalid: ['Sign-in link not valid', 'Start again from UnderGlow.'],
    failed: ['Google did not finish the sign-in', 'Go back to UnderGlow and try again.'],
    setup: ['Not set up yet', 'Google sign-in is not configured on the server.']
  };
  var m = M[s] || M.failed, ok = s === 'ok', d = document;
  d.title = m[0] + ' · UnderGlow';
  d.getElementById('title').textContent = m[0];
  d.getElementById('text').textContent = m[1];
  var mark = d.getElementById('mark'); mark.textContent = ok ? '✓' : '!'; if (!ok) mark.classList.add('bad');
  if (ok) setTimeout(function () { try { window.close(); } catch (e) {} }, 1200);
})();
