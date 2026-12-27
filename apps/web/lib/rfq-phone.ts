import { normalizeLeadPhone } from '@mateyou/lead-contract';

// GEO publishes Web independently of the running API. Keep the existing wire
// format for all accepted inputs; remove only a leading pair around an area code.
export function rfqPhoneForSubmission(raw: string): string {
  if (raw.length > 40) return raw;
  const phone = normalizeLeadPhone(raw);
  return phone.replace(/^\(([0-9]{1,5})\)([ .-]*[0-9](?:[ .-]?[0-9])*)$/, '$1$2');
}
