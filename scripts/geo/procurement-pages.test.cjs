const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript'),{test}=require('node:test'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');

test('root layout omits the analytics child when the ID is unset or empty', async () => {
  const source = fs.readFileSync(path.join(root, 'apps/web/app/layout.tsx'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    fileName: 'layout.tsx',
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021, jsx: ts.JsxEmit.ReactJSX },
  });
  for (const id of [undefined, '', 'synthetic-local-id']) {
    const exports = {};
    const env = id === undefined ? {} : { NEXT_PUBLIC_BAIDU_TONGJI_ID: id };
    const imports = {
      'react/jsx-runtime': require('react/jsx-runtime'),
      'next/headers': { headers: async () => ({ get: () => 'en' }) },
      'next/script': { default: 'script' },
      '../lib/site': { getSiteUrl: () => 'https://www.longvon.com' },
      '../lib/i18n-routes': { HTML_LANG_HEADER: 'x-test-lang' },
      '../components/GlobalNav': { GlobalNav: 'nav' },
      '../components/GlobalFooter': { GlobalFooter: 'footer' },
      '../components/LeadAttributionCapture': { LeadAttributionCapture: 'div' },
      './globals.css': {},
    };
    vm.runInNewContext(outputText, { exports, process: { env }, URL, require: name => imports[name] });
    const html = await exports.default({ children: null });
    const head = html.props.children.find(child => child.type === 'head');
    if (id) assert.equal(head.props.children.props.id, 'baidu-tongji');
    else assert.equal(head.props.children, null, 'do not emit an empty text node inside head');
  }
});
function load(file){const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2021}}).outputText,{exports});return exports}
const m=load('apps/web/lib/procurement-pages.ts'),commercial=load('apps/web/lib/geo-commercial.ts');
test('technical-evaluation links preserve locale and only carry interest, not fabricated acquisition',()=>{for(const l of ['en','zh']){const u=new URL(m.technicalEvaluationRfqHref(l),'https://www.longvon.com');assert.equal(u.pathname,(l==='en'?'/en':'')+'/partner/oem');assert.deepEqual([...u.searchParams], [['keyword','sdk-api-evaluation']])}});
test('both locales define seven capabilities and separate SDK/algorithm/support/cloud scope',()=>{assert.deepEqual(Object.keys(m.PROCUREMENT_COPY.en).sort(),Object.keys(m.PROCUREMENT_COPY.zh).sort());for(const l of ['en','zh']){const c=m.PROCUREMENT_COPY[l];assert.equal(c.capabilities.length,7);assert.equal(c.licensing.length,4);assert.match(c.oemBody,/Ring1/);assert.match(c.oemBody,/Ring1C/);assert.match(c.odmBody,/separately|单独/);assert.match(c.manufacturerH1,/Shenzhen|深圳/);assert.match(c.bleBoundary,/BLE/);assert.match(c.cloudBody,/offline|离线/)}});
test('no new numbers, pricing, medical approvals or firmware-source deliverables in procurement copy',()=>{const s=JSON.stringify(m.PROCUREMENT_COPY);assert.ok(!/\b500\b|\$\d|USD\s*\d|\d+\s*(?:ms|hours?|nm|bytes?)\b|FDA[- ]approved|firmware source code included|固件源码交付/i.test(s));for(const l of ['en','zh']){const c=m.PROCUREMENT_COPY[l];assert.match(c.evaluationIntro,/no public self-serve|不提供公开自助/i);assert.match(c.apiBody,/separate scopes|不同范围/);assert.match(c.healthBoundary,/not a medical device|不是医疗器械/)}});
test('existing pilot summaries do not contradict scoped public standard OEM policy',()=>{for(const l of ['EN','ZH']){const text=JSON.stringify(commercial['COOPERATION_MODES_'+l]);assert.ok(!/does not publish fixed MOQ|不公布固定 MOQ|\b500\b/.test(text));assert.match(text,/ODM/);assert.match(text,/project|项目/)}});
test('protected page, RFQ, attribution, OEM policy, URL redirects and Prisma sources match applicable baseline',()=>{const crypto=require('node:crypto'),manifest=require('./procurement-protected-files.json');for(const e of manifest.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,e.path))).digest('hex'),e.sha256,e.path)});

test('evaluation options only prefill validated model interest and preserve locale without creating attribution',()=>{
 const e=load('apps/web/lib/evaluation-samples.ts');
 assert.deepEqual(e.SAMPLE_OPTIONS.map(x=>x.id).join(','),'ring1c,ring1,both');
 assert.equal(e.sampleModelLabel('both'),'Ring1 + Ring1C');
 assert.equal(e.sampleModelLabel('<script>'),'');
 for(const locale of ['en','zh']) for(const {id} of e.SAMPLE_OPTIONS){
  const u=new URL(e.sampleRequestHref(locale,id),'https://www.longvon.com');
  assert.equal(u.pathname,(locale==='en'?'/en':'')+'/partner/oem');
  assert.equal(u.searchParams.get('keyword'),'odm-sample-evaluation');
  assert.equal(u.searchParams.get('model'),id);
  assert.equal(u.searchParams.get('sample'),locale==='en'?'quick':null);
  assert.equal(u.hash,'#oem-rfq');
  assert.equal([...u.searchParams.keys()].some(k=>k.startsWith('utm_')),false);
 }
});
