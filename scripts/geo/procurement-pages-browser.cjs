// Isolated candidate regression. Every lead POST is intercepted; external requests are denied.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.GEO_BASE_URL||'http://127.0.0.1:34673',dir=path.resolve(process.env.PROCUREMENT_EVIDENCE_DIR||'.geo-evidence/procurement');
assert.equal(new URL(base).hostname,'127.0.0.1');fs.mkdirSync(dir,{recursive:true});

// Inspect the wire response. Hydration can move a late link into the DOM head
// and hide a regression in the HTML that search engines initially receive.
async function checkInitialMetadata() {
  const results = [];
  for (const name of ['technology', 'sleep-monitoring', 'manufacturer', 'oem-odm', 'sdk-api']) {
    const path = '/en/smart-ring-' + name;
    const url = 'https://www.longvon.com' + path;
    for (const agent of ['Mozilla/5.0', 'Googlebot/2.1']) {
      const res = await fetch(base + path + '?utm_source=regression', {
        headers: { 'user-agent': agent }, redirect: 'manual',
      });
      const label = path + ' ' + agent;
      assert.equal(res.status, 200, label);
      const html = await res.text();
      const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
      assert.ok(head, label);
      const links = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/gi) || [];
      assert.equal(links.length, 1, label);
      assert.ok(head.includes(links[0]), label + ' canonical must precede </head>');
      assert.ok(links[0].includes('href="' + url + '"'), label + ' canonical must be clean');
      assert.match(head, /<title>[^<]+<\/title>/i, label);
      assert.match(head, /<meta\b[^>]*name="description"[^>]*>/i, label);
      assert.equal((head.match(/<link\b[^>]*\bhreflang=/gi) || []).length, 3, label);
      results.push({ path, agent });
    }
  }
  return results;
}

