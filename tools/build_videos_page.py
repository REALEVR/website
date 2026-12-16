#!/usr/bin/env python3
"""Builds media/videos/index.html (readable video page with VideoObject and FAQ data)
and media/videos/sitemap-videos.xml from one list of videos. Run: python3 tools/build_videos_page.py"""
import json, html, pathlib

SITE = "https://realevr.com"
BASE = SITE + "/media/videos/"
DATE = "2026-12-16"
OUT = pathlib.Path(__file__).resolve().parent.parent / "media" / "videos"

V = [
  dict(id="rent", file="short-1-estates-for-rent", shape="tall", dur="PT35S", secs=35,
       title="Homes for rent in Kampala",
       desc="Seven homes for rent around Kampala, in Kyanja, Kyebando, Kiwatule, Kisaasi and Kungu Road, from UGX 650,000 a month. Photos, prices and details are on RealEVR Estates.",
       summary="The video shows seven rental homes one after another, each with its area and monthly rent: homes in Kyanja, Kyebando, Kiwatule, Kisaasi and on Kungu Road, starting from UGX 650,000 a month. Prices are as listed on RealEVR Estates on 16 December 2026. It ends with the address estates.realevr.com.",
       keys=["houses for rent in Kampala", "apartments for rent Kampala", "Kyanja", "Kisaasi", "Kiwatule", "RealEVR Estates"],
       link=("https://estates.realevr.com", "See the homes for rent on RealEVR Estates")),
  dict(id="sale", file="short-2-estates-for-sale", shape="tall", dur="PT23S", secs=23,
       title="Homes for sale in Kampala",
       desc="Four homes for sale around Kampala, in Kisaasi, Nakasero and Kira, from Mint Homes in Kisaasi to La Rose Royal in Nakasero. Prices and details are on RealEVR Estates.",
       summary="The video shows four homes for sale in Kisaasi, Nakasero and Kira, including Mint Homes in Kisaasi and La Rose Royal in Nakasero. Prices are as listed on RealEVR Estates on 16 December 2026.",
       keys=["houses for sale in Kampala", "apartments for sale Kampala", "Nakasero", "Kisaasi", "Kira", "RealEVR Estates"],
       link=("https://estates.realevr.com", "See the homes for sale on RealEVR Estates")),
  dict(id="stay", file="short-3-estates-short-stays", shape="tall", dur="PT23S", secs=23,
       title="Short stays in Kampala",
       desc="Furnished short stays around Kampala in Buwate, Muyenga and Najjera, from UGX 120,000 a night. Book a night or a week on RealEVR Estates.",
       summary="The video shows four furnished short-stay homes in Buwate, Muyenga and Najjera that can be booked by the night or the week, from UGX 120,000 a night as listed on RealEVR Estates on 16 December 2026.",
       keys=["short stay Kampala", "furnished apartments Kampala", "Muyenga", "Najjera", "Buwate", "RealEVR Estates"],
       link=("https://estates.realevr.com", "Book a short stay on RealEVR Estates")),
  dict(id="homes", file="long-1-estates-kampala-homes", shape="wide", dur="PT2M4S", secs=124,
       title="Homes in Kampala for rent, sale and short stays",
       desc="A two-minute look at the homes on RealEVR Estates in December 2026: 4 for sale, 7 for rent and 7 short stays around Kampala.",
       summary="Chapters: 0:00 intro; 0:04 homes for sale; 0:30 homes for rent; 1:14 short stays; 1:59 where to see every listing (estates.realevr.com). Prices are as listed on 16 December 2026.",
       keys=["Kampala real estate", "houses for rent Kampala", "apartments for sale Kampala", "Kampala short stay", "Uganda property"],
       link=("https://estates.realevr.com", "See every listing on RealEVR Estates")),
  dict(id="tours", file="short-4-realevr-360-tours", shape="tall", dur="PT18S", secs=18,
       title="360° virtual tours in Uganda",
       desc="RealEVR makes 360° virtual tours of hotels, schools, campuses, offices, homes and heritage sites, so people can step inside before they visit.",
       summary="The video explains how a RealEVR tour works: we shoot your space in 360°, stitch it into one walk-through, and you share one link on your website, WhatsApp and social media.",
       keys=["virtual tour Uganda", "360 virtual tour Kampala", "hotel virtual tour", "school virtual tour", "RealEVR"],
       link=("/contact", "Book a tour shoot")),
  dict(id="heritage", file="short-5-african-heritage-tours", shape="tall", dur="PT17S", secs=17,
       title="Uganda's heritage in 360°: RealEVR African Heritage Tours",
       desc="RealEVR African Heritage Tours captures museums and heritage sites in 360°, so visitors anywhere and classrooms at home can step inside.",
       summary="The video shows how a museum or heritage site can stay open to visitors every day, from anywhere, and how schools can take a heritage trip with no bus needed.",
       keys=["Uganda heritage", "Uganda museums", "virtual museum tour", "360 heritage tour", "RealEVR African Heritage Tours"],
       link=("/contact", "Talk to us about your museum or site")),
  dict(id="family", file="short-6-familytree", shape="tall", dur="PT12S", secs=12,
       title="Start your family tree with FamilyTree",
       desc="Ask the elders, write down the names they remember, and keep them together in one family tree. Free to start at familytree.floot.app.",
       summary="The video invites families home for the holidays to ask their elders about the family, write down the names they remember, and start a family tree for free on FamilyTree.",
       keys=["family tree", "genealogy Uganda", "know your roots", "family history", "FamilyTree"],
       link=("https://familytree.floot.app", "Start your family tree free")),
  dict(id="about", file="long-2-realevr-what-we-do", shape="wide", dur="PT35S", secs=35,
       title="What RealEVR does: 360° tours, heritage, homes and family trees",
       desc="RealEVR Technologies is a Kampala company that lets people step inside places before they visit: 360° virtual tours, African Heritage Tours, RealEVR Estates and FamilyTree.",
       summary="The video introduces RealEVR's work: 360° virtual tours for hotels, schools, campuses, offices and homes; African Heritage Tours for museums and heritage sites; RealEVR Estates for homes around Kampala; and FamilyTree to keep a family's names together.",
       keys=["RealEVR", "virtual tours Uganda", "Kampala", "360 tours", "Uganda heritage"],
       link=("/services", "See our services")),
]

