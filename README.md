# realevr.com

Static marketing site for REALEVR, which makes virtual property tours in Uganda. It is plain HTML, CSS and JS with no build step.

- `index.html`, `styles.css`, `main.js`: the site
- `404.html`: not-found page
- `family-tree/`: the My Family Tree demo, a built copy of the demo build from [REALEVR/kinweb](https://github.com/REALEVR/kinweb). Don't edit it here. To update it, run `DEMO_BASE=/family-tree/ npm run build:demo -w client` in that repo, then replace this folder with `client/dist-demo/`. Every family in it is invented, and it's kept out of search engines (`noindex`).
- `vercel.json`: hosting config (redirects for old `/RVR/...` URLs, security and cache headers)

Preview locally with `python3 -m http.server 8000` and open http://localhost:8000.

Deployed on Vercel. Any push to `main` redeploys automatically once the project is connected to this repo.
