#!/usr/bin/env python3
"""Builds QW service pages (/khidmat/) and articles (/maqalat/) and refreshes sitemap.xml.

Usage (from repo root):  python3 _src/build.py

Content lives in:
  _src/services.json          one entry per service page
  _src/articles/*.html        one file per article. First line is an HTML comment holding JSON:
                              <!--{"slug":"...","title":"...","description":"...","date":"YYYY-MM-DD",
                                   "keywords":"...","related":["service-slug", ...]}-->
                              The rest of the file is the article body (plain HTML: h2, h3, p, ul, ol, table, blockquote).
Daily articles: add one new file in _src/articles, run this script, commit, PR, merge.

Branding rules (approved by the owner, 2026-12-17):
  - Page <title>/og:title = "<topic>" + BRAND_SUFFIX (" | كيو دبليو QW"); the build adds the suffix,
    so do NOT put "كيو دبليو" in an article's "title". Homepage title: «كيو دبليو QW | دراسات الجدوى والمساهمات العقارية».
  - Inside each article body, mention the company as «كيو دبليو QW» (Arabic name + QW together) naturally
    2-3 times, e.g. one mention in the body where it fits and a closing section
    <h2>كيف تساعدك كيو دبليو QW؟</h2> + a short paragraph with a call to contact. No keyword stuffing.
"""
import glob, html, json, os, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRAND_SUFFIX = " | كيو دبليو QW"  # every page title ends with this (homepage: «كيو دبليو QW | دراسات الجدوى والمساهمات العقارية»)
SITE = "https://qw-sa.com"
WA = "https://wa.me/966559937588"
WA_ICON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
           'stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/>'
           '<path d="M9 9.5c.3 2 2.3 4.2 4.6 4.8l1.2-1.2 1.8.9c-.2 1.1-1 1.7-2 1.7-3.4-.2-6.5-3.3-6.7-6.6 0-1 .6-1.8 1.7-2l.9 1.8z"/></svg>')
MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]

ORG = {"@type": "ProfessionalService", "name": "كيو دبليو للدراسات والاستشارات العقارية",
       "alternateName": ["QW", "كيو دبليو للمساهمات العقارية"], "url": SITE + "/",
       "logo": SITE + "/assets/logo.png", "telephone": "+966559937588", "email": "qw.company2030@gmail.com",
       "address": {"@type": "PostalAddress", "addressLocality": "الرياض", "addressCountry": "SA"},
       "areaServed": "SA"}


def esc(s):
    return html.escape(s, quote=True)


def ar_date(d):
    y, m, dd = map(int, d.split("-"))
    return f"{dd} {MONTHS[m-1]} {y}"


def head(title, desc, path, keywords="", og_type="website", jsonld=None):
    url = SITE + path
    ld = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n'
                 for x in (jsonld or []))
    return f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
{f'<meta name="keywords" content="{esc(keywords)}">' if keywords else ''}
<link rel="canonical" href="{url}">
<link rel="icon" href="/assets/logo.png">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="كيو دبليو QW">
<meta property="og:locale" content="ar_SA">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/qw.css">
{ld}</head>
<body>
"""


def header(active=""):
    def a(href, label, key):
        cur = ' aria-current="page"' if key == active else ""
        return f'<a href="{href}"{cur}>{label}</a>'
    return f"""<header class="top"><div class="in">
  <a href="/" aria-label="كيو دبليو - الصفحة الرئيسية"><img src="/assets/logo.png" alt="كيو دبليو للدراسات والاستشارات العقارية" width="456" height="280"></a>
  <nav aria-label="أقسام الموقع">{a('/', 'الرئيسية', 'home')}{a('/#services', 'خدماتنا', 'services')}{a('/maqalat/', 'المقالات', 'articles')}{a('/#contact', 'تواصل معنا', 'contact')}</nav>
  <a class="btn wa" href="{WA}" target="_blank" rel="noopener">{WA_ICON}واتساب</a>
