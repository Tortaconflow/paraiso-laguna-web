const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const sizes = [[320,568],[375,812],[390,844],[414,896],[649,578],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const homes = {es:'/',en:'/en/',fr:'/fr/'};
const cards = '#grid-tours-wrapper .exp-card, #secondary-tours-wrapper .sec-exp-card';
async function isolate(page) {
  await page.route('**/*', route => {
    if (route.request().url().startsWith('http://127.0.0.1:3100/')) return route.continue();
    return route.abort();
  });
  await page.addInitScript(() => {
    window.__consultations = [];
    window.open = url => { window.__consultations.push(url); return null; };
  });
  await page.clock.install({time: new Date('2026-12-24T18:00:00Z')});
}
async function assertViewport(page, width) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
}
async function message(page) {
  const opened = await page.evaluate(() => window.__consultations);
  expect(opened.length).toBeGreaterThan(0);
  const url = new URL(opened.at(-1));
  expect(url.searchParams.get('phone')).toBe('529541611334');
  return url.searchParams.get('text');
}
for (const [lang, url] of Object.entries(homes)) {
  for (const [width,height] of sizes) {
    test(`${lang}: portada ${width}x${height}`, async ({page}) => {
      await page.setViewportSize({width,height});
      await isolate(page);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url, {waitUntil:'domcontentloaded'});
      await expect(page.locator('html')).toHaveClass(/lagoon-holidays/);
      await expect(page.locator(cards)).toHaveCount(11);
      await expect(page.locator('.conversion-journey')).toHaveCount(2);
      await assertViewport(page,width);
      expect(errors).toEqual([]);
    });
  }
  test(`${lang}: categorías, consulta sin datos y fecha opcional`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await isolate(page);
    await page.goto(url, {waitUntil:'domcontentloaded'});
    for (const [category,count] of [['nature',5],['adventure',6],['daytrip',5],['night',3],['all',11]]) {
      await page.locator(`#exp-category-filters button[onclick="filterExperiences('${category}')"]`).click();
      await expect(page.locator(cards).filter({visible:true})).toHaveCount(count);
    }
    await page.locator('#whatsapp-booking-form button[type=submit]').click();
    expect(await message(page)).toContain(lang.toUpperCase());
    await page.locator('#booking-guests').selectOption('6');
    await page.locator('#booking-date').fill('2026-12-28');
    await page.locator('#whatsapp-booking-form button[type=submit]').click();
    expect(await message(page)).toMatch(/6[^\n]*10/);
    expect(await message(page)).toContain('28');
  });
  test(`${lang}: fin de temporada a medianoche de Oaxaca`, async ({page}) => {
    await isolate(page);
    await page.clock.setSystemTime(new Date('2027-01-07T05:59:59Z'));
    await page.goto(url);
    await expect(page.locator('html')).toHaveClass(/lagoon-holidays/);
    await page.clock.setSystemTime(new Date('2027-01-07T06:00:01Z'));
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/lagoon-holidays/);
    await expect(page.locator('.conversion-journey')).toHaveCount(2);
  });
}
const root = path.resolve(__dirname,'..');
function tours(dir, relative = '') {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => {
    if (e.isDirectory() && !['node_modules','assets','.git','tests','docs'].includes(e.name)) return tours(path.join(dir,e.name),path.join(relative,e.name));
    if (e.name === 'index.html' && fs.readFileSync(path.join(dir,e.name),'utf8').includes('data-tour-query')) return ['/'+relative.replaceAll(path.sep,'/')+'/'];
    return [];
  });
}
for (const url of tours(root)) {
  test(`consulta contextual 390px: ${url}`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await isolate(page);
    await page.goto(url,{waitUntil:'domcontentloaded'});
    const form=page.locator('[data-tour-query]');
    await expect(form).toBeVisible();
    await assertViewport(page,390);
    await form.locator('select').selectOption('11');
    await form.locator('input[type=date]').fill('2026-12-28');
    if (await form.locator('[data-query-moon]').count()) await expect(form.locator('[data-query-moon]')).toContainText('%');
    await form.locator('button[type=submit]').click();
    expect(await message(page)).toContain(await form.getAttribute('data-tour-title'));
    const m=await message(page);
    expect(m).toContain('10');
    expect(m).toContain('28');
  });
}
