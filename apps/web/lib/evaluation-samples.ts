import type { GeoLocale } from './geo';

export const SAMPLE_OPTIONS = [
  { id: 'ring1c', label: 'Ring1C' },
  { id: 'ring1', label: 'Ring1' },
  { id: 'both', label: 'Ring1 + Ring1C' },
] as const;

export type SampleOption = typeof SAMPLE_OPTIONS[number]['id'];

export function sampleModelLabel(value: string | null): string {
  return SAMPLE_OPTIONS.find(option => option.id === value)?.label ?? '';
}

export function sampleRequestHref(locale: GeoLocale, model?: SampleOption): string {
  const prefix = locale === 'en' ? '/en' : '';
  const quick = locale === 'en' ? '&sample=quick' : '';
  const selected = model && sampleModelLabel(model) ? '&model=' + model : '';
  return prefix + '/partner/oem?keyword=odm-sample-evaluation' + quick + selected + '#oem-rfq';
}

export function developerCenterHref(locale: GeoLocale, section: 'developer-resources' | 'evaluation-samples' = 'developer-resources'): string {
  return (locale === 'en' ? '/en' : '') + '/smart-ring-sdk-api#' + section;
}
