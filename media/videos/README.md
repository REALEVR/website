# RealEVR videos on realevr.com

Eight videos (16 Dec 2026), web-sized (720p, about 14 MB in all), with poster images, and `hq-videos.js`, which adds them to the live site and keeps them in step with what a visitor is looking at.

| What the visitor is looking at | Videos shown first |
|---|---|
| 3D office: Estates zone, gallery Apartments / Real estate rooms, `/estates`, estate projects | Kampala homes (2 min), then rent, sale, short stays |
| Gallery Land & sites room, land projects | Homes for sale, then the Kampala homes video |
| 3D office: 360° tours, scanning, VR, art, services, your project zones; `/services`, `/projects`, `/industries`, `/art-works` | 360° virtual tours, then the RealEVR trailer |
| 3D office: Heritage zone, gallery Museums & heritage room, museum projects | African Heritage Tours, then 360° tours |
| 3D office: Reception, AI, reviews, online stores; `/about`, `/contact`, `/faq` | What RealEVR does (trailer) |
| A link such as `realevr.com/?looking=rent` (rent, buy, stay, estates, tours, heritage, family, about) | Opens the panel on that topic |

The visitor can pick another topic in the panel at any time. Pages also get a small strip of the matching videos under their introduction (estates, services, projects, about, industries, art works), and the text version of the home page gets one under each matching heading.

## Putting it on the live site

The live site is the Node app on the Asura hosting account (`/home/realevr/realevr-node-app`). Add this line just before `</body>` in `public/index.html` and in the shared layout that `app.js` uses for the other pages:

```html
<script src="https://realevr-phi.vercel.app/media/videos/hq-videos.js" defer></script>
```

`app.js` reads `index.html` on each request, so the home page needs no restart. The other pages may need the Node app restarted in DirectAdmin if the layout lives in `app.js`.

If the site sends a Content-Security-Policy header, allow `https://realevr-phi.vercel.app` for `script-src` and `media-src` (and `img-src`), or copy this folder to `public/media/videos/` on the server and point the script tag there instead; the script loads the videos from its own folder.

Test pages: `/media/videos/` (the full library) and `/media/videos/demo` (a copy of the site's zone label and gallery rooms, to watch the videos follow the visitor).

## Search engines and AI answers (SEO, AEO, GEO)

Built by `tools/build_videos_page.py` from one list of the eight videos (rerun it after any change):

- `index.html` (served at `/media/videos/`): a readable page with each video's title, description and a "What's in this video" summary, plus seven plain questions and answers (renting, buying and short stays in Kampala, 360° tours, who makes them in Uganda, African Heritage Tours, starting a family tree). It carries schema.org data: the organisation, a VideoObject for each video (name, description, thumbnail, upload date, duration, file address, summary) and an FAQPage.
- `sitemap-videos.xml`: a video sitemap for Google.
- `videos-ld.json`: the same VideoObject data; `hq-videos.js` adds it to any page that shows a video strip.
- `llms-videos.txt`: a short Videos section for AI assistants.

To finish on the live site:

1. Add `Sitemap: https://realevr.com/media/videos/sitemap-videos.xml` to robots.txt.
2. Append the contents of `llms-videos.txt` to the site's `/llms.txt`.
3. Add `https://realevr.com/media/videos/` to the site's own sitemap and link it from the footer ("Videos").

All facts come from realevr.com and estates.realevr.com as checked on 16 December 2026; prices carry that date.
