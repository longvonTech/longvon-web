const {test}=require('node:test'); const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const {normalizeLeadPhone,isValidLeadPhone,buildLeadKeyword}=require('@mateyou/lead-contract');

test('English RFQ formats a leading local area code for the retained API', () => {
  const code = fs.readFileSync(path.join(__dirname, '../../apps/web/lib/rfq-phone.ts'), 'utf8');
  const exports = {};
  vm.runInNewContext(ts.transpileModule(code, {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021}
  }).outputText, {exports, require});
  const adapt = exports.rfqPhoneForSubmission;
  for (const [raw, expected] of [
    ['(202) 555-0123', '202 555-0123'],
    ['(020) 7946 0123', '020 7946 0123'],
    ['(02)5550 0123', '025550 0123'],
    ['  +44 (0)20 7946 0958 ', '+44 (0)20 7946 0958'],
    ['+1 (415) 555-0123', '+1 (415) 555-0123'],
    ['1234567', '1234567'], ['+123456789012345', '+123456789012345'],
  ]) {
    assert.equal(adapt(raw), expected);
    assert.ok(isValidLeadPhone(adapt(raw)));
    assert.equal(adapt(raw).replace(/\D/g, ''), raw.replace(/\D/g, ''));
  }
  for (const bad of ['(202) 12', '(202 555-0123', '()5550123', '(202) 555+0123',
    '(202) 555-0123 ext 9', '(202) 1234567890123', ' '.repeat(30) + '(202) 555-0123']) {
    assert.equal(isValidLeadPhone(adapt(bad)), false);
  }
});
function attribution(){const data=new Map();const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};const location={hostname:'www.longvon.com',pathname:'/en/partner/oem',search:''};const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../../apps/web/lib/lead-attribution.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2021}}).outputText,{exports,window:{location},document:{referrer:''},localStorage:storage,sessionStorage:storage,URL,URLSearchParams,Date});return {visit(query){location.search=query;exports.captureLeadAttribution(location.pathname);return exports.readLeadAttribution(location.pathname)}};}
test('multitouch preserves distinct first/latest content and term after plain navigation',()=>{const a=attribution();a.visit('?utm_source=linkedin&utm_medium=social&utm_campaign=A&utm_content=creative-A&utm_term=ring-A');a.visit('?utm_source=chatgpt&utm_medium=ai_assistant&utm_campaign=B&utm_content=creative-B&utm_term=ring-B');const p=a.visit('');for(const [key,value] of Object.entries({firstUtmSource:'linkedin',firstUtmCampaign:'A',firstUtmContent:'creative-A',firstUtmTerm:'ring-A',latestUtmSource:'chatgpt',latestUtmCampaign:'B',latestUtmContent:'creative-B',latestUtmTerm:'ring-B'}))assert.equal(p[key],value,key)});
test('content/term-only latest campaign replaces bundle without mixed old params',()=>{const a=attribution();a.visit('?utm_source=linkedin&utm_medium=social&utm_campaign=A');const p=a.visit('?utm_content=creative-B&utm_term=ring-B');assert.equal(p.latestUtmSource,undefined);assert.equal(p.latestUtmContent,'creative-B');assert.equal(p.latestUtmTerm,'ring-B')});
test('AI keyword suffix survives 200 and 1000 character input',()=>{for(const length of [0,199,200,1000]){const p=buildLeadKeyword('k'.repeat(length),'chatgpt');assert.ok(p.endsWith('ai:chatgpt'));assert.ok(p.length<=200)}});
test('international phone storage preserves independent expected original representations',()=>{for(const [raw,expected] of [[' +61 (0) 412 345 678 ','+61 (0) 412 345 678'],['+44 (0)20 7946 0958','+44 (0)20 7946 0958'],['+1 (415) 555-0123','+1 (415) 555-0123'],['+86 138 0013 8000','+86 138 0013 8000']]){assert.equal(isValidLeadPhone(raw),true);assert.equal(normalizeLeadPhone(raw),expected)}});
