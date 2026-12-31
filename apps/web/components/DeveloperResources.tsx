import Link from 'next/link';
import type { GeoLocale } from '../lib/geo';
import { sampleRequestHref, SAMPLE_OPTIONS } from '../lib/evaluation-samples';
import { technicalEvaluationRfqHref } from '../lib/procurement-pages';

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 };
const card = { display: 'flex', flexDirection: 'column' as const, gap: 10, padding: 18, border: '1px solid #CBD5E1', borderRadius: 12, background: '#fff', color: '#111827' };
const link = { color: '#1D4ED8', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 };
const action = { ...link, display: 'inline-block', padding: '11px 14px', border: '1px solid #1D4ED8', borderRadius: 8, textAlign: 'center' as const, textDecoration: 'none', marginTop: 'auto' };
const panel = { scrollMarginTop: 92, margin: '0 0 32px', padding: '24px clamp(12px, 2.5vw, 24px)', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 14, color: '#111827' };

const resources = [
  { id:'android', name:'Android SDK', href:'https://github.com/Longvon/MATEYOU-SDK-ANDROID', en:'Native Android AAR and integration documentation.', zh:'原生 Android AAR 与集成文档。' },
  { id:'demo', name:'Android Demo', href:'https://github.com/Longvon/MATEYOU-Android-SDK-Demo', en:'Example Android application for device integration.', zh:'Android 设备接入示例工程。' },
  { id:'ios', name:'iOS SDK', href:'https://github.com/Longvon/MATEYOU-SDK-IOS', en:'Native iOS XCFramework and integration documentation.', zh:'原生 iOS XCFramework 与集成文档。' },
] as const;

const sampleDescriptions = {
  en: [
    'Ceramic reference platform for consumer wellness, sleep trends and customer-owned app evaluation.',
    'Titanium platform for projects evaluating sleep and respiratory-related data. Discuss model-specific capabilities and intended use.',
    'Compare both reference platforms for product selection, fit and app/data integration before choosing a pilot model.',
  ],
  zh: [
    '陶瓷参考平台，面向消费健康、睡眠趋势及自有 App 接入评估。',
    '钛合金平台，面向睡眠与呼吸相关数据评估；具体能力及用途按型号确认。',
    '两个参考平台对比测试，便于产品选型、佩戴及 App／数据接入验证，再确定试产型号。',
  ],
};

export function DeveloperResources({ locale }: { locale: GeoLocale }) {
  const en = locale === 'en';
  return <>
    <section id="developer-resources" aria-labelledby="developer-resources-title" style={panel}>
      <p style={{ fontSize: 12, fontWeight: 700, color: '#1D4ED8', letterSpacing: '.08em', margin: '0 0 8px' }}>{en ? 'DEVELOPER CENTER' : '开发者中心'}</p>
      <h2 id="developer-resources-title" style={{fontSize: 24, margin: '0 0 10px'}}>{en ? 'Explore SDK & demos' : '查看 SDK 与示例工程'}</h2>
      <p style={{color:'#475569', lineHeight:1.65, margin:'0 0 18px'}}>{en ? 'Start with the public platform documentation, then confirm the ring model, firmware and access scope for your app. You can inspect these GitHub resources without submitting an inquiry.' : '先查看各平台公开资料，再确认戒指型号、固件及 App 接入范围。浏览 GitHub 资料无需提交询盘。'}</p>
      <div style={grid}>
        {resources.map(resource => <article key={resource.id} style={card}>
          <h3 style={{fontSize:18, margin:0}}>{resource.name}</h3>
          <p style={{color:'#475569', lineHeight:1.55, margin:0}}>{resource[locale]}</p>
          <a data-developer-resource={resource.id} href={resource.href} target="_blank" rel="noopener noreferrer" style={{...link, marginTop:'auto'}}>{en ? 'View repository on GitHub →' : '查看 GitHub 仓库 →'}</a>
        </article>)}
      </div>
      <p style={{color:'#475569', lineHeight:1.65, margin:'16px 0 10px', fontSize:14}}>{en ? 'HarmonyOS NEXT and uni-app x: discuss the current integration package with our technical team. Public documents and binaries are not an access key or commercial license. Approved SDK/API access is free during sample testing within the agreed scope; raw PPG and Cloud API access require separate confirmation.' : 'HarmonyOS NEXT 与 uni-app x：请向技术团队确认当前集成包。公开文档及二进制不等于访问 Key 或商用授权；经批准的 SDK/API 在约定样品测试范围内免费，原始 PPG 与 Cloud API 权限需分别确认。'}</p>
      <Link href={technicalEvaluationRfqHref(locale)} style={{...action, marginTop:0}}>{en ? 'Apply for SDK / API evaluation →' : '申请 SDK／API 评估 →'}</Link>
    </section>
    <section id="evaluation-samples" aria-labelledby="evaluation-samples-title" style={panel}>
      <p style={{fontSize:12, fontWeight:700, color:'#1D4ED8', letterSpacing:'.08em', margin:'0 0 8px'}}>{en ? 'EVALUATION SAMPLES' : '评估样品'}</p>
      <h2 id="evaluation-samples-title" style={{fontSize:24, margin:'0 0 10px'}}>{en ? 'Choose a sample for your project' : '按项目选择评估样机'}</h2>
      <p style={{color:'#475569', lineHeight:1.65, margin:'0 0 18px'}}>{en ? 'Choose a reference platform, then request a quote. Tell us your quantity, shipping country, preferred size and finish (or ask for sizing help), and SDK/data needs.' : '选择参考平台后申请报价。请说明数量、目的国家、尺码及颜色（或注明需要尺码协助），以及 SDK／数据需求。'}</p>
      <div style={grid}>
        {SAMPLE_OPTIONS.map((option, index) => <article key={option.id} style={card}>
          <h3 style={{fontSize:18, margin:0}}>{option.label}</h3>
          <p style={{color:'#475569', lineHeight:1.55, margin:0}}>{sampleDescriptions[locale][index]}</p>
          <Link data-sample-option={option.id} href={sampleRequestHref(locale,option.id)} style={action}>{en ? 'Request '+option.label+' quote' : '申请 '+option.label+' 报价'}</Link>
        </article>)}
      </div>
      <p style={{fontSize:14, color:'#475569', lineHeight:1.65, margin:'16px 0 0'}}>{en ? 'We confirm model, size/finish availability, accessories, evaluation permissions, private sample pricing and freight before payment. A request is not a confirmed order; pilot and commercial terms are agreed separately.' : '付款前确认型号、尺码／颜色库存、配件、评估权限、样品价格及运费。申请不是已确认订单；试产与商用条件另行约定。'}</p>
    </section>
  </>;
}