(async()=>{const browser=await chromium.launch({headless:true,...(process.env.GEO_CHROME_EXECUTABLE?{executablePath:process.env.GEO_CHROME_EXECUTABLE}:{})});const report={startedAt:new Date().toISOString(),scope:'local built candidate, synthetic intercepted POST only',productionPosts:0,tests:[],internalLinks:[],errors:[]},checked=new Set();try{
 report.initialMetadata = await checkInitialMetadata();
 report.buyerActions = await require('./buyer-actions-browser.cjs')(browser, base, dir);
 report.developerResources = await require('./developer-resources-browser.cjs')(browser, base, dir);
 const sdkPath = '/en/smart-ring-sdk-api';
 const sdkUrl = 'https://www.longvon.com' + sdkPath;
 const directory = await fetch(base + '/llms.txt');
 assert.equal(directory.status, 200);
 const englishPages = (await directory.text()).split('## Core pages (English)')[1].split('\n## ')[0];
 assert.equal(englishPages.split('](' + sdkUrl + ')').length, 2, 'one English SDK directory link');
 const technology = await (await fetch(base + '/en/smart-ring-technology')).text();
 const hero = technology.match(/<a\b[^>]*data-procurement-cta="technology-sdk"[^>]*>/g) || [];
 assert.equal(hero.length, 1);
 assert.ok(hero[0].includes('href="' + sdkPath + '"'), 'clean SDK URL in initial technology HTML');
 // A failed client-side transition may change the URL while leaving the buyer on the old page.
 report.rfqNavigation = [];
 for (const [slug, label, target, mobile] of [
   ['technology', 'Request OEM/ODM Consultation', '', false],
   ['manufacturer', 'Request OEM/ODM Consultation', '', false],
   ['oem-odm', 'Discuss sample suitability', '?keyword=odm-sample-evaluation', true],
   ['technology', 'Apply for SDK or API access', '?keyword=sdk-api-evaluation#oem-rfq', true],
   ['technology', 'Request sample pricing', '?keyword=odm-sample-evaluation&sample=quick#oem-rfq', false],
   ['sdk-api', 'Request sample pricing', '?keyword=odm-sample-evaluation&sample=quick#oem-rfq', true],
   ['products/ring1c', 'Request Ring1C sample pricing', '?keyword=odm-sample-evaluation&sample=quick&model=ring1c#oem-rfq', false],
   ['products/ring1c', 'Request Ring1C sample pricing', '?keyword=odm-sample-evaluation&sample=quick&model=ring1c#oem-rfq', true],
 ]) {
   const viewport = mobile ? {width:390,height:844} : {width:1280,height:720};
   const ctx = await browser.newContext({viewport});
   try {
     await ctx.route('**/*', route => {
       const req = route.request();
       return req.method() === 'GET' && new URL(req.url()).hostname === '127.0.0.1'
         ? route.continue() : route.abort();
     });
     const page = await ctx.newPage();
     page.on('pageerror', err => report.errors.push(err.message));
     const isRing1c = slug === 'products/ring1c';
     const pathname = isRing1c ? '/en/products/ring1c' : '/en/smart-ring-'+slug;
     await page.goto(base+pathname, {waitUntil:'networkidle'});
     assert.ok(await page.title(), slug+' missing title after hydration');
     const viaSdk = slug === 'technology' && target !== '';
     if (viaSdk) {
       const sdk = page.locator('[data-procurement-cta="technology-sdk"]');
       await sdk.click();
       await page.waitForURL(base + sdkPath);
       assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), sdkUrl);
       assert.equal(await page.locator('[data-procurement-cta="sdk-evaluation"]').getAttribute('href'),
         '/en/partner/oem?keyword=sdk-api-evaluation#oem-rfq');
       assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
     }
     const entry = viaSdk
       ? page.locator(target.includes('sample=quick') ? '[data-procurement-cta="sdk-sample"]' : '[data-procurement-cta="sdk-hero"]')
       : page.getByRole('link', {name:label,exact:true});
     if (viaSdk) assert.equal((await entry.innerText()).trim(), label);
     if (isRing1c) {
       const box = await entry.boundingBox();
       assert.ok(box && box.y >= 0 && box.y + box.height <= viewport.height, 'sample link above the fold');
       assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
       assert.equal(await page.getByRole('link', {name:'OEM / ODM →',exact:true}).getAttribute('href'), '/en/partner/oem');
     }
     await entry.click();
     await page.waitForURL(base+'/en/partner/oem'+target);
     const form = page.locator('#oem-rfq form');
     await form.locator('input[name="contactName"]').waitFor({state:'visible',timeout:8000});
     assert.equal(await form.locator('[required]').count(), target.includes('sample=quick') ? 3 : 7);
     if (isRing1c) {
       assert.deepEqual(await form.locator('[required]').evaluateAll(fields => fields.map(f => f.name)), ['contactName','email','phone']);
       assert.ok(await form.getByRole('button', {name:'Send sample request'}).isEnabled());
       assert.equal(await form.locator('[name=sampleModel]').inputValue(), 'Ring1C');
     }
     if (isRing1c || viaSdk) {
       await page.waitForFunction(() => {
         const box = document.querySelector('#oem-rfq form')?.getBoundingClientRect();
         return box && box.top < innerHeight && box.bottom > 0;
       }, null, {timeout:5000});
     }
     assert.ok(await form.locator('button[type="submit"]').isVisible());
     report.rfqNavigation.push({slug, label, target, viewport, formVisible:true});
   } finally {
     await ctx.close();
   }
 }
 for(const locale of ['en','zh'])for(const kind of ['manufacturer','sdk']){
  const prefix=locale==='en'?'/en':'',slug=kind==='sdk'?'smart-ring-sdk-api':'smart-ring-manufacturer',pathname=prefix+'/'+slug,ctx=await browser.newContext({viewport:{width:1440,height:1100}}),page=await ctx.newPage(),posts=[];
  let errorStatus=[400,429,500,502][report.tests.length];
  await ctx.route('**/*',route=>{const req=route.request(),u=new URL(req.url());if(u.hostname==='127.0.0.1'&&/\/(?:api\/)?partner-leads$/.test(u.pathname)){
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST'}});
   if(req.method()==='POST'){posts.push(req.postDataJSON());const status=errorStatus||201;errorStatus=null;return route.fulfill({status,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:JSON.stringify(status===201?{submitted:true}:{message:['phone must be valid','SYNTHETIC_INTERNAL_NOT_PUBLIC']})})}
  }return req.method()==='GET'&&u.hostname==='127.0.0.1'?route.continue():route.abort()});
  page.on('pageerror',e=>report.errors.push(e.message));
  const first='?test_run=GEO-43-004&utm_source=chatgpt&utm_medium=ai_assistant&utm_campaign=SYNTHETIC-FIRST&utm_content=first-'+kind+'&utm_term=first-research';
  const latest='?test_run=GEO-43-004&utm_source=perplexity&utm_medium=ai_assistant&utm_campaign=SYNTHETIC-LATEST&utm_content=latest-'+kind+'&utm_term=latest-integration';
  assert.equal((await page.goto(base+pathname+first,{waitUntil:'networkidle'})).status(),200);await page.waitForFunction(()=>!!localStorage.getItem('lv_attr_v2'));
  assert.equal((await page.goto(base+pathname+latest,{waitUntil:'networkidle'})).status(),200);await page.waitForFunction(()=>JSON.parse(localStorage.getItem('lv_attr_v2')).latest.utmCampaign==='SYNTHETIC-LATEST');
  assert.equal(await page.locator('html').getAttribute('lang'),locale==='en'?'en':'zh-CN');
  const logo=page.locator('a.nav-logo img');await logo.waitFor({state:'visible'});await logo.evaluate(img=>img.decode());assert.ok(await logo.evaluate(img=>img.complete&&img.naturalWidth>0&&img.naturalHeight>0));await page.locator('a.nav-logo').screenshot({path:path.join(dir,locale+'-'+kind+'-nav-logo.png')});
assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://www.longvon.com'+pathname);
  for(const [lang,p]of [['en','/en/'+slug],['zh-CN','/'+slug],['x-default','/'+slug]])assert.equal(await page.locator(`link[rel="alternate"][hreflang="${lang}"]`).getAttribute('href'),'https://www.longvon.com'+p);
  const schemas=await page.locator('script[type="application/ld+json"]').evaluateAll(xs=>xs.map(x=>JSON.parse(x.textContent))),faq=schemas.filter(x=>x['@type']==='FAQPage');assert.equal(faq.length,1);assert.ok(schemas.some(x=>x['@type']==='BreadcrumbList'));assert.equal(faq[0].mainEntity.length,kind==='sdk'?10:3);
  for(const q of faq[0].mainEntity){assert.ok(await page.getByRole('heading',{name:q.name,exact:true}).isVisible());assert.ok(await page.getByText(q.acceptedAnswer.text,{exact:true}).first().isVisible())}
  if(kind==='sdk'){
   assert.deepEqual(await page.locator('article>section').evaluateAll(xs=>xs.map(x=>x.id)),['developer-resources','evaluation-samples','100hz-raw-ppg','smart-ring-sdk','cloud-health-algorithms','cloud-api-integration','technical-evaluation']);
   assert.equal(await page.locator('article nav a').count(),5);await page.locator('article nav a[href="#technical-evaluation"]').click();assert.ok(await page.locator('#technical-evaluation').isVisible());
  }else{const text=await page.locator('[data-oem-moq]').innerText();assert.match(text,/Ring1/);assert.match(text,/Ring1C/);assert.match(text,/1,000/);assert.match(text,/ODM/);assert.ok(!/\b500\b/.test(await page.locator('article').innerText()));assert.equal(await page.locator('article dl>div').count(),7)}
  const hrefs=await page.locator('article a').evaluateAll(xs=>xs.map(x=>x.getAttribute('href')));
  for(const href of hrefs){if(!href||!href.startsWith('/'))continue;const u=new URL(href,base);if(locale==='en')assert.ok(u.pathname.startsWith('/en/'));else assert.ok(!u.pathname.startsWith('/en/'));if(!checked.has(u.pathname)){const r=await fetch(base+u.pathname);assert.equal(r.status,200,u.pathname);checked.add(u.pathname);report.internalLinks.push(u.pathname)}}
  // Browser screenshots of the actual candidate, not generated mockups.
  await page.goto(base+pathname+latest,{waitUntil:'networkidle'});fs.writeFileSync(path.join(dir,`${locale}-${kind}-after.html`),await page.content());await page.screenshot({path:path.join(dir,`${locale}-${kind}-after-desktop.png`),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(dir,`${locale}-${kind}-after-mobile.png`),fullPage:true});await page.setViewportSize({width:1440,height:1100});
  const cta=kind==='sdk'?page.locator('[data-procurement-cta="sdk-hero"]'):page.locator('a[data-oem-stage="0"]').first(),interest=kind==='sdk'?'sdk-api-evaluation':'odm-sample-evaluation';
  const anchor = locale === 'en' && kind === 'sdk' ? '#oem-rfq' : '';
  await cta.click();await page.waitForURL(base+prefix+'/partner/oem?keyword='+interest+anchor);await page.waitForFunction(()=>document.querySelector('input[name="contactName"]')&&Object.keys(document.querySelector('input[name="contactName"]')).some(k=>k.startsWith('__reactProps$')));
  const form=page.locator('form'),phone=locale==='en'?'+44 7700 900123':'+61 (0) 412 345 678';
  await form.locator('[name="contactName"]').fill('[TEST SYNTHETIC GEO-43-004] '+locale);await form.locator('[name="companyName"]').fill('SYNTHETIC PROCUREMENT ONLY');await form.locator('[name="email"]').fill('geo43-004@example.invalid');await form.locator('[name="phone"]').fill(phone);
  const selects=form.locator('select');await selects.nth(0).selectOption(kind==='sdk'?'Technology Integration':'OEM');await selects.nth(1).selectOption('HR / HRV');await selects.nth(2).selectOption('Prototype / Sample Evaluation');await form.locator('textarea').fill('SYNTHETIC raw PPG / SDK / cloud evaluation, no purchase commitment');
  await form.locator('button[type="submit"]').click();await form.getByRole('link',{name:/general@longvon.com/}).waitFor();assert.equal(posts.length,1);assert.ok(!/SYNTHETIC_INTERNAL_NOT_PUBLIC/.test(await page.locator('body').innerText()));assert.equal(await page.locator('form').count(),1);
  const failedStatus=[400,429,500,502][report.tests.length];const errorText=await form.getByRole('alert').innerText();assert.ok(errorText.length>20);await page.screenshot({path:path.join(dir,`${locale}-${kind}-failure-${failedStatus}.png`),fullPage:true});
  await form.locator('button[type="submit"]').click();await page.waitForFunction(()=>!document.querySelector('form'));assert.equal(posts.length,2);const b=posts[1];
  assert.equal(b.cooperationType,'oem');assert.equal(b.phone,phone);assert.equal(b.sourcePage,prefix+'/partner/oem');assert.equal(b.sourceKeyword,interest+'|ai:chatgpt');assert.equal(b.firstLandingPage,pathname+first);assert.equal(b.firstUtmSource,'chatgpt');assert.equal(b.latestUtmSource,'perplexity');assert.equal(b.firstUtmCampaign,'SYNTHETIC-FIRST');assert.equal(b.latestUtmCampaign,'SYNTHETIC-LATEST');assert.equal(b.firstUtmContent,'first-'+kind);assert.equal(b.latestUtmContent,'latest-'+kind);assert.equal(b.firstUtmTerm,'first-research');assert.equal(b.latestUtmTerm,'latest-integration');assert.equal(b.attributionChannel,'AI Assistant');assert.equal(b.website,undefined);
  if (locale === 'en' && kind === 'sdk') {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + pathname + latest);
    await page.getByRole('link', { name: 'Request sample pricing' }).click();
    await page.waitForURL(base + '/en/partner/oem?keyword=odm-sample-evaluation&sample=quick#oem-rfq');
    const sample = page.locator('#oem-rfq form');
    await sample.getByRole('heading', { name: 'Request smart ring sample pricing' }).waitFor();
    assert.deepEqual(await sample.locator('input[required]').evaluateAll(inputs => inputs.map(input => input.name)), ['contactName', 'email', 'phone']);
    assert.equal(await sample.locator('select').count(), 1);
    assert.equal(await sample.locator('[name=sampleModel]').inputValue(), '');
    assert.equal(await sample.locator('[name=sampleModel]').getAttribute('required'), null);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await sample.locator('[name="contactName"]').fill('[TEST SYNTHETIC SAMPLE]');
    await sample.locator('[name="email"]').fill('sample@example.invalid');
    await sample.locator('[name="phone"]').fill(phone);
    await sample.getByRole('button', { name: 'Send sample request' }).click();
    await page.getByText('Sample request received', { exact: true }).waitFor();
    assert.equal(posts.length, 3);
    assert.equal(posts[2].companyName, undefined);
    assert.match(posts[2].remark, /Prototype \/ Sample Evaluation/);
    assert.equal(posts[2].sourceKeyword, 'odm-sample-evaluation|ai:chatgpt');
    report.quickSample = { mobileWidth: 390, requiredFields: 3, syntheticPosts: 1, sourcePreserved: true };
  }
  fs.writeFileSync(path.join(dir,`${locale}-${kind}-synthetic-payload.json`),JSON.stringify(b,null,2)+'\n');report.tests.push({locale,kind,status:200,canonical:true,hreflang:true,visibleFaqMatchesSchema:true,mobileOverflow:false,cta:prefix+'/partner/oem?keyword='+interest,syntheticPosts:2,errorStatus:failedStatus,errorText,emailFallback:true,firstLatestUtmAndAiPreserved:true,phoneUnchanged:true});await ctx.close();
 }
 for(const p of ['/en/smart-ring-respiratory','/smart-ring-respiratory']){const r=await fetch(base+p,{redirect:'manual'});assert.equal(r.status,308);assert.equal(r.headers.get('location'),p.replace('smart-ring-respiratory','smart-ring-sleep-respiratory'))}
 const xml=await(await fetch(base+'/sitemap.xml')).text();for(const slug of ['smart-ring-manufacturer','smart-ring-sdk-api'])for(const prefix of ['/en',''])assert.equal(xml.split('<loc>https://www.longvon.com'+prefix+'/'+slug+'</loc>').length-1,1);assert.ok(!xml.includes('<loc>https://www.longvon.com/en/smart-ring-respiratory</loc>'));
 assert.deepEqual(report.errors,[]);report.result='PASS';
}catch(e){report.result='FAIL';report.failure=e.stack;process.exitCode=1}finally{report.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
