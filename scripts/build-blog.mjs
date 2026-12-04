// Builds the static blog for byananya.com from posts/*.md and posts/index.json.
// Output: blog/index.html, blog/topic/<topic>/index.html, blog/<slug>/index.html,
//         sitemap.xml, feed.xml, robots.txt
// Run: node scripts/build-blog.mjs   (needs the "marked" package)
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const ROOT = process.cwd();
const SITE = 'https://byananya.com';
const AUTHOR = {
  name: 'Ananya P Kumar',
  url: SITE,
  bio: 'Operations and AI automation builder. I run the operations a founder doesn\'t have time for, and automate the parts that shouldn\'t need a person.',
  sameAs: ['https://www.linkedin.com/in/ananyapkumar', 'https://github.com/Ananyapkumar'],
};

// Two sections. Posts keep their finer topic in index.json (startup-news, ai-automation,
// build-logs, tech, health...); each one maps onto a section here.
const TOPICS = {
  'tech':   { label: 'Startups, tech & AI', blurb: 'Startup news from India, YC and beyond, practical AI automation, and what I\'m building.' },
  'health': { label: 'Running & health',    blurb: 'Research I find fascinating on running, sleep, recovery and the brain.' },
};
const topicOf = p => (p.topic === 'health' || p.topic === 'running-health') ? 'health' : 'tech';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const abs = u => !u ? '' : /^https?:/.test(u) ? u : '/' + u.replace(/^\/+/, '');
const fmtDate = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortDate = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const write = (rel, text) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

// Clear old topic pages so removed topics don't linger.
fs.rmSync(path.join(ROOT, 'blog/topic'), { recursive: true, force: true });

