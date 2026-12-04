// One anonymous page view per visit (per tab session): channel (utm_source or ?ref=), referrer host and landing page. No cookies, no personal data.
(() => {
  try {
    if (sessionStorage.getItem('ug_pv')) return;
    sessionStorage.setItem('ug_pv', '1');
    const KEY = 'sb_publishable_LCj5aMTnYa_i92t-gcL7cg_p8viWvyO', q = new URLSearchParams(location.search);
    const channel = (q.get('utm_source') || q.get('ref') || 'direct').slice(0, 40);
    const refHost = ((document.referrer.split('/')[2] || '-').replace(/^www\./, '')).slice(0, 40);
    const page = (location.pathname.replace(/\.html$/, '') || '/').slice(0, 60);
    fetch('https://ncqgxouiekxpiqxnmdwo.supabase.co/rest/v1/page_views', { method: 'POST', keepalive: true,
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ variant: 'builders', source: channel + '|r:' + refHost + '|p:' + page, mobile: innerWidth < 760 }) }).catch(() => {});
  } catch {}
})();
