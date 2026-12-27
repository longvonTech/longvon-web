// Runs inside the local procurement regression. Never contact a real lead endpoint.
const assert = require('node:assert/strict');
const path = require('node:path');
const { isValidLeadPhone } = require('@mateyou/lead-contract');

const pages = ['/en', '/en/smart-ring-healthcare-solutions',
  '/en/smart-ring-solution-provider', '/en/smart-ring-oem-odm'];
const actions = [
  { id: 'sample', required: 3, keyword: 'odm-sample-evaluation', extra: '&sample=quick',
    phone: '(202) 555-0123', wire: '202 555-0123' },
  { id: 'sdk', required: 7, keyword: 'sdk-api-evaluation', extra: '',
    phone: '(020) 7946 0123', wire: '020 7946 0123' },
];

module.exports = async function verifyBuyerActions(browser, base, dir) {
  assert.equal(new URL(base).hostname, '127.0.0.1');
  const results = [];
  for (const viewport of [{width: 390, height: 844}, {width: 1280, height: 720}]) {
    for (const landing of pages) for (const a of actions) {
      const label = [landing, viewport.width, a.id].join(' ');
      const context = await browser.newContext({viewport, serviceWorkers: 'block'});
      const posts = [], errors = [], events = [];
      try {
        const headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type',
          'Access-Control-Allow-Methods': 'POST'};
        await context.route('**/*', route => {
          const req = route.request(), u = new URL(req.url());
          if (u.hostname !== '127.0.0.1') return route.abort();
          if (/^\/(?:api\/)?partner-leads$/.test(u.pathname)) {
            if (req.method() === 'OPTIONS') return route.fulfill({status: 204, headers});
            if (req.method() === 'POST') {
              const payload = req.postDataJSON();
              posts.push(payload);
              const ok = isValidLeadPhone(payload.phone);
              return route.fulfill({status: ok ? 201 : 400, headers, json: {submitted: ok}});
            }
          }
          return req.method() === 'GET' ? route.continue() : route.abort();
        });
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        page.on('pageerror', err => errors.push(err.message));
        await page.exposeFunction('collectBuyerEvent', e => events.push(e));
        await page.addInitScript(() => {
          window.addEventListener('longvon:oem-conversion', e => window.collectBuyerEvent(e.detail));
        });
        const first = landing + '?utm_source=chatgpt.com&test_run=buyer-actions';
        await page.goto(base + first, {waitUntil: 'networkidle'});
        const link = page.locator('[data-procurement-cta="buyer-' + a.id + '"]');
        const target = '/en/partner/oem?keyword=' + a.keyword + a.extra + '#oem-rfq';
        assert.equal(await link.getAttribute('href'), target, label);
        const box = await link.boundingBox();
        assert.ok(box && box.y >= 0 && box.y + box.height <= viewport.height, label + ' outside initial viewport: ' + JSON.stringify(box));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
        if (a.id === 'sample') await page.screenshot({path: path.join(dir, landing.slice(1).replace('/','-') + '-' + viewport.width + '.png')});
        await link.click();
        await page.waitForURL(base + target);
        const form = page.locator('#oem-rfq form');
        await form.waitFor();
        await page.waitForFunction(() => {
          const r = document.querySelector('#oem-rfq form')?.getBoundingClientRect();
          return r && r.top < innerHeight && r.bottom > 0;
        });
        assert.equal(await form.locator('[required]').count(), a.required, label);
        const fill = (name, value) => form.locator('[name="' + name + '"]').fill(value);
        await fill('contactName', '[TEST SYNTHETIC INQUIRY]');
        await fill('email', 'buyer@example.invalid');
        if (a.id === 'sdk') {
          await fill('companyName', 'SYNTHETIC ONLY');
          const selects = form.locator('select');
          await selects.nth(0).selectOption('Technology Integration');
          await selects.nth(1).selectOption('HR / HRV');
          await selects.nth(2).selectOption('Prototype / Sample Evaluation');
        }
        const submit = form.locator('button[type="submit"]');
        await fill('phone', '(202) 12');
        await submit.click();
        await form.getByText(/Please enter a valid phone number/).waitFor();
        assert.equal(posts.length, 0);
        await fill('phone', a.phone);
        await submit.click();
        await form.waitFor({state: 'detached'});
        assert.equal(posts.length, 1, label);
        assert.equal(posts[0].phone, a.wire, label);
        assert.equal(posts[0].firstLandingPage, first, label);
        assert.equal(posts[0].sourceKeyword, a.keyword + '|ai:chatgpt', label);
        assert.deepEqual(events.map(e => e.name), ['oem_cta_click','rfq_start','rfq_submit_success'], label);
        assert.ok(events.every(e => e.interest === a.keyword && e.locale === 'en' && e.is_test), label);
        assert.deepEqual(errors, [], label);
        results.push({landing, width: viewport.width, action: a.id, top: Math.round(box.y),
          required: a.required, rejectedInvalid: true, syntheticPosts: 1, events: events.length});
      } finally {
        await context.close();
      }
    }
  }
  return results;
};
