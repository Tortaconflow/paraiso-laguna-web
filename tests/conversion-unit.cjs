const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function context(lang = 'es', at = '2026-12-24T18:00:00Z') {
  const calls = [], opened = [];
  const document = {
    documentElement: { lang }, readyState: 'loading',
    getElementById: () => null, querySelector: () => null,
    querySelectorAll: () => [], addEventListener() {}
  };
  class FixedDate extends Date { constructor(...args) { super(...(args.length ? args : [at])); } static now() { return Date.parse(at); } }
  const location = {pathname: lang === 'es' ? '/bioluminiscencia-oaxaca/' : '/' + lang + '/sample/', origin: 'https://paraisolaguna.com'};
  const window = { location, gtag: (...args) => calls.push(args), open: (...args) => opened.push(args) };
  const ctx = vm.createContext({ document, window, location, Date: FixedDate, Intl, URL, console });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8'), ctx);
  const run = expr => vm.runInContext(expr, ctx);
  return { document, ctx, run, calls, opened };
}

for (const lang of ['es','en','fr']) {
  test(lang + ': consultation with optional fields, localized date and ranges', () => {
    const { run, calls, opened } = context(lang);
    const general = run(`buildInquiryMessage('${lang}')`);
    assert.ok(general.includes('Paraíso Laguna'));
    assert.ok(!/undefined|NaN|Invalid Date/.test(general));
    run(`sendInquiry('${lang}', {tour:'Kayak',guests:'6–10',date:'2026-12-28',name:'TEST PERSON',notes:'TEST NOTE'},'tour_inquiry','kayak','consulta de tour')`);
    assert.equal(opened.length, 1);
    const url = new URL(opened[0][0]);
    assert.equal(url.searchParams.get('phone'), '529541611334');
    const msg = url.searchParams.get('text');
    for (const token of ['Kayak','6–10','28','2026','TEST PERSON','TEST NOTE',lang.toUpperCase()]) assert.ok(msg.includes(token), token);
    assert.equal(calls.length, 1);
    assert.equal(calls[0][1], 'whatsapp_click');
    assert.equal(calls[0][2].source_section, 'tour_inquiry');
    assert.equal(calls[0][2].language, lang);
    assert.ok(!JSON.stringify(calls).includes('TEST'));
    assert.deepEqual(Object.keys(calls[0][2]).sort(), ['event_category','language','page_path','source_section','tour_name']);
  });
  test(lang + ': lunar estimates remain bounded and carry a disclaimer', () => {
    const { run, ctx } = context(lang);
    ctx.box = {};
    for (const date of ['2026-12-24','2027-01-07','2027-02-03']) {
      const result = run(`renderLunarEstimate(box,'${date}','${lang}',true)`);
      assert.ok(result.illumination >= 0 && result.illumination <= 100);
      assert.ok(/garant|guarantee/i.test(ctx.box.innerHTML));
      assert.ok(ctx.box.innerHTML.includes('%'));
    }
    run(`renderLunarEstimate(box,'','${lang}',true)`);
    assert.equal(ctx.box.textContent, '');
  });
}

test('Oaxaca date uses local midnight, not visitor or UTC day', () => {
  assert.equal(context('es','2027-01-07T05:59:59Z').run('oaxacaToday()'), '2027-01-06');
  assert.equal(context('es','2027-01-07T06:00:00Z').run('oaxacaToday()'), '2027-01-07');
});

test('All 11 experiences: categories, hidden/inert state, and rapid reset', () => {
  const { document, run } = context();
  const keys = ['biolum','turtles','dolphins','horse','kayak','chacahua','cascadas','tirolesa','termales','mazunte','laguna-sunset'];
  const cards = keys.map(key => ({
    id: 'tour-card-' + key, dataset:{}, hidden:false, attrs:{},
    toggleAttribute(k,v){if(v)this.attrs[k]='';else delete this.attrs[k]},
    removeAttribute(k){delete this.attrs[k]},
    setAttribute(k,v){this.attrs[k]=v}
  }));
  const primary = {contains: c => cards.indexOf(c) < 6};
  const secondary = {contains: c => cards.indexOf(c) >= 6};
  const title = {};
  document.querySelectorAll = sel => sel.includes('.exp-card') ? cards : [];
  document.querySelector = sel => sel === '.secondary-experiences-title' ? title : null;
  document.getElementById = id => id === 'grid-tours-wrapper' ? primary : id === 'secondary-tours-wrapper' ? secondary : null;
  for (const [category, count] of [['nature',5],['adventure',6],['night',3],['daytrip',5],['all',11],['invalid',11]]) {
    run(`filterExperiences('${category}')`);
    assert.equal(cards.filter(c => !c.hidden).length,count);
    for(const card of cards) {
      assert.equal('inert' in card.attrs, card.hidden);
      assert.equal(card.dataset.filteredOut, String(card.hidden));
    }
  }
});
