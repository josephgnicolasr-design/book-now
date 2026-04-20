"use client";

import type { BookingData } from "@/types/booking";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

interface PersonalDetailsProps {
  data:     BookingData;
  onChange: (updates: Partial<BookingData>) => void;
  onNext:   () => void;
  onBack:   () => void;
}

interface FieldProps {
  label:       string;
  required?:   boolean;
  children:    React.ReactNode;
  hint?:       string;
}

function Field({ label, required, children, hint }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 " +
  "placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400 " +
  "focus:border-brand-400 transition bg-white";

export default function PersonalDetails({ data, onChange, onNext, onBack }: PersonalDetailsProps) {
  const canContinue =
    data.firstName.trim() !== "" &&
    data.lastName.trim()  !== "" &&
    data.email.trim()     !== "" &&
    data.phone.trim()     !== "";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (canContinue) onNext();
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-1">Your Details</h2>
      <p className="text-slate-500 mb-6">We&apos;ll use these to confirm your appointment.</p>

      <form onSubmit={handleSubmit}>
        <Card className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="First Name" required>
              <input
                type="text"
                className={inputCls}
                placeholder="Jane"
                value={data.firstName}
                onChange={e => onChange({ firstName: e.target.value })}
                required
                autoComplete="given-name"
              />
            </Field>

            <Field label="Last Name" required>
              <input
                type="text"
                className={inputCls}
                placeholder="Doe"
                value={data.lastName}
                onChange={e => onChange({ lastName: e.target.value })}
                required
                autoComplete="family-name"
              />
            </Field>

            <Field label="Email Address" required>
              <input
                type="email"
                className={inputCls}
                placeholder="jane@example.com"
                value={data.email}
                onChange={e => onChange({ email: e.target.value })}
                required
                autoComplete="email"
              />
            </Field>

            <Field
              label="Phone Number"
              required
              hint="Include country code for international numbers (e.g. +1 555 000 0000)"
            >
              <input
                type="tel"
                className={inputCls}
                placeholder="+1 555 000 0000"
                value={data.phone}
                onChange={e => onChange({ phone: e.target.value })}
                required
                autoComplete="tel"
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Additional Notes" hint="Optional – anything you'd like us to know in advance.">
                <textarea
                  className={`${inputCls} resize-none`}
                  rows={3}
                  placeholder="e.g. I'd like to focus on Q3 planning…"
                  value={data.notes}
                  onChange={e => onChange({ notes: e.target.value })}
                />
              </Field>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-between mt-8">
          <Button variant="ghost" type="button" onClick={onBack}>← Back</Button>
          <Button type="submit" disabled={!canContinue}>
            Review Booking →
          </Button>
        </div>
      </form>
    </div>
  );
}
