import { DeveloperResources } from '../../../components/DeveloperResources';
import { SdkIntegrationModules } from '../../../components/SdkIntegrationModules';
import { PROCUREMENT_COPY, technicalEvaluationRfqHref } from '../../../lib/procurement-pages';
import { OEM_JOURNEY_COPY, oemJourneyPath, oemJourneyRfqHref } from '../../../lib/oem-journey';
import type { Metadata } from 'next';
import Link from 'next/link';
import { GeoPageLayout, p } from '../../../components/GeoPageLayout';
import { getSiteUrl } from '../../../lib/site';
import {
  geoAlternates,
  geoPath,
} from '../../../lib/geo';

import { RawPpgSection } from '../../../components/RawPpgSection';
import { RAW_PPG_COPY } from '../../../lib/raw-ppg';

const site = getSiteUrl();
const SLUG = 'smart-ring-sdk-api';
const sdkUrl = `${site}${geoPath(SLUG, 'en')}`;
const title = 'Smart Ring SDK & Cloud API Access, 100Hz Raw PPG | LONGVON';
const description = 'Apply for LONGVON smart ring SDK or Cloud API access for your own app. Request a private sample quote or discuss 100Hz raw PPG for qualified OEM/ODM projects.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: geoAlternates(site, SLUG, 'en'),
  openGraph: {
    title,
    description,
    url: sdkUrl,
    siteName: 'LONGVON',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title,
    description,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
};

const FAQS = [
  {
    question: 'How do I apply for LONGVON smart ring SDK or Cloud API access and request samples?',
    answer:
      'Choose “Apply for SDK or API access” to describe your app and data needs, or choose “Request sample pricing” and mention the access you need. LONGVON reviews each request. Approved SDK or Cloud API access is free during sample testing within the agreed scope. We quote samples and shipping privately and discuss ongoing commercial terms after testing.',
  },
  {
    question: 'Can partners access 100Hz PPG raw data?',
    answer:
      'Yes, 100Hz PPG raw data access can be discussed for qualified OEM/ODM partners as part of the technical scope.',
  },
  {
    question: 'Do all health algorithms run fully offline on customer hardware?',
    answer:
      'No. LONGVON does not claim that all algorithms run independently on customer devices. Many health metrics are delivered through LONGVON cloud algorithm services; the on-device vs cloud split is defined per project.',
  },
  {
    question: 'Is an unrestricted Bluetooth protocol provided to every customer?',
    answer:
      'No. Interfaces are provided as documented for the agreed project. Unrestricted Bluetooth protocol access is not a default public offer.',
  },
  {
    question: 'Can we use our own App?',
    answer:
      'Yes. Customer-owned App integration via SDK/API is a supported model and is evaluated during technical consultation.',
  },
  {
    question: 'How are SDK, algorithm licensing, technical support, and cloud services separated?',
    answer:
      'SDK covers device connectivity and data pathways; algorithm licensing defines which metrics/models are authorized; technical support is provided in agreed windows; cloud services host cloud algorithms and data APIs and are scoped/priced separately under the cooperation model.',
  },
];

