export interface InquiryRecord {
  vehicle_id: string;
  build_code: string;
  intent: 'test-drive' | 'quote';
  name: string;
  email: string;
  phone: string;
  preferred_date: string;
  configuration: Record<string, unknown>;
  source_url: string | null;
}

type ValidationResult =
  | { ok: true; value: { data: InquiryRecord; honeypot: boolean } }
  | { ok: false; error: string; fields: Record<string, string> };

const BUILD_CODE = /^APX-[A-Z]{2}-[A-Z0-9]{2,3}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function buildReference(): string {
  return `APX-${crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase()}`;
}

export function validateInquiry(input: unknown): ValidationResult {
  if (!isRecord(input)) return { ok: false, error: 'Invalid request body', fields: {} };

  if (typeof input.honeypot === 'string' && input.honeypot.trim() !== '') {
    return {
      ok: true,
      value: {
        honeypot: true,
        data: {
          vehicle_id: 'apex-gt-2026',
          build_code: 'APX-XX-XX',
          intent: 'test-drive',
          name: '',
          email: '',
          phone: '',
          preferred_date: '',
          configuration: {},
          source_url: null,
        },
      },
    };
  }

  const fields: Record<string, string> = {};
  const customer = isRecord(input.customer) ? input.customer : {};
  const build = isRecord(input.build) ? input.build : {};

  const name = clean(customer.name, 80);
  if (name.length < 2) fields.name = 'Please enter your full name.';

  const email = clean(customer.email, 160).toLowerCase();
  if (!EMAIL.test(email)) fields.email = 'Enter a valid email address.';

  const phoneRaw = clean(customer.phone, 32);
  const phoneDigits = phoneRaw.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    fields.phone = 'Enter a valid phone number (7–15 digits).';
  }

  const date = clean(customer.preferredDate, 10);
  if (!DATE.test(date) || Number.isNaN(Date.parse(`${date}T12:00:00Z`))) {
    fields.preferredDate = 'Choose a preferred date.';
  } else {
    const chosen = Date.parse(`${date}T12:00:00Z`);
    const today = new Date();
    const floor = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - 24 * 60 * 60 * 1000;
    if (chosen < floor) fields.preferredDate = 'Choose today or a future date.';
  }

  const intent = input.intent === 'quote' ? 'quote' : input.intent === 'test-drive' ? 'test-drive' : null;
  if (!intent) fields.intent = 'Choose test drive or quote.';

  const buildCode = clean(build.build_code, 24).toUpperCase();
  if (!BUILD_CODE.test(buildCode)) fields.build = 'The configuration code is missing or invalid.';

  const totalPrice = Number(build.total_price);
  if (!Number.isFinite(totalPrice) || totalPrice <= 0 || totalPrice > 10_000_000) {
    fields.build = 'The configuration total is invalid.';
  }

  if (!isRecord(build.selected_options)) fields.build = 'The configuration options are missing.';

  if (Object.keys(fields).length > 0 || !intent) {
    return { ok: false, error: 'Please check the highlighted fields.', fields };
  }

  const vehicleId = clean(build.vehicle_id, 48) || 'apex-gt-2026';
  const sourceUrl = clean(input.source_url, 500) || null;

  return {
    ok: true,
    value: {
      honeypot: false,
      data: {
        vehicle_id: vehicleId,
        build_code: buildCode,
        intent,
        name,
        email,
        phone: phoneRaw,
        preferred_date: date,
        configuration: {
          name: clean(build.name, 80),
          base_price: Number(build.base_price) || 0,
          selected_options: build.selected_options,
          total_price: totalPrice,
          build_code: buildCode,
        },
        source_url: sourceUrl,
      },
    },
  };
}
