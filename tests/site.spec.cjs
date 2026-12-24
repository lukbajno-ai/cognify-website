const { test: base, expect } = require('@playwright/test');
const pages = require('../src/pages.json');
const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
    });
    await use(page);
    expect(errors).toEqual([]);
  },
});
const routes = Object.keys(pages).map((slug) => (slug === 'home' ? '/' : '/' + slug + '/'));
test('12 stron, menu, tytuły, proporcje i odnośniki', async ({ page }) => {
  expect(routes).toHaveLength(12);
  const fragments = new Set(),
    targets = [];
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('nav a')).toHaveText([
      'Co robimy',
      'Jak pracujemy',
      'Jakość',
      'Portfolio',
      'Kariera',
      'Kontakt',
    ]);
    await expect(page.locator('.lang a')).toHaveCount(6);
    const info = await page.evaluate(async () => {
      await document.fonts.ready;
      const links = [...document.links]
        .filter((a) => a.origin === location.origin)
        .map((a) => a.pathname + a.hash);
      const ids = [...document.querySelectorAll('[id]')].map((e) => location.pathname + '#' + e.id);
      return { links, ids, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    expect(info.overflow, route).toBe(false);
    expect(new Set(info.ids).size, route).toBe(info.ids.length);
    info.ids.forEach((id) => fragments.add(id));
    targets.push(...info.links);
  }
  for (const target of new Set(targets)) {
    if (target.includes('#')) expect(fragments.has(target), target).toBe(true);
    else expect(routes).toContain(target.replace(/^\/(en|de|fr|no|hu)\//, '/'));
  }
});
test('menu, przykłady, portfolio i dane do kontaktu', async ({ page }) => {
  await page.goto('/');
  for (const code of ['docdemo', 'reportdemo', 'maildemo']) {
    await page.locator('[aria-controls="' + code + '"]').click();
    await expect(page.locator('#' + code)).toBeVisible();
    await page.locator('#' + code + ' summary').click();
    await expect(page.locator('#' + code + ' details p')).toBeVisible();
  }
  if (await page.locator('.menu').isVisible()) await page.locator('.menu').click();
  await page.getByRole('navigation').getByText('Portfolio').click();
  await expect(page).toHaveURL(/\/case\/$/);
  for (const slug of ['andrzej', 'taskpilot', 'socialboost']) {
    await page.locator('.proj').filter({ hasText: pages[slug].title }).click();
    await expect(page.locator('h1')).toHaveText(pages[slug].title);
    await page.locator('.showcase .pill').click();
    await expect(page.locator('form .project')).toHaveText(new RegExp(pages[slug].title));
    await expect(page.locator('textarea')).toHaveValue('');
    expect(await page.locator('form').evaluate((f) => f.checkValidity())).toBe(false);
    await page.locator('footer').getByText('Portfolio', { exact: true }).click();
  }
  await page.goto('/kariera/');
  await expect(page.locator('.jobs details')).toHaveCount(3);
  await page.locator('.jobs summary').first().click();
  await expect(page.locator('.jobs details[open] .pill')).toHaveAttribute(
    'href',
    /^mailto:kariera@cognify.pl/,
  );
});
test('przewijanie, wybór rozdziałów i ograniczanie ruchu', async ({ page }) => {
  await page.goto('/#solutions');
  await expect(page).toHaveURL(/\/solutions\/$/);
  for (const path of ['/solutions/', '/stack/']) {
    await page.goto(path);
    if (page.viewportSize().height >= 600) {
      await expect(page.locator('.rail button')).toHaveCount(4);
      for (const i of [2, 0]) {
        const dot = page.locator('.rail button').nth(i);
        await dot.click();
        await expect(dot).toHaveAttribute('aria-current', 'step');
        await expect(page.locator('.beat').nth(i)).toBeInViewport();
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.rail')).toBeHidden();
    await expect(page.locator('.choice details')).toHaveCount(4);
    await page.locator('.choice summary').last().click();
    await expect(page.locator('.choice details p').last()).toBeVisible();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
});
test('interaktywne symulacje trzech projektów', async ({ page }) => {
  await page.goto('/andrzej/');
  await page.locator('.demo-link').click();
  await page.locator('.queue button').click();
  await expect(page.locator('.queue dd')).toHaveText(['0', '180', '20']);
  await page.locator('.queue button').click();
  await expect(page.locator('.queue button')).toBeEnabled();
  await page.goto('/taskpilot/#demo');
  await page.locator('#delay').press('End');
  await expect(page.locator('.launch')).toHaveText('11');
  await page.locator('#delay').press('Home');
  await expect(page.locator('.launch')).toHaveText('08');
  await page.goto('/socialboost/#demo');
  const save = page.locator('.compose .pill');
  await page.locator('#copy').fill('Test <b>publikacji</b>');
  await expect(page.locator('.feed p')).toHaveText('Test <b>publikacji</b>');
  await page.locator('.days button').first().click();
  await page.locator('.days button').nth(2).click();
  await expect(save).toBeDisabled();
  await page.locator('.days button').last().click();
  await save.click();
  await expect(page.locator('.feed output')).toHaveText('✓ Pt.');
  await page.locator('#copy').fill('Nowy wpis');
  await expect(save).toBeEnabled();
});
test('wysyłka formularza zatrzymana przed serwerem', async ({ page }) => {
  const destination = 'https://cognify.pl/contact-handler.php';
  await page.route('https://**/*', (route) => route.fulfill({ status: 200, body: 'OK' }));
  await page.goto('/contact/?projekt=taskpilot');
  await expect(page.locator('.lang a[lang=en]')).toHaveAttribute('href', /projekt=taskpilot/);
  const form = page.locator('form');
  await expect(form).toHaveAttribute('action', destination);
  await form.locator('[name=Name]').fill('Test formularza');
  await form.locator('[name=Email]').fill('test@example.invalid');
  await form.locator('textarea').fill('Chcę planować terminy zadań w projekcie.');
  await form.locator('[name=Phone]').fill('000000000');
  await expect(form.locator('.project')).toContainText('TaskPilot');
  await form.locator('[type=submit]').click();
  await expect(form.locator('[name=Consent]')).toBeFocused();
  await expect(form.evaluate((el) => el.checkValidity())).resolves.toBe(false);
  await form.locator('[name=Consent]').check();
  const request = page.waitForRequest(destination);
  await form.locator('[type=submit]').click();
  const post = await request;
  expect(post.method()).toBe('POST');
  expect(post.postDataJSON()).toMatchObject({
    Email: 'test@example.invalid',
    Name: 'Test formularza',
    Consent: 'Tak',
    Company: '',
    Phone: '000000000',
    Message: expect.stringMatching(/TaskPilot\.\s+Chcę planować terminy zadań w projekcie\./),
    _next: 'https://cognify.pl/dziekujemy/',
    _subject: 'Nowe zapytanie z cognify.pl',
    _honey: '',
  });
});
test('animacje, klawiatura i powrót na początek', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('#dlaczego h3')).toHaveCount(4);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 0.72, behavior: 'instant' }));
  await expect
    .poll(() => page.locator('.art img').evaluate((el) => +el.style.opacity))
    .toBeLessThan(0.95);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('.art img')).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.art')).toHaveCSS('transform', 'none');
  await page.locator('.signature a').click();
  await expect(page.locator('.hero h1')).toBeInViewport();
});
test('zmiana języka zachowuje projekt', async ({ page }) => {
  await page.goto('/socialboost/');
  for (const lang of ['en', 'de', 'fr', 'hu', 'no', 'pl']) {
    await page.locator('.lang summary').click();
    await page.locator('.lang a[lang=' + lang + ']').click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveText('SocialBoost');
    await expect(page.locator('.lang a[aria-current]')).toHaveAttribute('lang', lang);
    await expect(page.locator('.workbench')).toBeVisible();
  }
});
test('72 adresy, metadane, wersje językowe i szerokość tekstu', async ({ page }, info) => {
  test.setTimeout(180000);
  const languages = ['pl', 'en', 'de', 'fr', 'hu', 'no'];
  const paths = languages.flatMap((code) =>
    routes.map((path) => (code === 'pl' ? path : '/' + code + path)),
  );
  const fs = require('node:fs');
  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
  const images = new Set();
  for (const path of paths) {
    const html = fs.readFileSync('dist' + path + 'index.html', 'utf8');
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
    expect(sitemap).toContain('<loc>' + canonical + '</loc>');
    expect(new URL(canonical).pathname).toBe(path);
    const image = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]).pathname;
    expect(fs.existsSync('dist' + image)).toBe(true);
    images.add(image);
    expect(html.match(/rel="alternate"/g)).toHaveLength(7);
    expect(html).not.toContain('{{');
    expect(html).not.toContain('cognify-demo');
    for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const link = new URL(href, canonical);
      if (link.origin === new URL(canonical).origin)
        expect(paths).toContain(link.pathname.replace(/index\.html$/, ''));
    }
  }
  expect(images.size).toBe(72);
  if (info.project.name !== 'compact') return;
  for (const path of paths) {
    await page.goto(path);
    const failures = await page.evaluate(async () => {
      await document.fonts.ready;
      const elements = document.querySelectorAll(
        'h1,h2,h3,.nav,.workbench,.tabs,.foot,main,.lead,.choice summary,.jobs summary,.features p',
      );
      return [...elements]
        .filter((e) => e.scrollWidth > e.clientWidth + 2 && e.clientWidth)
        .map((e) => [e.className || e.tagName, e.scrollWidth, e.clientWidth]);
    });
    expect.soft(failures, path).toEqual([]);
  }
});

