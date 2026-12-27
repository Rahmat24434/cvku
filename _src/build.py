#!/usr/bin/env python3
"""Bangun halaman statis CVku dari _src/pages-*.html.

Setiap halaman diawali komentar <!--page {json}--> berisi metadata (path, title, desc, dst).
Jalankan: python3 _src/build.py
"""
import glob
import hashlib
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://urusanku.id/cvku/'
NAME = 'CVku'
UPDATED = '2026-12-12'
BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
SAWERIA = 'https://saweria.co/raditsalju'
ALATKU = 'https://urusanku.id/alatku/'
SIAPCPNS = 'https://urusanku.id/siapcpns/'
JS = ['metrics.js', 'engine.js', 'contoh.js', 'core.js', 'editor-cv.js', 'editor-surat.js', 'beranda.js', 'drh.js', 'kata-kerja.js', 'cek-ats.js']


def tgl(iso):
    y, m, d = iso.split('-')
    return f'{int(d)} {BULAN[int(m) - 1]} {y}'


def ver(path):
    with open(os.path.join(ROOT, path), 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


BRAND = ('<svg class="brand-mark" viewBox="0 0 34 26" aria-hidden="true">'
         '<rect x="7.5" y="1" width="19" height="17" rx="1.5" fill="#fff" stroke="var(--ink)" stroke-width="1.6"/>'
         '<path d="M11 5.5h9M11 9h12M11 12.5h10" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round"/>'
         '<path d="M1.5 11h31v12.5a1.5 1.5 0 0 1-1.5 1.5H3a1.5 1.5 0 0 1-1.5-1.5z" fill="var(--kraft)"/>'
         '<path d="M1.5 11.4L17 19.5l15.5-8.1" fill="none" stroke="var(--kraft-deep)" stroke-width="1.3" stroke-linejoin="round"/></svg>')
NAV = [('buat-cv', 'buat-cv/', 'Buat CV'), ('surat', 'surat-lamaran/', 'Surat lamaran'), ('ats', 'cek-cv-ats/', 'Cek CV ATS'), ('drh', 'daftar-riwayat-hidup-pns/', 'DRH PNS'), ('panduan', 'panduan/', 'Panduan')]
AMPLOP = '''<div class="env"><svg viewBox="0 0 400 220" role="img" aria-label="Amplop cokelat bertuliskan lamaran pekerjaan">
<defs><linearGradient id="kr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CC9A6B"/><stop offset="1" stop-color="#B07C50"/></linearGradient></defs>
<rect width="400" height="220" rx="6" fill="url(#kr)"/><rect y="0" width="400" height="9" fill="#9E6E46" opacity=".45"/>
<g fill="#5C3D24" font-family="Plus Jakarta Sans, sans-serif" aria-hidden="true">
<text x="24" y="42" font-size="14" font-weight="700">Lamaran Pekerjaan</text><text x="24" y="61" font-size="12.5">Staf Administrasi Keuangan</text>
<text x="168" y="128" font-size="13">Kepada Yth.</text><text x="168" y="149" font-size="13" font-weight="700">HRD Manager</text>
<text x="168" y="169" font-size="13">PT Sinar Logistik Nusantara</text><text x="168" y="189" font-size="13">Banjarmasin</text></g>
<g transform="translate(340 52) rotate(-14)" fill="none" stroke="#4338A8" stroke-width="2.2" opacity=".78" aria-hidden="true"><circle r="30"/><circle r="24" stroke-width="1"/>
<text x="0" y="5" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800" fill="#4338A8" stroke="none">CVku</text></g></svg></div>'''


def read_pages():
    pages = []
    for fn in sorted(glob.glob(os.path.join(ROOT, '_src', 'pages-*.html'))):
        src = open(fn, encoding='utf-8').read()
        parts = re.split(r'<!--page\s+(\{.*?\})\s*-->', src, flags=re.S)
        for i in range(1, len(parts), 2):
            meta = json.loads(parts[i])
            meta['body'] = parts[i + 1].strip()
            pages.append(meta)
    return pages


def layout(p, body, v):
    path = p['path']
    depth = 0 if p.get('file') else path.count('/')
    B = '../' * depth if depth else './'
    if p.get('file') == '404.html':
        B = '/cvku/'
    url = SITE + path
    title, desc, nav = p['title'], p['desc'], p.get('nav', '')
    ld = []
    if path == '':
        ld.append({'@context': 'https://schema.org', '@type': 'WebSite', 'name': NAME, 'url': SITE, 'inLanguage': 'id-ID', 'description': desc})
    if p.get('app'):
        ld.append({'@context': 'https://schema.org', '@type': 'WebApplication', 'name': p['app'], 'url': url, 'applicationCategory': 'BusinessApplication',
                   'operatingSystem': 'Semua (berjalan di browser)', 'inLanguage': 'id-ID', 'description': desc,
                   'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'IDR'}})
    crumbs = p.get('crumbs') or []
    if crumbs:
        items = [{'@type': 'ListItem', 'position': 1, 'name': 'Beranda', 'item': SITE}]
        for i, (lbl, cp) in enumerate(crumbs):
            items.append({'@type': 'ListItem', 'position': i + 2, 'name': lbl, 'item': SITE + cp})
        ld.append({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': items})
    if p.get('type') == 'article':
        ld.append({'@context': 'https://schema.org', '@type': 'Article', 'headline': p.get('h1', title), 'description': desc, 'inLanguage': 'id-ID',
                   'datePublished': p.get('published', UPDATED), 'dateModified': p.get('updated', UPDATED),
                   'author': {'@type': 'Organization', 'name': NAME, 'url': SITE}, 'publisher': {'@type': 'Organization', 'name': NAME, 'url': SITE},
                   'mainEntityOfPage': url, 'image': SITE + 'assets/img/og.png'})
    if p.get('faq'):
        ld.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': re.sub(r'<[^>]+>', '', a)}} for q, a in p['faq']]})
    ld_html = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    navhtml = ''.join(f'<a href="{B}{href}"{" aria-current=\"page\"" if key == nav else ""}>{lbl}</a>' for key, href, lbl in NAV)
    scripts = ''.join(f'<script src="{B}assets/js/{s}?v={v[s]}" defer></script>' for s in p.get('scripts', []))
    robots = '<meta name="robots" content="noindex">' if p.get('noindex') else ''
    crumb_html = ''
    if crumbs:
        crumb_html = '<nav class="crumbs wrap" aria-label="Lokasi halaman"><a href="' + B + '">Beranda</a>' + ''.join(
            (f' › <a href="{B}{cp}">{html.escape(lbl)}</a>' if j < len(crumbs) - 1 else f' › <span aria-current="page">{html.escape(lbl)}</span>')
            for j, (lbl, cp) in enumerate(crumbs)) + '</nav>'
    faq_html = ''
    if p.get('faq'):
        faq_html = ('<div class="faq">' + ''.join(f'<details><summary>{html.escape(q)}</summary><div><p>{a}</p></div></details>' for q, a in p['faq']) + '</div>').replace('{{B}}', B)
    body = body.replace('{{CRUMBS}}', crumb_html).replace('{{FAQ}}', faq_html)
    return f'''<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
{robots}
<meta name="cvk-base" content="{B}">
<meta name="theme-color" content="#4338A8">
<meta property="og:type" content="{'article' if p.get('type') == 'article' else 'website'}">
<meta property="og:site_name" content="{NAME}">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{B}assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{B}assets/img/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="{B}assets/img/apple-touch-icon.png">
<link rel="manifest" href="{B}manifest.webmanifest">
<link rel="preload" href="{B}assets/fonts/cv/pjs-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{B}assets/css/style.css?v={v['style.css']}">
<script>try{{var t=JSON.parse(localStorage.getItem('cvku.theme'));if(t)document.documentElement.setAttribute('data-theme',t)}}catch(e){{}}</script>
{ld_html}
</head>
<body>
<a class="skip" href="#konten">Lewati ke konten utama</a>
<header class="site-header"><div class="wrap">
<a class="brand" href="{B}" aria-label="{NAME}, ke beranda">{BRAND}{NAME}</a>
<nav class="main-nav" aria-label="Menu utama">{navhtml}</nav>
<div class="head-act"><button type="button" class="icon-btn" id="btn-tema" aria-label="Ganti tema terang atau gelap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg></button>
<a class="btn btn-ghost btn-sm" href="{SAWERIA}" target="_blank" rel="noopener">Dukung</a></div>
</div><nav class="wrap mnav" aria-label="Menu utama (ponsel)">{navhtml}</nav></header>
<main id="konten">
{body}
</main>
<footer class="site-footer"><div class="wrap">
<div><a class="brand" href="{B}">{BRAND}{NAME}</a><p class="foot-note">Pembuat CV ATS dan surat lamaran kerja gratis. Semua berjalan di browser, tanpa daftar akun, dan isinya tidak dikirim ke server mana pun.</p></div>
<div><h2>Buat</h2><ul><li><a href="{B}buat-cv/">Buat CV</a></li><li><a href="{B}surat-lamaran/">Surat lamaran kerja</a></li><li><a href="{B}cek-cv-ats/">Cek CV ATS</a></li><li><a href="{B}daftar-riwayat-hidup-pns/">Daftar riwayat hidup PNS</a></li><li><a href="{B}panduan/contoh-email-lamaran-kerja/">Email lamaran kerja</a></li><li><a href="{B}panduan/">Semua panduan</a></li></ul></div>
<div><h2>Lainnya</h2><ul><li><a href="{ALATKU}" target="_blank" rel="noopener">Alatku: kompres PDF dan pas foto</a></li><li><a href="{SIAPCPNS}" target="_blank" rel="noopener">SiapCPNS: latihan CPNS</a></li><li><a href="https://urusanku.id/hitungku/" target="_blank" rel="noopener">Hitungku: kalkulator gaji dan pajak</a></li><li><a href="https://urusanku.id/pasfotoku/" target="_blank" rel="noopener">PasFotoku: ganti latar pas foto</a></li><li><a href="https://urusanku.id/psikotesku/" target="_blank" rel="noopener">Psikotesku: latihan psikotes kerja</a></li><li><a href="https://urusanku.id/suratku/" target="_blank" rel="noopener">Suratku: surat resign dan pernyataan</a></li><li><a href="https://urusanku.id/pangkatku/" target="_blank" rel="noopener">Pangkatku: angka kredit dan kenaikan pangkat</a></li><li><a href="{SAWERIA}" target="_blank" rel="noopener">Dukung lewat Saweria</a></li><li><a href="{B}tentang/">Tentang dan privasi</a></li></ul></div>
</div><p class="pembuat" style="margin:0;padding:6px 20px 26px;text-align:center;font-size:.92em">Bagian dari <a href="https://urusanku.id/">Urusanku</a>. <span style="white-space:nowrap">Created by <b>Rahmat Ridhatullah</b></span></p></footer>
{scripts}
</body>
</html>
'''


def build():
    v = {'style.css': ver('assets/css/style.css')}
    for js in JS:
        v[js] = ver('assets/js/' + js)
    pages = read_pages()
    arts = sorted([p for p in pages if p.get('type') == 'article'], key=lambda x: x.get('order', 99))
    guides = '<ul class="guides">' + ''.join(
        f'<li><a href="{{{{B}}}}{p["path"]}"><span class="g-t">{html.escape(p["h1"])}</span><span class="g-d">{html.escape(p["desc"])}</span>'
        f'<span class="g-u">{tgl(p.get("updated", UPDATED))}</span></a></li>' for p in arts) + '</ul>'
    written = []
    for p in pages:
        depth = 0 if p.get('file') else p['path'].count('/')
        B = '../' * depth if depth else './'
        if p.get('file') == '404.html':
            B = '/cvku/'
        p['scripts'] = [s for s in JS if s in p.get('js', [])]
        body = p['body'].replace('{{GUIDES}}', guides).replace('{{AMPLOP}}', AMPLOP).replace('{{UPDATED_ID}}', tgl(p.get('updated', UPDATED)))
        body = body.replace('{{SAWERIA}}', SAWERIA).replace('{{ALATKU}}', ALATKU).replace('{{SIAPCPNS}}', SIAPCPNS).replace('{{B}}', B)
        out = layout(p, body, v)
        dest = os.path.join(ROOT, p['file'] if p.get('file') else os.path.join(p['path'], 'index.html'))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, 'w', encoding='utf-8').write(out)
        written.append(p)
    urls = ''.join(f'<url><loc>{SITE}{p["path"]}</loc><lastmod>{p.get("updated", UPDATED)}</lastmod></url>' for p in written if not p.get('file') and not p.get('noindex'))
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    manifest = {'name': 'CVku: Buat CV ATS dan Surat Lamaran', 'short_name': 'CVku', 'description': 'Buat CV ramah ATS dan surat lamaran kerja, langsung jadi PDF. Gratis, tanpa daftar.',
                'start_url': './buat-cv/', 'scope': './', 'display': 'standalone', 'background_color': '#E7EAEE', 'theme_color': '#4338A8', 'lang': 'id',
                'icons': [{'src': 'assets/img/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'assets/img/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                          {'src': 'assets/img/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
    json.dump(manifest, open(os.path.join(ROOT, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    fonts = []  # TTF (untuk PDF) tidak di-precache; disimpan ke cache saat pertama dipakai
    for d in ('cv', 'ui'):
        for f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'fonts', d))):
            if f.endswith('.woff2'):
                fonts.append(f'assets/fonts/{d}/{f}')
    pre = ['./'] + [p['path'] for p in written if not p.get('file') and p['path']] + ['assets/css/style.css?v=' + v['style.css']] + \
          [f'assets/js/{k}?v={v[k]}' for k in JS] + fonts + ['assets/img/favicon.svg', 'manifest.webmanifest']
    cache = 'cvku-' + hashlib.sha1(json.dumps([pre, v]).encode()).hexdigest()[:10]
    sw = '''/* CVku service worker: bisa dipakai luring setelah kunjungan pertama. */
var CACHE = %s;
var PRECACHE = %s;
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf('cvku-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== self.location.origin || url.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  if (req.mode === 'navigate' || /\\.(json|xml)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; })
      .catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match(new URL('./', self.registration.scope).href); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) { return r || fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; }); }));
});
''' % (json.dumps(cache), json.dumps(pre))
    open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(sw)
    print(f'{len(written)} halaman, cache {cache}')


if __name__ == '__main__':
    build()
