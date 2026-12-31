// Isolated candidate only. All lead POSTs are synthetic and intercepted.
const assert = require('node:assert/strict');
const path = require('node:path');
const options = [['ring1c','Ring1C'],['ring1','Ring1'],['both','Ring1 + Ring1C']];
module.exports = async function checkDeveloperResources(browser, base, dir) {
  assert.equal(new URL(base).hostname, '127.0.0.1');
  const results = [];
  for (const locale of ['en','zh']) for (const viewport of [{width:390,height:844},{width:1280,height:900}]) {
    for (const [id,label] of options) {
      const ctx = await browser.newContext({viewport, serviceWorkers:'block'});
      const posts = [];
      try {
        await ctx.route('**/*', route => {
          const req=route.request(), url=new URL(req.url());
          if (url.hostname !== '127.0.0.1') return route.abort();
          if (/\/(?:api\/)?partner-leads$/.test(url.pathname)) {
            const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST'};
            if (req.method()==='OPTIONS') return route.fulfill({status:204,headers});
            if (req.method()==='POST') {
              posts.push(req.postDataJSON());
              return route.fulfill({status:201,headers,json:{submitted:true}});
            }
          }
          return req.method()==='GET' ? route.continue() : route.abort();
        });
        const page = await ctx.newPage();
        const prefix=locale==='en'?'/en':'';
        const landing=prefix+'/smart-ring-sdk-api?utm_source=chatgpt.com&test_run=developer-resources';
        await page.goto(base+landing, {waitUntil:'networkidle'});
        const resources = page.locator('#developer-resources [data-developer-resource]');
        assert.deepEqual(await resources.evaluateAll(links=>links.map(a=>a.href)),[
          'https://github.com/Longvon/MATEYOU-SDK-ANDROID',
          'https://github.com/Longvon/MATEYOU-Android-SDK-Demo',
          'https://github.com/Longvon/MATEYOU-SDK-IOS',
        ]);
        assert.equal(await page.locator('#evaluation-samples [data-sample-option]').count(),3);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        if (id==='ring1c') {
          await page.locator('#developer-resources').screenshot({path:path.join(dir,'developer-'+locale+'-'+viewport.width+'.png')});
          await page.locator('#evaluation-samples').screenshot({path:path.join(dir,'samples-'+locale+'-'+viewport.width+'.png')});
        }
        await page.locator('[data-sample-option="'+id+'"]').click();
        const target=prefix+'/partner/oem?keyword=odm-sample-evaluation'+(locale==='en'?'&sample=quick':'')+'&model='+id+'#oem-rfq';
        await page.waitForURL(base+target);
        const form=page.locator('#oem-rfq form');
        await form.waitFor();
        assert.equal(await form.locator('[required]').count(),locale==='en'?3:7);
        const field=form.locator(locale==='en'?'[name=sampleModel]':'[name=modelUseCase]');
        assert.equal(await field.inputValue(),label);
        if (locale==='en') {
          await form.locator('[name=contactName]').fill('[TEST SYNTHETIC INQUIRY]');
          await form.locator('[name=email]').fill('sample@example.invalid');
          await form.locator('[name=phone]').fill('(202) 555-0123');
          // Mobile proves model survives even when optional notes are blank. Desktop keeps the existing free-text path.
          if (viewport.width > 390) await form.locator('[name=message]').fill('US8, 1 sample, shipping to Germany, black');
          await form.locator('button[type=submit]').click();
          await form.waitFor({state:'detached'});
          assert.equal(posts.length,1);
          assert.ok(posts[0].remark.includes('Intended Product / Model / Use Case: '+label));
          assert.equal(posts[0].firstLandingPage,landing);
          assert.equal(posts[0].sourceKeyword,'odm-sample-evaluation|ai:chatgpt');
        } else {
          // The localized full-form fallback keeps the existing qualification requirements.
          await form.locator('[name=contactName]').fill('[TEST SYNTHETIC INQUIRY]');
          await form.locator('[name=companyName]').fill('SYNTHETIC ONLY');
          await form.locator('[name=email]').fill('sample@example.invalid');
          await form.locator('[name=phone]').fill('+86 138 0013 8000');
          const selects = form.locator('select');
          await selects.nth(0).selectOption('Technology Integration');
          await selects.nth(1).selectOption('General health monitoring');
          await selects.nth(2).selectOption('Prototype / Sample Evaluation');
          await form.locator('button[type=submit]').click();
          await form.waitFor({state:'detached'});
          assert.equal(posts.length,1);
          assert.ok(posts[0].remark.includes('Intended Product / Model / Use Case: '+label));
          assert.equal(posts[0].firstLandingPage,landing);
          assert.equal(posts[0].sourceKeyword,'odm-sample-evaluation|ai:chatgpt');
        }
        results.push({locale,width:viewport.width,model:label,syntheticPosts:posts.length});
      } finally { await ctx.close(); }
    }
  }
  const ctx=await browser.newContext();
  try {
    await ctx.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'&&route.request().method()==='GET'?route.continue():route.abort());
    const page=await ctx.newPage();
    await page.goto(base+'/en/partner/oem?keyword=odm-sample-evaluation&sample=quick&model=invalid#oem-rfq',{waitUntil:'networkidle'});
    assert.equal(await page.locator('[name=sampleModel]').inputValue(),'');
    await page.goto(base+'/en/partner/oem?keyword=odm-sample-evaluation&sample=quick&model=ring1#oem-rfq',{waitUntil:'networkidle'});
    const selection=page.locator('[name=sampleModel]');
    assert.equal(await selection.inputValue(),'Ring1');
    await selection.selectOption('Ring1C');
    assert.equal(await selection.inputValue(),'Ring1C');
    await page.goto(base+'/en/partner/oem?keyword=odm-sample-evaluation&sample=quick&model=both#oem-rfq',{waitUntil:'networkidle'});
    assert.equal(await page.locator('[name=sampleModel]').inputValue(),'Ring1 + Ring1C');
    await page.goto(base+'/en/partner/oem?keyword=sdk-api-evaluation&model=ring1c#oem-rfq',{waitUntil:'networkidle'});
    assert.equal(await page.locator('[name=modelUseCase]').inputValue(),'');
  } finally { await ctx.close(); }
  return results;
};
