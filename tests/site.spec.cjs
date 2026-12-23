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
    else expect(routes).toContain(target);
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
    await expect(page.locator('textarea')).toHaveValue(new RegExp(pages[slug].title));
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
