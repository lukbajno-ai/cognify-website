import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8').trim();
const rows = read('docs/adresy.csv').split(/\r?\n/).slice(1);
const rules = read('docs/apache-przekierowania.conf')
  .split(/\r?\n/)
  .filter((line) => line.startsWith('RewriteRule '))
  .map((line) => {
    const [, pattern, url, flags] = line.split(' ');
    assert.equal(flags, '[R=301,L,NE]');
    assert.ok(url.startsWith('https://cognify.pl/'));
    return { pattern: new RegExp(pattern), target: url.slice('https://cognify.pl'.length) };
  });
const redirects = (path) => rules.filter((r) => r.pattern.test(path.slice(1))).map((r) => r.target);
const sources = new Set();
const targets = new Set();
for (const row of rows) {
  const [source, target, action] = row.split(',');
  const [path, id] = target.split('#');
  assert.ok(!sources.has(source), source);
  sources.add(source);
  targets.add(path);
  assert.match(path, /^\/(?:[a-z-]+\/)*$/);
  const html = read('dist' + path + 'index.html');
  if (id) assert.ok(html.includes('id="' + id + '"'), target);
  assert.deepEqual(redirects(source), source === target ? [] : [target], source);
  if (action === 'przekierowanie') assert.deepEqual(redirects(source + '/'), [target], source);
  assert.deepEqual(redirects(path), [], path);
}
assert.equal(sources.size, 84);
assert.equal(targets.size, 72);
for (const path of ['/contact-handler.php', '/dziekujemy/', '/en/thanks/', '/assets/site.js'])
  assert.deepEqual(redirects(path), []);
console.log('Sprawdzono 84 dawne adresy, docelowe pliki i sekcje oraz reguły przekierowań.');