test('ciągłość poświaty nad stopką przy przewijaniu w obu kierunkach', async ({ page }, info) => {
  for (const route of ['/solutions/', '/process/', '/', '/case/', '/stack/']) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(
      info.project.name === 'compact',
    );
    const band = page.locator('.band');
    const heading = await band.locator('h2').boundingBox();
    const row = await band.locator('.inner').boundingBox();
    expect(heading.x).toBeCloseTo(row.x, 0);
    if (page.viewportSize().width <= 760) {
      const button = await band.locator('a').boundingBox();
      expect(button.x).toBeCloseTo(heading.x, 0);
    }
    for (const block of ['end', 'start', 'end']) {
      await band.evaluate(async (el, block) => {
        el.scrollIntoView({ block, behavior: 'instant' });
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, block);
      const box = await band.boundingBox();
      // Próbka z dolnego marginesu obejmuje sam gradient, bez tekstu i przycisku.
      const strip = await page.screenshot({
        clip: {
          x: 0,
          y: Math.floor(box.y + box.height) - 16,
          width: page.viewportSize().width,
          height: 2,
        },
      });
      const jump = await page.evaluate(async (data) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, 0, image.width, 1).data;
        let delta = 0;
        for (let i = 4; i < pixels.length; i++)
          delta = Math.max(delta, Math.abs(pixels[i] - pixels[i - 4]));
        return delta;
      }, strip.toString('base64'));
      if (block === 'start')
        await info.attach(route.split('/')[1] || 'home', {
          body: await page.screenshot({ clip: box }),
          contentType: 'image/png',
        });
      expect.soft(jump, route + ' ' + block).toBeLessThanOrEqual(4);
    }
  }
});

