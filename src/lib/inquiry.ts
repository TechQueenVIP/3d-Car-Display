import { buildPayload, type BuildSummary } from '../store/useConfigurator';
import type { InquiryIntent } from '../data/vehicle';

export interface InquiryPayload {
  build: ReturnType<typeof buildPayload>;
  intent: InquiryIntent;
  customer: {
    name: string;
    email: string;
    phone: string;
    preferredDate: string;
  };
  source_url: string;
  honeypot?: string;
}

export type InquiryResult =
  | { ok: true; reference: string; persisted: boolean }
  | { ok: false; error: string; fields?: Record<string, string> };

export function makeInquiryPayload(
  build: BuildSummary,
  intent: InquiryIntent,
  customer: InquiryPayload['customer'],
  honeypot = '',
): InquiryPayload {
  return {
    build: buildPayload(build),
    intent,
    customer,
    source_url: window.location.href,
    honeypot,
  };
}

export async function submitInquiry(payload: InquiryPayload): Promise<InquiryResult> {
  try {
    const response = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; reference?: string; persisted?: boolean; error?: string; fields?: Record<string, string> }
      | null;

    if (!response.ok || !data?.ok || !data.reference) {
      return {
        ok: false,
        error: data?.error || 'Something went wrong while sending your request. Please try again.',
        fields: data?.fields,
      };
    }
    return { ok: true, reference: data.reference, persisted: Boolean(data.persisted) };
  } catch {
    return { ok: false, error: 'We could not reach the showroom. Check your connection and try again.' };
  }
}

export function todayLocalISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function formatPreferredDate(iso: string): string {
  if (!iso) return '';
  const parsed = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(parsed);
}
