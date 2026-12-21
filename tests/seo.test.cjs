const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const sitemapConfig = require('../next-sitemap.config');
const projects = require('../data/projects.json');
const skills = require('../data/skills.json');

const root = path.join(__dirname, '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const siteUrl = sitemapConfig.siteUrl;
const pages = [
  { file: 'index', pathname: '/', title: 'Vivek Parmar | Senior AI-Native Full-Stack Engineer', ogType: 'profile' },
  { file: 'resume', pathname: '/resume', title: 'Vivek Parmar Resume | Senior AI-Native Full-Stack Engineer', ogType: 'website' },
];

for (const { file, pathname, title, ogType } of pages) {
  test(`${pathname} includes route-specific SEO and GEO metadata in the initial HTML`, () => {
    const html = read(`.next/server/pages/${file}.html`);
    const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
    const url = `${siteUrl}${pathname === '/' ? '' : pathname}`;
    const titles = [...head.matchAll(/<title\b[^>]*>(.*?)<\/title>/g)];
    assert.equal(titles.length, 1);
    assert.ok(titles[0][1].startsWith(title));
    assert.ok(titles[0][1].length <= 65, `Title too long for SERPs: ${titles[0][1].length}`);
    assert.equal((head.match(/rel="canonical"/g) || []).length, 1);
    assert.ok(head.includes(`rel="canonical" href="${url}"`));
    assert.equal((head.match(/name="description"/g) || []).length, 1);
    assert.match(head, /name="description" content="[^"]{80,165}"/);
    assert.ok(head.includes(`property="og:url" content="${url}"`));
    assert.ok(head.includes(`property="og:type" content="${ogType}"`));
    assert.match(head, /property="og:image:width" content="1200"/);
    assert.match(head, /property="og:image:height" content="630"/);
    assert.match(head, /name="twitter:card" content="summary_large_image"/);
    assert.match(head, /name="robots" content="index, follow/);
    assert.match(head, /name="googlebot" content="index, follow/);
    assert.ok(head.includes(`rel="alternate" type="text/plain" href="${siteUrl}/llms.txt"`));
    assert.ok(head.includes(`rel="alternate" type="text/plain" href="${siteUrl}/llms-full.txt"`));
    assert.ok(head.includes('rel="me" href="https://github.com/Vivekparmar999"'));
    assert.ok(!head.includes('highlight.js'), 'Unused render-blocking highlight.js CSS must be removed');
    assert.ok(head.includes('"send_page_view":false'));
    assert.ok(head.includes('https://www.googletagmanager.com/gtm.js?id=G-KR2Y21KPVJ'));
    assert.ok(!head.includes('/gtag/js?'));
    assert.ok(!head.includes("gtag('config'"));
    assert.ok(head.indexOf("gtag('set'") < head.indexOf('https://www.googletagmanager.com/gtm.js?'));
    assert.ok(!head.includes('"debug_mode"'), 'Production must omit debug_mode, not set it to false');
    const image = head.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(image.startsWith(`${siteUrl}/`));
    assert.ok(existsSync(path.join(root, 'public', new URL(image).pathname)));
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1);
    assert.ok(html.includes('<header'), 'Missing semantic <header>');
    assert.ok(html.includes('<nav'), 'Missing semantic <nav>');
    assert.ok(html.includes('<main'), 'Missing semantic <main>');
    assert.ok(html.includes('<footer'), 'Missing semantic <footer>');

    const jsonLd = JSON.parse(head.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.equal(jsonLd['@context'], 'https://schema.org');
    const person = jsonLd['@graph'].find((item) => item['@type'] === 'Person');
    const website = jsonLd['@graph'].find((item) => item['@type'] === 'WebSite');
    const profile = jsonLd['@graph'].find((item) => item['@type'] === 'ProfilePage');
    const breadcrumbs = jsonLd['@graph'].find((item) => item['@type'] === 'BreadcrumbList');
    assert.equal(person.name, 'Vivek Parmar');
    assert.ok(person.worksFor && person.worksFor.name);
    assert.ok(Array.isArray(person.hasCredential) && person.hasCredential.length > 0);
    for (const skill of [...skills.professional, ...skills.databases, ...skills.tools]) {
      assert.ok(person.knowsAbout.includes(skill), `Person.knowsAbout missing skill: ${skill}`);
    }
    assert.ok(person.sameAs.includes('https://github.com/Vivekparmar999'));
    assert.equal(website.url, siteUrl);
    assert.equal(profile.url, url);
    assert.equal(profile.mainEntity['@id'], person['@id']);
    assert.ok(profile.dateModified);
    assert.ok(breadcrumbs && breadcrumbs.itemListElement.length === (pathname === '/' ? 1 : 2));

    if (pathname === '/') {
      for (const prop of ['profile:first_name', 'profile:last_name', 'profile:username']) {
        assert.match(head, new RegExp(`<meta[^>]*property="${prop}"[^>]*data-next-head`), `${prop} must be tracked by next/head`);
      }
      const itemList = jsonLd['@graph'].find((item) => item['@type'] === 'ItemList');
      const faqSchema = jsonLd['@graph'].find((item) => item['@type'] === 'FAQPage');
      assert.ok(itemList && itemList.itemListElement.length === projects.length);
      assert.equal(faqSchema, undefined, 'Do not emit FAQPage JSON-LD without visible FAQ content');
    } else {
      assert.ok(!head.includes('property="profile:first_name"'));
      const pdfDoc = jsonLd['@graph'].find((item) => item['@type'] === 'DigitalDocument');
      assert.ok(pdfDoc && pdfDoc.encodingFormat === 'application/pdf');
    }
  });
}

test('homepage and resume content are crawlable without JavaScript and free of HTML issues', () => {
  const home = read('.next/server/pages/index.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  assert.ok(home.includes('Sitecore Certified Developer'), 'Hero role text must render in SSR HTML');
  assert.ok(!home.includes('I`m'), 'Backtick apostrophes must not appear in rendered copy');
  assert.ok(!home.includes('id="faq"'), 'Homepage should not render a visible FAQ section');
  for (const project of projects) {
    assert.ok(home.includes(project.title), `Missing project: ${project.title}`);
    for (const url of [project.github_url, project.demo_url].filter(Boolean)) {
      assert.ok(home.includes(`href="${url}"`), `Missing crawlable project link: ${url}`);
    }
  }
  const ids = [...home.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'Duplicate HTML id attributes found on homepage');
  assert.ok(!/<a\b(?![^>]*\bhref=)[^>]*>/.test(home), 'Every anchor should have a destination');
  assert.match(home, /<a[^>]*href="\/resume"[^>]*>View Resume<\/a>/);

  const resume = read('.next/server/pages/resume.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  assert.match(resume, /<a[^>]*href="\/vivek%20Resume\.pdf"/);
  assert.match(resume, /<iframe[^>]*title="Vivek Parmar resume"/);
  assert.ok(!resume.includes('Resume Summary'), 'Resume page should not render a duplicate Resume Summary section');
});

test('AI discovery, manifest, and sitemap resources are generated correctly', () => {
  const manifest = JSON.parse(read('public/site.webmanifest'));
  assert.ok(manifest.name && manifest.short_name, 'site.webmanifest must set name and short_name');
  assert.equal(manifest.start_url, '/');

  const robots = read('public/robots.txt');
  for (const agent of [
    '*',
    'Googlebot',
    'Google-Extended',
    'Bingbot',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'Applebot-Extended',
    'Meta-ExternalAgent',
  ]) {
    assert.ok(robots.includes(`User-agent: ${agent}\nAllow: /`), `robots.txt missing policy for ${agent}`);
  }
  assert.ok(robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`));

  const sitemap = read('public/sitemap-0.xml');
  for (const { pathname } of pages) {
    assert.ok(sitemap.includes(`<loc>${siteUrl}${pathname === '/' ? '' : pathname}</loc>`));
  }
  assert.ok(sitemap.includes('<lastmod>'), 'Sitemap entries should include lastmod');
  assert.match(sitemap, /<priority>1(?:\.0)?<\/priority>/, 'Homepage should have priority 1.0');
  assert.ok(sitemap.includes('<priority>0.8</priority>'), 'Resume page should have priority 0.8');
  assert.ok(!sitemap.includes('/404'));

  const llms = read('public/llms.txt');
  assert.match(llms, /^# Vivek Parmar/);
  assert.ok(llms.includes(`${siteUrl}/resume`));
  assert.ok(llms.includes(`${siteUrl}/llms-full.txt`), 'llms.txt should link to llms-full.txt');
  assert.ok(llms.includes('https://github.com/Vivekparmar999'));

  const llmsFull = read('public/llms-full.txt');
  assert.match(llmsFull, /^# Vivek Parmar/);
  assert.ok(llmsFull.includes('## Profile'));
  assert.ok(llmsFull.includes('## Experience'));
  assert.ok(llmsFull.includes('## Frequently Asked Questions'));
});

test('error pages are not indexable portfolio profiles', () => {
  for (const code of [404, 500]) {
    const html = read(`.next/server/pages/${code}.html`);
    assert.match(html, /name="robots" content="noindex/);
    assert.ok(!html.includes('rel="canonical"'));
    assert.ok(!html.includes('application/ld+json'));
  }
});