export default function EnSmartRingSdkApiPage() {
  return (
    <GeoPageLayout
      locale="en"
      slug={SLUG}
      breadcrumbs={[
        { name: 'Technology', path: '/en/smart-ring-technology' },
        { name: 'SDK & Cloud API', path: `/en/${SLUG}` },
      ]}
      h1={PROCUREMENT_COPY.en.sdkH1}
      lead={PROCUREMENT_COPY.en.sdkLead}
      faqs={[...FAQS, ...RAW_PPG_COPY.en.faqs]}
      heroActions={
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
          <Link
            href={technicalEvaluationRfqHref('en')}
            data-procurement-cta="sdk-hero"
            style={{ display: 'inline-block', padding: '12px 20px', background: '#1D4ED8', color: '#fff', borderRadius: 8, fontWeight: 600 }}
          >
            {PROCUREMENT_COPY.en.technicalCta}
          </Link>
          <Link
            href={`${oemJourneyRfqHref('en')}&sample=quick#oem-rfq`}
            data-procurement-cta="sdk-sample"
            style={{ display: 'inline-block', padding: '12px 20px', border: '1px solid #1D4ED8', color: '#1D4ED8', borderRadius: 8, fontWeight: 600 }}
          >
            Request sample pricing
          </Link>
        </div>
      }
    >
      <DeveloperResources locale="en" />
      <aside
        aria-labelledby="project-fit"
        style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 20, marginBottom: 28 }}
      >
        <h2 id="project-fit" style={{ fontSize: 22, margin: '0 0 12px' }}>Is this a fit for your project?</h2>
        <ol style={{ margin: '0 0 18px', paddingLeft: 22, lineHeight: 1.6 }}>
          <li><strong>Request access.</strong> Tell us which app platforms and data you need. You can also request access when you ask for samples.</li>
          <li><strong>Test with samples.</strong> We confirm the ring model and permissions for your project. Only approved SDK and Cloud API access within the agreed test scope is free during sample testing.</li>
          <li><strong>Discuss next steps.</strong> If you want to continue after testing, we will discuss the commercial terms for ongoing use and cooperation.</li>
        </ol>
        <dl style={{ display: 'grid', gap: 14, margin: 0, lineHeight: 1.6 }}>
          <div>
            <dt><strong>Can we use our own app?</strong></dt>
            <dd style={{ margin: 0 }}>
              Yes. Partner SDK access is scoped to your project. Confirm the ring model, app platforms and data you need before choosing a sample. <a href="#smart-ring-sdk">See SDK details</a>.
            </dd>
          </div>
          <div>
            <dt><strong>Which data can we evaluate?</strong></dt>
            <dd style={{ margin: 0 }}>
              Qualified OEM/ODM partners can discuss <a href="#100hz-raw-ppg">100Hz raw PPG</a>. Transfer and buffering depend on the agreed setup.
              The <a href="#cloud-api-integration">Cloud API</a> provides separately authorized outputs. Tell us which signals or metrics your app needs.
            </dd>
          </div>
          <div>
            <dt><strong>How do we get samples?</strong></dt>
            <dd style={{ margin: 0 }}>
              Request pricing and share the quantity, shipping country and what you want to test, if known.
              We confirm availability and send a private quote for samples and shipping by email. If you need SDK, Cloud API or raw PPG access, mention that in your request so we can confirm the evaluation scope before you order.
            </dd>
          </div>
        </dl>
      </aside>
      <nav aria-label={PROCUREMENT_COPY.en.navigation} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
        {[['100hz-raw-ppg', RAW_PPG_COPY.en.title], ['smart-ring-sdk', PROCUREMENT_COPY.en.sdkTitle], ['cloud-health-algorithms', PROCUREMENT_COPY.en.cloudTitle], ['cloud-api-integration', PROCUREMENT_COPY.en.apiTitle], ['technical-evaluation', PROCUREMENT_COPY.en.evaluationTitle]].map(([id, title]) => <a key={id} href={`#${id}`} style={{ color: '#1D4ED8', textDecoration: 'underline' }}>{title}</a>)}
      </nav>
      <RawPpgSection locale="en" />
      <SdkIntegrationModules locale="en" />
      <p style={p}><Link href={geoPath('smart-ring-technology', 'en')}>Technology</Link> · <Link href={geoPath('osa-smart-ring-technology', 'en')}>OSA Technology & OEM</Link> · <Link href={geoPath('smart-ring-manufacturer', 'en')}>Manufacturer</Link> · <Link href={geoPath('smart-ring-oem-odm', 'en')}>OEM / ODM</Link></p>
      <p style={p}><Link href={oemJourneyPath('en')} style={{color:'#1D4ED8',textDecoration:'underline'}}>{OEM_JOURNEY_COPY.en.linkLabel}</Link></p>
    </GeoPageLayout>
  );
}
