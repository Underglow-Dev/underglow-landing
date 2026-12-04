# UnderGlow landing

**underglow.dev** is the Render static site `underglow-web` (public, deploys from `main`). Build command:
`mkdir -p public && cp *.html *.css *.js *.svg *.woff2 *.txt *.xml public/ && (cp *.png public/ 2>/dev/null || true)` (publish folder `public`). A new top-level file type must be added there.

`server.mjs` is the password-gated copy (Render web service `underglow-site`, free plan, its onrender.com address only).

- Password: set `LANDING_PASSWORD` in the Render dashboard (any username). Unset = 401 for everyone.
- Launch: set `LANDING_PUBLIC=1` (removes the gate and noindex). Then consider a paid plan (free plan sleeps after 15 min idle; first visit takes ~30 s).
- `locked/` is the placeholder published by the old static site `underglow-landing` so its onrender.com URL stays closed.

## The page

The app for builders: people who make small apps and want to use them easily. Build with AI agents, test every change, then keep the app
running on your own computer (UnderGlow's hosting). Hosting is the main story.

- `index.html`: hero (a real screenshot of the Home screen, `hero-home.png`: demo apps on a throwaway data folder, no personal data), who it is for, the loop (ask, build, test, keep running),
  hosting features, the usual way vs. UnderGlow, building with AI, pricing (Self-hosted, $28/month), FAQ, waitlist.
- `style.css`: every page's styles (home and legal). No inline styles or scripts: the pages' CSP forbids them (`img-src 'self' data:` for the small icons).
- `site.js`: scroll reveals, header shadow, the hosting demo. No tracking, respects reduced motion.
- `og-image.png`: the link preview picture (1200x630) for social sites and YouTube.
- `waitlist.js`: the waitlist forms and one page view per visit (Supabase, publishable key, variant `builders`). Each new signup is rate limited and emailed by the database (trigger + edge function `waitlist-mail`, UnderGlow repo `docs/waitlist.md`).
- `geist.woff2`: the typeface (SIL OFL, listed on `credits.html`).
- Legal: `terms.html`, `privacy.html`, `credits.html`. Plain-language drafts: have a lawyer review them and add real contact details before launch.
  The server also serves `/terms` etc. without `.html`.

Everything on the page must be true of the app today: hosting runs on the user's own computer, reachable on their network and through their own
Tailscale; nothing is put on the public internet.

## Try it

`PORT=7870 LANDING_PUBLIC=1 NO_CACHE=1 node server.mjs` (NO_CACHE stops the browser keeping old files while you work).
