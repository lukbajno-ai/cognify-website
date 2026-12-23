import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { languages, codes, translator, escape } from './locales.mjs';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (file) => readFileSync(file, 'utf8');
const pages = JSON.parse(read('src/pages.json'));
const layout = read('src/layout.html');
const menu = ['solutions', 'process', 'stack', 'case', 'kariera', 'contact'];
const base =
  new URL(process.env.SITE_URL || 'https://cognify-podglad.dusky-ridge-7332.chatgpt.site/').origin +
  '/';
const indexable = process.env.INDEX_SITE === 'true';
if (indexable && !process.env.SITE_URL) throw Error('Indeksowanie wymaga podania SITE_URL.');
// Wariant kontaktu jest dostępny wyłącznie w podglądzie, poza menu i mapą strony.
const demo = 'contact-preview';
if (!indexable) pages[demo] = { ...pages.contact, parent: 'contact' };
const version = createHash('sha256')
  .update(read('src/assets/site.css'))
  .update(read('src/assets/site.js'))
  .update(read('src/assets/demos.js'))
  .update(read('src/assets/contact-preview.js'))
  .update(read('src/assets/contact-preview.css'))
  .digest('hex')
  .slice(0, 10);
const route = (code, slug) =>
  (code === 'pl' ? '' : code + '/') +
  (slug === 'home' ? '' : slug === demo ? 'contact/wybor/' : slug + '/');
function metadata(code, slug, title, description) {
  const url = base + route(code, slug);
  const image = base + 'assets/share/' + code + '/' + slug + '.jpg';
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    url,
    inLanguage: code,
    description,
    image,
    publisher: { '@type': 'Organization', name: 'Cognify', url: base },
  };
  // Przeglądarka musi poznać regułę przed pobraniem zewnętrznego CSS.
  return `<style>@media (prefers-reduced-motion:no-preference) { @view-transition { navigation:auto; } }</style>
<meta name="robots" content="${indexable ? 'index,follow' : 'noindex'}"/>
<link rel="canonical" href="${url}"/>
${[...codes, 'x-default'].map((lang) => `<link rel="alternate" hreflang="${lang}" href="${base + route(lang === 'x-default' ? 'pl' : lang, slug)}"/>`).join('\n')}
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="Cognify"/>
<meta property="og:title" content="${title} — Cognify"/>
<meta property="og:description" content="${description}"/>
<meta property="og:url" content="${url}"/>
<meta property="og:image" content="${image}"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="Cognify — ${title}"/>
<meta name="twitter:card" content="summary_large_image"/>
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`;
}
const results = new Map();
for (const code of codes) {
  const { translate, html } = translator(code);
  const frame = html(layout);
  for (const [slug, info] of Object.entries(pages)) {
    if (!/^[a-z0-9-]+$/.test(slug)) throw Error('Niepoprawna nazwa strony ' + slug);
    const root = slug === 'home' ? './' : slug === demo ? '../../' : '../';
    const siteRoot = code === 'pl' ? root : root + '../';
    const href = (key) => root + route('pl', key) + 'index.html';
    const nav = menu
      .map((key) => {
        const active = (info.parent ?? slug) === key ? ' aria-current="page"' : '';
        return `<a href="${href(key)}"${active}>${translate(pages[key].title)}</a>`;
      })
      .join('\n');
    const links = codes
      .map((lang) => {
        const current = lang === code ? ' aria-current="true"' : '';
        return `<a href="${siteRoot + route(lang, slug)}index.html" hreflang="${lang}" lang="${lang}"${current}>${languages[lang]}</a>`;
      })
      .join('\n');
    const title = translate(info.title),
      description = translate(info.description);
    const fields = {
      slug,
      root,
      title,
      description,
      version,
      language: code,
      short: code.toUpperCase(),
      assets: siteRoot + 'assets/',
      contact: slug === 'contact' ? '#napisz' : href('contact'),
    };
    const localized = 'src/locales/' + code + '/' + slug + '.html';
    const body = existsSync(localized)
      ? read(localized)
      : html(read('src/pages/' + slug + '.html'));
    const output = frame
      .replace('<!--NAV-->', () => nav)
      .replace('<!--LANGUAGES-->', () => links)
      .replace('<!--PAGE-->', () => body)
      .replace(
        '<!--DEMO-->',
        slug === demo
          ? '<link rel="stylesheet" href="{{assets}}contact-preview.css?v={{version}}"/><script defer src="{{assets}}contact-preview.js?v={{version}}"></script>'
          : info.parent === 'case'
            ? '<script defer src="{{assets}}demos.js?v={{version}}"></script>'
            : '',
      )
      .replace('<!--META-->', () =>
        metadata(code, slug === demo ? 'contact' : slug, title, description),
      )
      .replace(/\{\{(\w+)\}\}/g, (_, key) => {
        if (!Object.hasOwn(fields, key)) throw Error('Nieznane pole ' + key);
        return fields[key];
      });
    if (!output.includes('<h1') || !output.includes('hreflang="pl"'))
      throw Error('Niekompletna strona ' + slug);
    results.set(route(code, slug), output);
  }
}
rmSync('dist', { recursive: true, force: true });
cpSync('src/assets', 'dist/assets', { recursive: true });
for (const [path, output] of results) {
  mkdirSync('dist/' + path, { recursive: true });
  writeFileSync('dist/' + path + 'index.html', output);
}
const sitemap = [...results.keys()]
  .filter((path) => !path.endsWith('contact/wybor/'))
  .map((path) => '<url><loc>' + escape(base + path) + '</loc></url>');
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap.join('\n') +
    '\n</urlset>\n',
);
writeFileSync(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\n' + (indexable ? 'Sitemap: ' + base + 'sitemap.xml\n' : ''),
);
console.log('Zbudowano ' + results.size + ' stron w katalogu dist/.');
