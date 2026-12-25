import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Copy, LoaderCircle, X } from 'lucide-react';
import { formatPrice, type InquiryIntent } from '../data/vehicle';
import {
  formatPreferredDate,
  makeInquiryPayload,
  submitInquiry,
  todayLocalISO,
} from '../lib/inquiry';
import { copyText } from '../lib/clipboard';
import { usePrefersReducedMotion } from '../lib/media';
import { cn } from '../lib/cn';
import { useBuild, useConfigurator } from '../store/useConfigurator';

interface FormValues {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
}

type FieldName = keyof FormValues;
type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(field: FieldName, value: string, today: string): string | undefined {
  const trimmed = value.trim();
  switch (field) {
    case 'name':
      return trimmed.length < 2 ? 'Please enter your full name.' : undefined;
    case 'email':
      return EMAIL_PATTERN.test(trimmed) ? undefined : 'Enter a valid email address.';
    case 'phone': {
      const digits = trimmed.replace(/\D/g, '');
      return digits.length < 7 || digits.length > 15 ? 'Enter a valid phone number (7–15 digits).' : undefined;
    }
    case 'preferredDate':
      if (!trimmed) return 'Choose a preferred date.';
      return trimmed < today ? 'Choose today or a future date.' : undefined;
    default:
      return undefined;
  }
}

function validateAll(values: FormValues, today: string): FieldErrors {
  const errors: FieldErrors = {};
  (Object.keys(values) as FieldName[]).forEach((field) => {
    const message = validateField(field, values[field], today);
    if (message) errors[field] = message;
  });
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[11px] font-medium leading-snug text-[color:var(--danger)]">
      {message}
    </p>
  );
}

