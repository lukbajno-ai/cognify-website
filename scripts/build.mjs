import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (file) => readFileSync(file, 'utf8');
const pages = JSON.parse(read('src/pages.json'));
const layout = read('src/layout.html');
const menu = ['solutions', 'process', 'stack', 'case', 'kariera', 'contact'];
const languages = {
  pl: 'Polski',
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  no: 'Norsk',
  hu: 'Magyar',
};
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
const version = createHash('sha256')
  .update(read('src/assets/site.css'))
  .update(read('src/assets/site.js'))
  .digest('hex')
  .slice(0, 10);
const results = new Map();
for (const [slug, info] of Object.entries(pages)) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Niepoprawna nazwa strony ' + slug);
  const root = slug === 'home' ? './' : '../';
  const dir = slug === 'home' ? 'dist' : 'dist/' + slug;
  const href = (key) => root + (key === 'home' ? '' : key + '/') + 'index.html';
  const nav = menu
    .map((key) => {
      const active = (info.parent ?? slug) === key ? ' aria-current="page"' : '';
      return '<a href="' + href(key) + '"' + active + '>' + escape(pages[key].title) + '</a>';
    })
    .join('\n');
  const links = Object.entries(languages)
    .map(([code, label]) => {
      const url = code === 'pl' ? href(slug) : 'https://cognify.pl/' + info.translations[code];
      return (
        '<a href="' +
        escape(url) +
        '" hreflang="' +
        code +
        '" lang="' +
        code +
        '">' +
        label +
        '</a>'
      );
    })
    .join('\n');
  const fields = {
    slug,
    root,
    title: info.title,
    description: info.description,
    version,
    contact: slug === 'contact' ? '#napisz' : href('contact'),
  };
  const output = layout
    .replace(/\{\{(\w+)\}\}/g, (_, key) => escape(fields[key]))
    .replace('<!--NAV-->', () => nav)
    .replace('<!--LANGUAGES-->', () => links)
    .replace(
      '<!--DEMO-->',
      info.parent === 'case' ? '<script defer src="../assets/demos.js"></script>' : '',
    )
    .replace('<!--PAGE-->', () => read('src/pages/' + slug + '.html'));
  if (
    !output.includes('<h1') ||
    !output.includes('hreflang="pl"') ||
    output.includes('/undefined"')
  )
    throw new Error('Niekompletna strona ' + slug);
  results.set(dir, output);
}
rmSync('dist', { recursive: true, force: true });
cpSync('src/assets', 'dist/assets', { recursive: true });
for (const [dir, output] of results) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + '/index.html', output);
}
console.log('Zbudowano ' + results.size + ' stron w katalogu dist/.');