</div><div class="band"></div></header>
"""


def footer(services):
    links = " · ".join(f'<a href="/khidmat/{s["slug"]}/">{esc(s["short"])}</a>' for s in services)
    return f"""<section class="cta-band"><div class="in">
  <div><h2>لنبدأ مساهمتك</h2><p>أرسل لنا بيانات الأرض أو فكرة المشروع، ونعود إليك بقراءة أولية للفرصة.</p></div>
  <a class="btn wa" href="{WA}" target="_blank" rel="noopener">{WA_ICON}تواصل عبر واتساب 0559937588</a>
</div></section>
<footer><div class="in"><span>© {datetime.date.today().year} كيو دبليو للدراسات والاستشارات العقارية · الرياض</span><span>{links} · <a href="/maqalat/">المقالات</a></span></div></footer>
</body>
</html>
"""


def crumbs(items):
    parts = [f'<a href="{h}">{esc(t)}</a>' if h else esc(t) for t, h in items]
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": t, **({"item": SITE + h} if h else {})}
        for i, (t, h) in enumerate(items)]}
    return '<nav class="crumbs" aria-label="مسار التنقل">' + " ‹ ".join(parts) + "</nav>", ld


def write(path, content):
    full = os.path.join(ROOT, path.strip("/"), "index.html")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(content)


def load_articles():
    arts = []
    for fn in glob.glob(os.path.join(ROOT, "_src", "articles", "*.html")):
        raw = open(fn, encoding="utf-8").read()
        m = re.match(r"\s*<!--(.*?)-->", raw, re.S)
        meta = json.loads(m.group(1))
        meta["body"] = raw[m.end():].strip()
        arts.append(meta)
    arts.sort(key=lambda a: (a["date"], a["slug"]), reverse=True)
    return arts


def build_service(s, services, arts):
    path = f"/khidmat/{s['slug']}/"
    cr, cr_ld = crumbs([("الرئيسية", "/"), ("خدماتنا", "/#services"), (s["short"], None)])
    service_ld = {"@context": "https://schema.org", "@type": "Service", "name": s["title"], "description": s["description"],
                  "serviceType": s["short"], "provider": ORG, "areaServed": {"@type": "Country", "name": "المملكة العربية السعودية"},
                  "url": SITE + path}
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]}
    out = [head(s["title"] + BRAND_SUFFIX, s["description"], path, s.get("keywords", ""), jsonld=[cr_ld, service_ld, faq_ld]),
           header("services"), "<main>",
           f'<div class="hero"><div class="in">{cr}<h1>{esc(s["h1"])}</h1><p>{esc(s["intro"])}</p>'
           f'<div class="cta"><a class="btn wa" href="{WA}?text={esc(s["wa_text"])}" target="_blank" rel="noopener">{WA_ICON}اطلب الخدمة عبر واتساب</a>'
           f'<a class="btn ghost" href="#steps">خطوات العمل</a></div></div></div>']
    # what's included
    out.append(f'<section><div class="in"><div class="sh"><small>ماذا تشمل الخدمة</small><h2>{esc(s["inc_title"])}</h2>'
               + (f'<p>{esc(s["inc_lead"])}</p>' if s.get("inc_lead") else "") + '</div><div class="grid">'
               + "".join(f'<div class="card"><h3>{esc(t)}</h3><p>{esc(d)}</p></div>' for t, d in s["includes"])
               + "</div>" + (f'<div class="note"><p><b>{esc(s["note"][0])}</b> {esc(s["note"][1])}</p></div>' if s.get("note") else "")
               + "</div></section>")
    # steps
    out.append('<section id="steps" class="alt"><div class="in"><div class="sh"><small>خطوات العمل</small>'
               f'<h2>{esc(s["steps_title"])}</h2></div><ol class="steps">'
               + "".join(f'<li><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for t, d in s["steps"]) + "</ol></div></section>")
    # deliverables / who
    if s.get("deliver"):
        out.append('<section><div class="in"><div class="sh"><small>ماذا تستلم</small>'
                   f'<h2>{esc(s["deliver_title"])}</h2></div><ul class="checks">'
                   + "".join(f"<li>{esc(x)}</li>" for x in s["deliver"]) + "</ul></div></section>")
    # faq
    out.append('<section class="alt"><div class="in narrow"><div class="sh"><small>أسئلة شائعة</small><h2>أسئلة يطرحها المطورون</h2></div>'
               + "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in s["faq"])
               + "</div></section>")
    # related services + latest articles
    rel = [x for x in services if x["slug"] != s["slug"]]
    out.append('<section><div class="in"><div class="sh"><small>خدمات أخرى</small><h2>خدمات مرتبطة</h2></div><div class="grid two">'
               + "".join(f'<a class="card" href="/khidmat/{x["slug"]}/"><h3>{esc(x["title"])}</h3><p>{esc(x["card"])}</p><span class="go">اقرأ عن الخدمة ←</span></a>' for x in rel)
               + "</div>")
    ra = [a for a in arts if s["slug"] in a.get("related", [])][:3] or arts[:3]
    if ra:
        out.append('<div class="sh" style="margin-top:40px"><small>من المقالات</small><h2>اقرأ أيضًا</h2></div><div class="alist">'
                   + "".join(f'<a href="/maqalat/{a["slug"]}/"><time datetime="{a["date"]}">{ar_date(a["date"])}</time><h3>{esc(a["title"])}</h3><p>{esc(a["description"])}</p></a>' for a in ra)
                   + "</div>")
    out.append("</div></section></main>")
    out.append(footer(services))
    write(path, "\n".join(out))


def build_article(a, services, arts):
    path = f"/maqalat/{a['slug']}/"
    cr, cr_ld = crumbs([("الرئيسية", "/"), ("المقالات", "/maqalat/"), (a["title"], None)])
    art_ld = {"@context": "https://schema.org", "@type": "Article", "headline": a["title"], "description": a["description"],
              "datePublished": a["date"], "dateModified": a.get("updated", a["date"]), "inLanguage": "ar",
              "mainEntityOfPage": SITE + path, "image": SITE + "/og.png",
              "author": {"@type": "Organization", "name": ORG["name"], "url": SITE + "/"},
              "publisher": {"@type": "Organization", "name": ORG["name"], "logo": {"@type": "ImageObject", "url": ORG["logo"]}}}
    rel_s = [s for s in services if s["slug"] in a.get("related", [])] or services[:2]
    others = [x for x in arts if x["slug"] != a["slug"]][:4]
    out = [head(a["title"] + BRAND_SUFFIX, a["description"], path, a.get("keywords", ""), "article", [cr_ld, art_ld]),
           header("articles"), "<main>",
           f'<div class="hero"><div class="in narrow">{cr}<h1>{esc(a["title"])}</h1><p>{esc(a["description"])}</p>'
           f'<div class="meta">كيو دبليو QW للدراسات والاستشارات العقارية · <time datetime="{a["date"]}">{ar_date(a["date"])}</time></div></div></div>',
           f'<section><div class="in narrow"><article class="prose">{a["body"]}</article>'
           '<p class="src">هذا المقال للتوعية العامة ولا يغني عن الرجوع إلى النصوص النظامية المحدّثة لدى الهيئة العامة للعقار وهيئة السوق المالية، أو عن استشارة متخصصة لحالتك.</p>',
           '<div class="sh" style="margin-top:34px"><small>خدمات كيو دبليو QW</small><h2>كيو دبليو QW تساعدك في هذا</h2></div><div class="grid two">'
           + "".join(f'<a class="card" href="/khidmat/{s["slug"]}/"><h3>{esc(s["title"])}</h3><p>{esc(s["card"])}</p><span class="go">اقرأ عن الخدمة ←</span></a>' for s in rel_s)
           + "</div>"]
    if others:
        out.append('<div class="sh" style="margin-top:40px"><small>المقالات</small><h2>مقالات أخرى</h2></div><div class="alist">'
                   + "".join(f'<a href="/maqalat/{x["slug"]}/"><time datetime="{x["date"]}">{ar_date(x["date"])}</time><h3>{esc(x["title"])}</h3><p>{esc(x["description"])}</p></a>' for x in others)
                   + "</div>")
    out.append("</div></section></main>")
    out.append(footer(services))
    write(path, "\n".join(out))


def build_index(services, arts):
    path = "/maqalat/"
    cr, cr_ld = crumbs([("الرئيسية", "/"), ("المقالات", None)])
    blog_ld = {"@context": "https://schema.org", "@type": "Blog", "name": "مقالات كيو دبليو عن المساهمات العقارية",
               "url": SITE + path, "publisher": ORG}
    desc = "مقالات يومية عن المساهمات العقارية في السعودية: نظام المساهمات ولائحته، الترخيص من الهيئة العامة للعقار، الطرح لدى هيئة السوق المالية، دراسات الجدوى والتقييم."
    out = [head("مقالات المساهمات العقارية" + BRAND_SUFFIX, desc, path, "مقالات المساهمات العقارية, نظام المساهمات العقارية, ترخيص مساهمة عقارية", jsonld=[cr_ld, blog_ld]),
           header("articles"), "<main>",
           f'<div class="hero"><div class="in">{cr}<h1>مقالات المساهمات العقارية</h1><p>{esc(desc)}</p></div></div>',
           '<section><div class="in narrow"><div class="alist">'
           + "".join(f'<a href="/maqalat/{a["slug"]}/"><time datetime="{a["date"]}">{ar_date(a["date"])}</time><h2>{esc(a["title"])}</h2><p>{esc(a["description"])}</p></a>' for a in arts)
           + "</div></div></section></main>", footer(services)]
    write(path, "\n".join(out))


def update_sitemap(services, arts):
    fn = os.path.join(ROOT, "sitemap.xml")
    lines = open(fn, encoding="utf-8").read().splitlines()
    keep = [l for l in lines if "<url>" in l and "/khidmat/" not in l and "/maqalat/" not in l]
    today = datetime.date.today().isoformat()
    newest = arts[0]["date"] if arts else today
    add = [f"  <url><loc>{SITE}/khidmat/{s['slug']}/</loc><lastmod>{s.get('updated', today)}</lastmod></url>" for s in services]
    add.append(f"  <url><loc>{SITE}/maqalat/</loc><lastmod>{newest}</lastmod></url>")
    add += [f"  <url><loc>{SITE}/maqalat/{a['slug']}/</loc><lastmod>{a.get('updated', a['date'])}</lastmod></url>" for a in arts]
    # keep homepage first
    home = [l for l in keep if f"<loc>{SITE}/</loc>" in l]
    rest = [l for l in keep if l not in home]
    body = home + add + rest
    with open(fn, "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                + "\n".join(body) + "\n</urlset>\n")


def update_home(arts):
    """Fill the latest-articles block on the homepage (between <!--ARTICLES--> markers)."""
    fn = os.path.join(ROOT, "index.html")
    s = open(fn, encoding="utf-8").read()
    cards = "".join(f'<a href="maqalat/{a["slug"]}/" data-r style="--i:{i}"><time datetime="{a["date"]}">{ar_date(a["date"])}</time>'
                    f'<h3>{esc(a["title"])}</h3><p>{esc(a["description"])}</p></a>' for i, a in enumerate(arts[:3]))
    s = re.sub(r"<!--ARTICLES-->.*?<!--/ARTICLES-->", lambda m: f'<!--ARTICLES--><div class="alist">{cards}</div><!--/ARTICLES-->', s, flags=re.S)
    with open(fn, "w", encoding="utf-8") as f:
        f.write(s)


def main():
    services = json.load(open(os.path.join(ROOT, "_src", "services.json"), encoding="utf-8"))
    arts = load_articles()
    slugs = [a["slug"] for a in arts]
    assert len(slugs) == len(set(slugs)), "duplicate article slug"
    for s in services:
        build_service(s, services, arts)
    for a in arts:
        build_article(a, services, arts)
    build_index(services, arts)
    update_sitemap(services, arts)
    update_home(arts)
    print(f"built {len(services)} services, {len(arts)} articles")


if __name__ == "__main__":
    main()