function SegmentedIntent({
  intent,
  onChange,
  disabled,
}: {
  intent: InquiryIntent;
  onChange: (intent: InquiryIntent) => void;
  disabled?: boolean;
}) {
  const options: Array<{ id: InquiryIntent; label: string }> = [
    { id: 'test-drive', label: 'Test drive' },
    { id: 'quote', label: 'Request quote' },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Request type"
      className="grid grid-cols-2 gap-1 rounded-full border border-[var(--line)] bg-[var(--chip)] p-1"
    >
      {options.map((option) => {
        const active = intent === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={cn(
              'focus-ring h-[36px] rounded-full text-[11px] font-semibold transition-all duration-300 disabled:cursor-progress disabled:opacity-60',
              active
                ? 'bg-[var(--ink)] text-[color:var(--bg)] shadow-[0_6px_18px_-8px_rgba(0,0,0,.5)]'
                : 'text-[color:var(--ink-2)] hover:text-[color:var(--ink)]',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function BuildCard() {
  const build = useBuild();
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--chip)] px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="h-9 w-9 shrink-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 32% 24%, rgba(255,255,255,.55), transparent 38%), radial-gradient(circle at 68% 82%, rgba(0,0,0,.35), transparent 62%), ${build.paint.hex}`,
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.22), 0 4px 10px -4px rgba(0,0,0,.5)',
          }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-bold leading-tight text-[color:var(--ink)]">
            {build.paint.label} · {build.wheel.shortLabel}
          </p>
          <p className="mt-1 font-mono text-[0.5625rem] font-medium tracking-[0.12em] text-[color:var(--ink-3)]">
            {build.buildCode} · {build.lighting === 'dark-studio' ? 'DARK STUDIO' : 'DAYLIGHT'}
          </p>
        </div>
      </div>
      <p className="shrink-0 font-display text-[1.45rem] leading-none text-[color:var(--ink)]">
        {formatPrice(build.totalPrice)}
      </p>
    </div>
  );
}

function InquiryDialog() {
  const build = useBuild();
  const intent = useConfigurator((state) => state.inquiryIntent);
  const setInquiryIntent = useConfigurator((state) => state.setInquiryIntent);
  const closeInquiry = useConfigurator((state) => state.closeInquiry);
  const showToast = useConfigurator((state) => state.showToast);
  const reducedMotion = usePrefersReducedMotion();
  const today = useMemo(() => todayLocalISO(), []);

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    preferredDate: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [reference, setReference] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const dialogRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const submittingRef = useRef(false);
  submittingRef.current = submitting;

  const handleClose = useCallback(() => {
    if (submittingRef.current) return;
    closeInquiry();
  }, [closeInquiry]);

  const closeRef = useRef(handleClose);
  closeRef.current = handleClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      const root = dialogRef.current;
      if (!root) return;
      const target =
        root.querySelector<HTMLElement>('[data-autofocus]') ??
        root.querySelector<HTMLElement>('button:not([disabled])');
      target?.focus({ preventScroll: true });
    }, 90);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const root = dialogRef.current;
      if (!root) return;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !root.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!succeeded) return;
    const timer = window.setTimeout(() => doneRef.current?.focus({ preventScroll: true }), 120);
    return () => window.clearTimeout(timer);
  }, [succeeded]);

  const updateValue = (field: FieldName, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFormError(null);
  };

  const handleBlur = (field: FieldName) => {
    if (!values[field]) return;
    const message = validateField(field, values[field], today);
    setErrors((previous) => ({ ...previous, [field]: message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateAll(values, today);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError(null);
      const firstField = (Object.keys(nextErrors) as FieldName[])[0];
      const fieldId = firstField === 'preferredDate' ? 'preferred-date' : firstField;
      document.getElementById(fieldId)?.focus();
      return;
    }

    setSubmitting(true);
    setErrors({});
    setFormError(null);

    const payload = makeInquiryPayload(
      build,
      intent,
      {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
        preferredDate: values.preferredDate,
      },
      honeypot,
    );

    const result = await submitInquiry(payload);
    setSubmitting(false);

    if (result.ok) {
      setReference(result.reference);
      setSucceeded(true);
      return;
    }

    if (result.fields) {
      const mapped: FieldErrors = {};
      (['name', 'email', 'phone', 'preferredDate'] as FieldName[]).forEach((field) => {
        if (result.fields?.[field]) mapped[field] = result.fields[field];
      });
      setErrors(mapped);
    }
    setFormError(result.error);
  };

  const handleIntentChange = (next: InquiryIntent) => {
    setInquiryIntent(next);
    setFormError(null);
  };

  const handleCopyBuild = async () => {
    const ok = await copyText(build.buildCode);
    showToast(ok ? `Build code ${build.buildCode} copied` : `Copy failed — build code is ${build.buildCode}`);
  };

  const isTestDrive = intent === 'test-drive';
  const headerTitle = isTestDrive ? (
    <>
      Book your <em className="text-[color:var(--accent)]">test drive.</em>
    </>
  ) : (
    <>
      Request your <em className="text-[color:var(--accent)]">quote.</em>
    </>
  );

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <motion.div
        className="absolute inset-0"
        style={{ background: 'var(--scrim)', WebkitBackdropFilter: 'blur(10px)', backdropFilter: 'blur(10px)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.3 }}
        onClick={handleClose}
        aria-hidden="true"
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-title"
        aria-describedby="inquiry-desc"
        tabIndex={-1}
        className="glass-panel panel-scroll relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-[30px] p-5 pb-[calc(24px+env(safe-area-inset-bottom,0px))] outline-none sm:max-w-[540px] sm:rounded-[30px] sm:p-7"
        style={{ background: 'var(--glass-2)' }}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.975 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
        transition={{ duration: reducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close dialog"
          className="glass-chip focus-ring absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full text-[color:var(--ink-2)] transition-colors hover:text-[color:var(--ink)] sm:right-6 sm:top-6"
        >
          <X size={16} strokeWidth={2.2} />
        </button>

        {succeeded ? (
          <div>
            <motion.div
              initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.05 }}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-[color:var(--on-accent)] shadow-[var(--shadow-cta)]"
            >
              <Check size={26} strokeWidth={2.8} />
            </motion.div>

            <p className="mono-label mt-5">Request received · {reference}</p>
            <h2
              id="inquiry-title"
              className="mt-2 font-display text-[2.45rem] leading-[0.94] tracking-[-0.02em] text-[color:var(--ink)] sm:text-[2.8rem]"
            >
              {isTestDrive ? (
                <>
                  Your seat is <em className="text-[color:var(--accent)]">reserved.</em>
                </>
              ) : (
                <>
                  Your quote is <em className="text-[color:var(--accent)]">in motion.</em>
                </>
              )}
            </h2>
            <p id="inquiry-desc" className="mt-3 text-[13px] leading-relaxed text-[color:var(--ink-2)]">
              Thanks, {values.name.trim().split(/\s+/)[0]}. We&apos;ve logged this exact build and will follow up at{' '}
              <span className="font-semibold text-[color:var(--ink)]">{values.email.trim().toLowerCase()}</span> within one
              business day
              {isTestDrive ? (
                <>
                  {' '}
                  to confirm{' '}
                  <span className="font-semibold text-[color:var(--ink)]">
                    {formatPreferredDate(values.preferredDate)}
                  </span>
                </>
              ) : null}
              .
            </p>

            <dl className="mt-5 space-y-2.5 rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-4 text-[12px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-[color:var(--ink-3)]">Reference</dt>
                <dd className="font-mono text-[11px] font-medium text-[color:var(--ink)]">{reference}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-[color:var(--ink-3)]">Build code</dt>
                <dd className="font-mono text-[11px] font-medium text-[color:var(--ink)]">{build.buildCode}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-[color:var(--ink-3)]">Finish</dt>
                <dd className="text-right text-[12px] font-semibold text-[color:var(--ink)]">
                  {build.paint.label} · {build.wheel.shortLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-[color:var(--ink-3)]">
                  {isTestDrive ? 'Preferred date' : 'Contact date'}
                </dt>
                <dd className="text-right text-[12px] font-semibold text-[color:var(--ink)]">
                  {formatPreferredDate(values.preferredDate)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[var(--line)] pt-2.5">
                <dt className="mono-label">Est. total</dt>
                <dd className="font-display text-[1.55rem] leading-none text-[color:var(--ink)]">
                  {formatPrice(build.totalPrice)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                ref={doneRef}
                type="button"
                data-autofocus
                onClick={closeInquiry}
                className="btn-primary focus-ring h-[48px]"
              >
                Done
              </button>
              <button type="button" onClick={handleCopyBuild} className="btn-ghost focus-ring h-[48px] whitespace-nowrap px-3">
                <Copy size={14} />
                Copy build code
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="pr-10">
              <p className="mono-label">{isTestDrive ? 'Private viewing' : 'Personal quotation'} · APX·01</p>
              <h2
                id="inquiry-title"
                className="mt-2 font-display text-[2.35rem] leading-[0.94] tracking-[-0.02em] text-[color:var(--ink)] sm:text-[2.7rem]"
              >
                {headerTitle}
              </h2>
            </div>
            <p id="inquiry-desc" className="mt-3 max-w-[28rem] text-[13px] leading-relaxed text-[color:var(--ink-2)]">
              {isTestDrive
                ? 'Pick a date and we’ll arrange a private appointment with a product specialist — usually confirmed within one business day.'
                : 'We’ll price this exact configuration for your region, with no obligation to proceed.'}
            </p>

            <div className="mt-5">
              <BuildCard />
            </div>

            <div className="mt-4">
              <SegmentedIntent intent={intent} onChange={handleIntentChange} disabled={submitting} />
            </div>

            <form className="relative mt-5" noValidate onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="field-label">
                    Full name
                  </label>
                  <input
                    id="name"
                    name="name"
                    data-autofocus
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    value={values.name}
                    onChange={(event) => updateValue('name', event.target.value)}
                    onBlur={() => handleBlur('name')}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className="field-input"
                  />
                  <FieldError id="name-error" message={errors.name} />
                </div>

                <div>
                  <label htmlFor="email" className="field-label">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="alex@example.com"
                    value={values.email}
                    onChange={(event) => updateValue('email', event.target.value)}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className="field-input"
                  />
                  <FieldError id="email-error" message={errors.email} />
                </div>

                <div>
                  <label htmlFor="phone" className="field-label">
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+1 415 555 0134"
                    value={values.phone}
                    onChange={(event) => updateValue('phone', event.target.value)}
                    onBlur={() => handleBlur('phone')}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                    className="field-input"
                  />
                  <FieldError id="phone-error" message={errors.phone} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="preferred-date" className="field-label">
                    {isTestDrive ? 'Preferred date' : 'Preferred contact date'}
                  </label>
                  <input
                    id="preferred-date"
                    name="preferred-date"
                    type="date"
                    min={today}
                    value={values.preferredDate}
                    onChange={(event) => updateValue('preferredDate', event.target.value)}
                    onBlur={() => handleBlur('preferredDate')}
                    aria-invalid={Boolean(errors.preferredDate)}
                    aria-describedby={errors.preferredDate ? 'preferred-date-error' : undefined}
                    className="field-input"
                  />
                  <FieldError id="preferred-date-error" message={errors.preferredDate} />
                </div>
              </div>

              <div className="pointer-events-none absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden" aria-hidden="true">
                <label htmlFor="company-website">Leave this field empty</label>
                <input
                  id="company-website"
                  name="company_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-[var(--danger)]/40 bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-3.5 py-2.5 text-[12px] font-medium leading-snug text-[color:var(--danger)]"
                >
                  {formError}
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary focus-ring mt-5 h-[50px] w-full">
                {submitting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Sending request…
                  </>
                ) : (
                  <>
                    {isTestDrive ? 'Confirm test drive' : 'Send quote request'}
                    <ArrowRight size={16} strokeWidth={2.2} />
                  </>
                )}
              </button>

              <p className="mt-3 text-center font-mono text-[0.54rem] leading-relaxed tracking-[0.06em] text-[color:var(--ink-3)]">
                No payment today · Your details are only used to respond to this enquiry.
              </p>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}

export function InquiryModal() {
  const open = useConfigurator((state) => state.inquiryOpen);
  return <AnimatePresence>{open && <InquiryDialog key="inquiry-dialog" />}</AnimatePresence>;
}