test('przenikanie przy zmianie zakładki respektuje ograniczenie ruchu', async ({ page }, info) => {
  await page.addInitScript(() => {
    addEventListener('pagereveal', (event) => {
      if (event.viewTransition) {
        document.documentElement.dataset.transition = 'start';
        event.viewTransition.ready.then(
          () => {
            document.documentElement.dataset.transition = 'ready';
          },
          () => {
            document.documentElement.dataset.transition = 'skipped';
          },
        );
      }
    });
  });
  await page.goto('/process/');
  const supports = await page.evaluate(
    () => 'onpagereveal' in window && 'CSSViewTransitionRule' in window,
  );
  if (await page.locator('.menu').isVisible()) await page.locator('.menu').click();
  await page.locator('nav a[href*="/solutions/"]').click();
  await expect(page).toHaveURL(/\/solutions\/$/);
  if (supports && info.project.name !== 'compact')
    await expect(page.locator('html')).toHaveAttribute('data-transition', 'ready');
  else await expect(page.locator('html')).not.toHaveAttribute('data-transition', 'ready');
  await page.goBack();
  await expect(page).toHaveURL(/\/process\/$/);
});
test('odnośniki z oferty otwierają właściwe przykłady i panele', async ({ page }) => {
  for (const [target, selector] of [
    ['stack', '#technologie'],
    ['home', '#maildemo'],
    ['taskpilot', '#panel'],
    ['socialboost', '#panel'],
    ['andrzej', '#panel'],
  ]) {
    await page.goto('/solutions/');
    const href = (target === 'home' ? '/' : '/' + target + '/') + selector;
    const link = page.locator('.examples-nav a[href$="' + href + '"]');
    const details = link.locator('xpath=ancestor::details');
    if ((await details.count()) && !(await link.isVisible()))
      await details.locator('summary').click();
    await link.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await link.click();
    await expect(page).toHaveURL(href);
    await expect(page.locator(selector)).toBeInViewport();
    if (target === 'home')
      await expect(page.locator('#maildemo .proof')).toHaveAttribute('open', '');
    if (selector === '#panel') await expect(page.locator('#panel')).toBeVisible();
  }
});
test('kontakt wymaga tylko imienia i nazwiska, e-maila oraz zgody', async ({ page }) => {
  await page.route('https://**/*', (route) => route.fulfill({ status: 200, body: 'OK' }));
  await page.goto('/contact/');
  const form = page.locator('#napisz');
  await expect(form.locator('button')).toHaveCount(1);
  await expect(form.locator('select, input[type=radio], .counter, .topics')).toHaveCount(0);
  await expect(form.locator(':required')).toHaveCount(3);
  await expect(form.locator('textarea')).toHaveValue('');
  await expect(form.locator('textarea')).not.toHaveAttribute('minlength', /.+/);
  const name = form.locator('[name=Name]'),
    email = form.locator('[name=Email]');
  await name.fill(' a ');
  await form.locator('button').click();
  await expect(name).toBeFocused();
  await name.fill('Test formularza');
  await email.fill('test');
  await form.locator('button').click();
  await expect(email).toBeFocused();
  await email.fill('test@example.invalid');
  await form.locator('[name=Consent]').check();
  await expect(form.evaluate((el) => el.checkValidity())).resolves.toBe(true);
  await form.locator('textarea').fill('CRM');
  await expect(form.evaluate((el) => new FormData(el).get('Message'))).resolves.toContain('CRM');
  await form.locator('textarea').fill('');
  const pending = page.waitForRequest('https://cognify.pl/contact-handler.php');
  await form.locator('button').press('Enter');
  const sent = await pending;
  expect(sent.method()).toBe('POST');
  expect(sent.postDataJSON()).toMatchObject({
    Name: 'Test formularza',
    Email: 'test@example.invalid',
    Message: 'Proszę o kontakt w sprawie bezpłatnej rozmowy.',
    Phone: '',
    Consent: 'Tak',
    _honey: '',
  });
});
test('stare linki prowadzą do prostego formularza w odpowiednim języku', async ({ page }) => {
  for (const lang of ['pl', 'en', 'de', 'fr', 'hu', 'no']) {
    const prefix = lang === 'pl' ? '/' : '/' + lang + '/';
    await page.goto(prefix + 'contact/wybor/');
    await expect(page).toHaveURL(new RegExp(prefix + 'contact/$'));
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    const form = page.locator('#napisz');
    await expect(form.locator('button')).toBeVisible();
    await expect(form.locator('textarea')).toBeVisible();
    await expect(form.locator('[name=_next]')).toHaveValue(
      'https://cognify.pl' + (lang === 'pl' ? '/dziekujemy/' : prefix + 'thanks/'),
    );
    await expect(form.locator('.consent a')).toHaveAttribute(
      'href',
      new URL(prefix + 'polityka-prywatnosci/', page.url()).href,
    );
    const message = await form.evaluate((el) => new FormData(el).get('Message'));
    expect(message.length).toBeGreaterThanOrEqual(20);
    if (lang !== 'pl') expect(message).not.toContain('Proszę o kontakt');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
test('kontakt z dawnej strony i nieznany projekt', async ({ page }) => {
  await page.goto('/#contact');
  await expect(page).toHaveURL(/\/contact\/$/);
  await page.goto('/contact/?projekt=nieznany');
  await expect(page.locator('form .project')).toBeHidden();
  await expect(page.locator('.lang a[lang=en]')).not.toHaveAttribute('href', /projekt/);
  await expect(page.locator('form textarea')).toBeEditable();
});