FAQ = [
  ("Where can I find homes for rent in Kampala?",
   "RealEVR Estates (estates.realevr.com) lists homes for rent in Kyanja, Kyebando, Kiwatule, Kisaasi and on Kungu Road, with photos, prices and details. On 16 December 2026 rents started from UGX 650,000 a month."),
  ("Can I buy a home in Kampala through RealEVR Estates?",
   "Yes. RealEVR Estates lists homes for sale in Kisaasi, Nakasero and Kira, including Mint Homes in Kisaasi and La Rose Royal in Nakasero."),
  ("Are there furnished short stays in Kampala on RealEVR Estates?",
   "Yes. Furnished short stays in Buwate, Muyenga and Najjera can be booked by the night or the week. On 16 December 2026 they started from UGX 120,000 a night."),
  ("What is a 360° virtual tour?",
   "A 360° virtual tour is a walk-through of a real place made from 360° photos. RealEVR shoots your space, stitches it into one tour and gives you one link to share on your website, WhatsApp and social media, so people can step inside before they visit."),
  ("Who makes 360° virtual tours in Uganda?",
   "RealEVR Technologies Ltd in Kampala makes 360° virtual tours of hotels, schools, campuses, offices, homes and heritage sites."),
  ("What is RealEVR African Heritage Tours?",
   "RealEVR African Heritage Tours digitises museums and heritage sites in 360°, so visitors anywhere and classrooms can step inside. Its work includes the Ministry of Tourism, Wildlife and Antiquities (Mugabe Palace Museum, Kabale Regional Museum), the Uganda Museum and ICOM Uganda."),
  ("How do I start a family tree?",
   "Ask your elders for the names they remember, write them down, and keep them together in one family tree. FamilyTree at familytree.floot.app is free to start."),
]

