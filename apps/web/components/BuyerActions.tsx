'use client';

import Link from 'next/link';
import { oemJourneyRfqHref, OEM_INTERESTS } from '../lib/oem-journey';
import { technicalEvaluationRfqHref } from '../lib/procurement-pages';
import { recordOemConversion } from '../lib/oem-conversion';

export function BuyerActions({ dark = false }: { dark?: boolean }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    minHeight: 46, padding: '10px 18px', fontWeight: 600, fontSize: 15,
    borderRadius: dark ? 24 : 8, lineHeight: 1.4, textAlign: 'center' as const,
  };
  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <Link
          href={`${oemJourneyRfqHref('en')}&sample=quick#oem-rfq`}
          data-procurement-cta="buyer-sample"
          style={{ ...base, background: '#1D4ED8', color: '#fff' }}
          onClick={() => recordOemConversion('oem_cta_click', 'en', OEM_INTERESTS[0])}
        >
          Request a sample quote
        </Link>
        <Link
          href={technicalEvaluationRfqHref('en')}
          data-procurement-cta="buyer-sdk"
          style={{ ...base, color: dark ? '#fff' : '#1D4ED8', border: '1px solid currentColor' }}
          onClick={() => recordOemConversion('oem_cta_click', 'en', 'sdk-api-evaluation')}
        >
          Apply for SDK or API access
        </Link>
      </div>
      <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.5, color: dark ? '#D1D5DB' : '#475569' }}>
        Approved SDK and API access is free within the agreed scope during sample testing.{' '}
        <Link href="/en/smart-ring-sdk-api#developer-resources" style={{ textDecoration: 'underline', color: 'inherit' }}>
          Explore SDK & demos →
        </Link>
      </p>
    </div>
  );
}