const posts = JSON.parse(fs.readFileSync(path.join(ROOT, 'posts/index.json'), 'utf8'))
  .filter(p => p.slug && fs.existsSync(path.join(ROOT, 'posts', p.slug + '.md')))
  .map(p => {
    const md = fs.readFileSync(path.join(ROOT, 'posts', p.slug + '.md'), 'utf8');
    const words = md.split(/\s+/).filter(Boolean).length;
    return { ...p, t: topicOf(p), md, html: marked.parse(md), mins: Math.max(1, Math.round(words / 200)), url: `/blog/${p.slug}/` };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

// ---------- shared pieces ----------
const head = ({ title, description, url, type = 'website', image, jsonld, extra = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:site_name" content="byananya">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${url}">
${image ? `<meta property="og:image" content="${SITE}${image}">\n<meta name="twitter:image" content="${SITE}${image}">` : ''}
<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<link rel="alternate" type="application/rss+xml" title="byananya blog" href="/feed.xml">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='40' fill='%239a6b1f'/%3E%3C/svg%3E">
<script>try { var t = localStorage.getItem('theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) {}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=4">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
${extra}
</head>
<body>`;

const siteHead = `<header class="site-head">
  <div class="wrap">
    <a class="wordmark" href="/">byananya<span>.</span></a>
    <nav class="nav" aria-label="Main"><a href="/#work">Work</a><a href="/#about">About</a><a href="/blog/">Blog</a></nav>
    <div class="head-actions"><a class="btn" href="/#hi">Say hi</a></div>
  </div>
</header>`;

const foot = `<footer class="wrap site-foot"><span>© ${new Date().getFullYear()} byananya</span><span><a href="/feed.xml">RSS</a> · Designed and built by Ananya</span></footer>
<script>/* anonymous visit count: no cookies, no personal data */(function(){try{var u='https://byananya-blog.ananyapkumar0710.workers.dev/hit',d=JSON.stringify({p:location.pathname,r:document.referrer});if(navigator.sendBeacon)navigator.sendBeacon(u,d);else fetch(u,{method:'POST',body:d,keepalive:true});}catch(e){}})();</script>
</body>
</html>
`;

// Small square tile beside each post: the company's logo when the post has a "domain",
// else the post's own cover cropped square, else a simple topic icon.
const ICONS = {
  tech: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>',
};
const tile = p => p.domain
  ? `<span class="tile logo"><img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(p.domain)}&sz=128" alt="" loading="lazy" width="64" height="64"></span>`
  : p.cover
    ? `<span class="tile" style="background-image:url('${esc(abs(p.cover))}')"></span>`
    : `<span class="tile icon icon-${p.t}" aria-hidden="true">${ICONS[p.t]}</span>`;

const kicker = p => `<span class="kicker"><b>${esc(TOPICS[p.t].label)}</b> · <time datetime="${p.date}">${shortDate(p.date)}</time></span>`;

const row = (p, lead = false) => `<li><a class="row${lead ? ' lead' : ''}" href="${p.url}">${tile(p)}<span class="row-text">${kicker(p)}` +
  `<span class="row-title">${esc(p.title)}</span>` +
  (p.summary ? `<span class="row-sum">${esc(p.summary)}</span>` : '') +
  `</span></a></li>`;

const chips = active => `<nav class="blog-tabs" aria-label="Topics">
  <a href="/blog/"${active ? '' : ' aria-current="page"'}>Latest</a>
  ${Object.entries(TOPICS).map(([k, v]) => `<a href="/blog/topic/${k}/"${active === k ? ' aria-current="page"' : ''}>${esc(v.label)}</a>`).join('\n  ')}
</nav>`;

const listing = (items, emptyText, withLead = true) => {
  if (!items.length) return emptyText ? `<p class="empty">${esc(emptyText)}</p>` : '';
  return `<ul class="rows">${items.map((p, i) => row(p, withLead && i === 0)).join('')}</ul>`;
};

// ---------- blog home ----------
write('blog/index.html', head({
  title: 'Blog | byananya',
  description: 'Startup news from India, YC and beyond, AI automation guides, build logs and running notes by Ananya P Kumar.',
  url: '/blog/',
  jsonld: { '@context': 'https://schema.org', '@type': 'Blog', name: 'byananya blog', url: SITE + '/blog/', author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url, sameAs: AUTHOR.sameAs } },
}) + `
${siteHead}
<main class="wrap blog-home">
  <header class="blog-head">
    <h1>Blog<span>.</span></h1>
    <p>Startup news from India, YC and beyond, practical AI automation, and notes on what I'm building.</p>
  </header>
  ${chips('')}
  ${listing(posts, 'First posts drop soon.')}
</main>
` + foot);

// ---------- topic pages ----------
for (const [k, v] of Object.entries(TOPICS)) {
  const items = posts.filter(p => p.t === k);
  write(`blog/topic/${k}/index.html`, head({
    title: `${v.label} | byananya blog`,
    description: v.blurb,
    url: `/blog/topic/${k}/`,
    jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: v.label, url: `${SITE}/blog/topic/${k}/`, description: v.blurb },
  }) + `
${siteHead}
<main class="wrap blog-home">
  <header class="blog-head">
    <h1>${esc(v.label)}<span>.</span></h1>
    <p>${esc(v.blurb)}</p>
  </header>
  ${chips(k)}
  ${listing(items, 'The first post on this topic is on its way.')}
</main>
` + foot);
}

// ---------- post pages ----------
for (const p of posts) {
  const image = p.cover ? abs(p.cover) : '';
  const isNews = p.topic === 'startup-news';
  const related = posts.filter(x => x.slug !== p.slug && x.t === p.t).slice(0, 3);
  const more = related.length ? related : posts.filter(x => x.slug !== p.slug).slice(0, 3);
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': isNews ? 'NewsArticle' : 'BlogPosting',
    headline: p.title.slice(0, 110),
    description: p.summary || '',
    datePublished: p.date + 'T09:00:00+05:30',
    dateModified: (p.updated || p.date) + 'T09:00:00+05:30',
    author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url, sameAs: AUTHOR.sameAs },
    publisher: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url },
    mainEntityOfPage: SITE + p.url,
    articleSection: TOPICS[p.t].label,
    ...(image ? { image: [SITE + image] } : {}),
  };
  write(`blog/${p.slug}/index.html`, head({
    title: `${p.title} | byananya`,
    description: p.summary || p.title,
    url: p.url,
    type: 'article',
    image,
    jsonld,
    extra: `<meta property="article:published_time" content="${p.date}T09:00:00+05:30">\n<meta property="article:section" content="${esc(TOPICS[p.t].label)}">\n<meta name="author" content="${AUTHOR.name}">`,
  }) + `
${siteHead}
<div class="wrap narrow">
  <main class="post">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/blog/">Blog</a> / <a href="/blog/topic/${p.t}/">${esc(TOPICS[p.t].label)}</a></nav>
    <header>
      <h1>${esc(p.title)}</h1>
      <p class="meta"><time datetime="${p.date}">${fmtDate(p.date)}</time> · ${p.mins} min read · by <a href="/#about">${AUTHOR.name}</a></p>
    </header>
    ${image ? `<div class="post-cover" style="background:url('${esc(image)}') center / cover no-repeat" role="img" aria-label="${esc(p.title)}"></div>` : ''}
    <article class="prose">
${p.html}
    </article>
    <p class="signoff">— ananya</p>
    <aside class="author-box">
      <b>${AUTHOR.name}</b>
      <p>${esc(AUTHOR.bio)}</p>
      <p><a href="/#work">See my work</a> · <a href="${AUTHOR.sameAs[0]}">LinkedIn</a> · <a href="/#hi">Say hi</a></p>
    </aside>
  </main>
</div>
<section class="wrap related" aria-label="More posts">
  <h2>More to read</h2>
  ${listing(more, '', false)}
</section>
` + foot);
}

// ---------- sitemap, feed, robots ----------
const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: '/', lastmod: posts[0]?.date || today, pri: '1.0' },
  { loc: '/blog/', lastmod: posts[0]?.date || today, pri: '0.9' },
  { loc: '/say-it-better/', lastmod: today, pri: '0.6' },
  ...Object.keys(TOPICS).map(k => ({ loc: `/blog/topic/${k}/`, lastmod: posts.find(p => p.t === k)?.date || today, pri: '0.6' })),
  ...posts.map(p => ({ loc: p.url, lastmod: p.updated || p.date, pri: '0.8' })),
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>
`);

const rfc822 = d => new Date(d + 'T09:00:00+05:30').toUTCString();
write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>byananya blog</title>
  <link>${SITE}/blog/</link>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
  <description>Startup news from India, YC and beyond, AI automation guides, build logs and running notes by Ananya P Kumar.</description>
  <language>en-in</language>
${posts.slice(0, 30).map(p => `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE}${p.url}</link>
    <guid isPermaLink="true">${SITE}${p.url}</guid>
    <pubDate>${rfc822(p.date)}</pubDate>
    <category>${esc(TOPICS[p.t].label)}</category>
    <description>${esc(p.summary || '')}</description>
  </item>`).join('\n')}
</channel>
</rss>
`);

write('robots.txt', `User-agent: *
Allow: /
Disallow: /automation/

Sitemap: ${SITE}/sitemap.xml
`);

console.log(`Built ${posts.length} posts, ${Object.keys(TOPICS).length} topic pages, sitemap (${urls.length} urls), feed.`);