esc = html.escape

def abs_url(u):
    return u if u.startswith("http") else SITE + u

def video_ld(v):
    return {
        "@type": "VideoObject", "@id": BASE + "#" + v["id"],
        "name": v["title"], "description": v["desc"],
        "thumbnailUrl": [BASE + v["file"] + ".jpg"],
        "uploadDate": DATE + "T09:00:00+03:00", "duration": v["dur"],
        "contentUrl": BASE + v["file"] + ".mp4", "url": BASE + "#" + v["id"],
        "inLanguage": "en", "keywords": ", ".join(v["keys"]),
        "abstract": v["summary"],
        "publisher": {"@id": SITE + "/#org"},
    }

graph = [
  {"@type": "Organization", "@id": SITE + "/#org", "name": "RealEVR Technologies Ltd",
   "url": SITE + "/", "logo": SITE + "/media/videos/long-2-realevr-what-we-do.jpg",
   "address": {"@type": "PostalAddress", "addressLocality": "Kampala", "addressCountry": "UG"}},
  {"@type": "CollectionPage", "@id": BASE, "url": BASE, "name": "RealEVR videos",
   "description": "Short videos from RealEVR Technologies in Kampala: homes for rent, for sale and short stays, 360° virtual tours, African Heritage Tours and FamilyTree.",
   "inLanguage": "en", "datePublished": DATE, "publisher": {"@id": SITE + "/#org"},
   "mainEntity": {"@type": "ItemList", "itemListElement": [
       {"@type": "ListItem", "position": i + 1, "item": {"@id": BASE + "#" + v["id"]}} for i, v in enumerate(V)]}},
  *[video_ld(v) for v in V],
  {"@type": "FAQPage", "@id": BASE + "#faq", "mainEntity": [
      {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]},
]

def section(v):
    tall = v["shape"] == "tall"
    href = v["link"][0]; ext = href.startswith("http")
    return f'''  <article class="vid {v["shape"]}" id="{v["id"]}">
    <video controls playsinline preload="none" poster="{v["file"]}.jpg" src="{v["file"]}.mp4" aria-label="{esc(v["title"])}"></video>
    <div class="txt">
      <h2>{esc(v["title"])}</h2>
      <p>{esc(v["desc"])}</p>
      <h3>What's in this video</h3>
      <p>{esc(v["summary"])}</p>
      <p class="meta">{"Vertical short" if tall else "Video"} · {v["secs"] // 60}:{v["secs"] % 60:02d} · 16 December 2026</p>
      <a class="go" href="{esc(href)}"{' target="_blank" rel="noopener"' if ext else ''}>{esc(v["link"][1])}</a>
    </div>
  </article>'''

page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>RealEVR videos: Kampala homes, 360° virtual tours, heritage and family trees</title>
<meta name="description" content="Videos from RealEVR Technologies in Kampala: homes for rent, for sale and short stays on RealEVR Estates, 360° virtual tours in Uganda, African Heritage Tours and FamilyTree.">
<link rel="canonical" href="{BASE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="RealEVR">
<meta property="og:title" content="RealEVR videos">
<meta property="og:description" content="Kampala homes for rent, sale and short stays, 360° virtual tours, heritage and family trees.">
<meta property="og:url" content="{BASE}">
<meta property="og:image" content="{BASE}long-2-realevr-what-we-do.jpg">
<meta property="og:video" content="{BASE}long-2-realevr-what-we-do.mp4">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
<script type="application/ld+json">
{json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)}
</script>
<style>
  :root{{--amber:#e0a63a;--amber-2:#f3c77a;color-scheme:dark}}
  body{{margin:0;background:#07080c;color:#f4ede2;font:400 15px/1.6 Inter,system-ui,sans-serif}}
  .wrap{{max-width:900px;margin:0 auto;padding:28px 18px 70px}}
  header a,.go{{color:#f3c77a;font:600 12px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;text-decoration:none}}
  h1{{font:700 clamp(26px,5vw,40px)/1.15 Georgia,serif;margin:14px 0 6px}}
  .lead{{color:#a59d90;margin:0 0 22px}}
  .vid{{display:grid;grid-template-columns:240px 1fr;gap:22px;padding:26px 0;border-top:1px solid rgba(224,166,58,.25)}}
  .vid.wide{{grid-template-columns:1fr}}
  .vid video{{width:100%;background:#000;border:1px solid rgba(224,166,58,.35)}}
  .vid.tall video{{aspect-ratio:9/16}}.vid.wide video{{aspect-ratio:16/9}}
  .vid h2{{font:700 22px/1.25 Georgia,serif;margin:0 0 6px}}
  .vid h3{{font:600 11px ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#e0a63a;margin:14px 0 4px}}
  .vid p{{margin:0 0 8px}}.meta{{color:#a59d90;font-size:13px}}
  .go{{display:inline-block;margin-top:6px;border-bottom:1px solid currentColor}}
  .faq{{margin-top:40px;border-top:1px solid rgba(224,166,58,.25);padding-top:24px}}
  .faq h2{{font:700 26px Georgia,serif;margin:0 0 10px}}
  .faq h3{{font:600 17px/1.35 Inter,system-ui,sans-serif;margin:18px 0 4px}}
  .faq p{{margin:0;color:#d9d2c6}}
  @media (max-width:640px){{.vid{{grid-template-columns:1fr}}.vid.tall video{{max-width:300px}}}}
</style>
</head>
<body>
<div class="wrap">
  <header><a href="/">← realevr.com</a></header>
  <h1>RealEVR videos</h1>
  <p class="lead">Short videos from RealEVR Technologies in Kampala, Uganda: homes for rent, for sale and short stays on RealEVR Estates, 360° virtual tours, RealEVR African Heritage Tours and FamilyTree. Pick what you're looking for, or scroll for every video.</p>
  <div id="hqv-page"></div>
{chr(10).join(section(v) for v in V)}
  <section class="faq" id="questions">
    <h2>Questions people ask</h2>
{chr(10).join(f"    <h3>{esc(q)}</h3>{chr(10)}    <p>{esc(a)}</p>" for q, a in FAQ)}
  </section>
</div>
<script src="/media/videos/hq-videos.js" defer></script>
</body>
</html>
'''
(OUT / "index.html").write_text(page)

sm = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
      f'  <url>', f'    <loc>{BASE}</loc>', f'    <lastmod>{DATE}</lastmod>']
for v in V:
    sm += ['    <video:video>',
           f'      <video:thumbnail_loc>{BASE}{v["file"]}.jpg</video:thumbnail_loc>',
           f'      <video:title>{esc(v["title"])}</video:title>',
           f'      <video:description>{esc(v["desc"])}</video:description>',
           f'      <video:content_loc>{BASE}{v["file"]}.mp4</video:content_loc>',
           f'      <video:duration>{v["secs"]}</video:duration>',
           f'      <video:publication_date>{DATE}T09:00:00+03:00</video:publication_date>',
           '    </video:video>']
sm += ['  </url>', '</urlset>', '']
(OUT / "sitemap-videos.xml").write_text("\n".join(sm))

llms = ["## Videos (https://realevr.com/media/videos/)", ""]
for v in V:
    llms.append(f"- [{v['title']}]({BASE}#{v['id']}): {v['desc']}")
llms += ["", "### Questions people ask", ""]
for q, a in FAQ:
    llms.append(f"- {q} {a}")
(OUT / "llms-videos.txt").write_text("\n".join(llms) + "\n")

# per-video data the script uses for structured data on other pages
(OUT / "videos-ld.json").write_text(json.dumps({v["id"]: video_ld(v) for v in V}, ensure_ascii=False, indent=1) + "\n")
print("built", len(V), "videos,", len(FAQ), "questions")
