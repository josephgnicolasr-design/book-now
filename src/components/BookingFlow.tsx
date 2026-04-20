"use client";

import { useState } from "react";
import type { BookingData, BookingStep } from "@/types/booking";
import ProgressBar from "@/components/ui/ProgressBar";
import ServiceSelection from "@/components/steps/ServiceSelection";
import DateTimeSelection from "@/components/steps/DateTimeSelection";
import PersonalDetails from "@/components/steps/PersonalDetails";
import Confirmation from "@/components/steps/Confirmation";

const STEPS: { key: BookingStep; label: string }[] = [
  { key: "service",      label: "Service"      },
  { key: "datetime",     label: "Date & Time"  },
  { key: "details",      label: "Your Details" },
  { key: "confirmation", label: "Confirm"       },
];

const emptyBooking: BookingData = {
  service:   null,
  date:      null,
  timeSlot:  null,
  firstName: "",
  lastName:  "",
  email:     "",
  phone:     "",
  notes:     "",
};

export default function BookingFlow() {
  const [stepIndex, setStepIndex]   = useState(0);
  const [booking,   setBooking]     = useState<BookingData>(emptyBooking);
  const [submitted, setSubmitted]   = useState(false);
  const [loading,   setLoading]     = useState(false);
  const [apiError,  setApiError]    = useState<string | null>(null);

  const currentStep = STEPS[stepIndex].key;

  function patch(updates: Partial<BookingData>) {
    setBooking((prev) => ({ ...prev, ...updates }));
  }

  function next() { setStepIndex((i) => Math.min(i + 1, STEPS.length - 1)); }
  function back() { setStepIndex((i) => Math.max(i - 1, 0)); }

  async function handleConfirm() {
    if (!booking.service || !booking.date || !booking.timeSlot) return;
    setLoading(true);
    setApiError(null);

    try {
      const res = await fetch("/api/booking", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName:      `${booking.firstName} ${booking.lastName}`,
          email:         booking.email,
          phoneNumber:   booking.phone,
          serviceType:   booking.service.name,
          preferredDate: booking.date,
          preferredTime: booking.timeSlot,
          message:       booking.notes || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error ?? "Failed to submit booking. Please try again.");
      }
      setSubmitted(true);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setBooking(emptyBooking);
    setStepIndex(0);
    setSubmitted(false);
    setApiError(null);
  }

  return (
    <div className="animate-fade-in">
      {!submitted && <ProgressBar steps={STEPS} currentIndex={stepIndex} />}

      {apiError && (
        <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm flex items-start gap-2">
          <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {apiError}
        </div>
      )}

      <div className="animate-slide-up" key={stepIndex}>
        {currentStep === "service" && (
          <ServiceSelection
            selected={booking.service}
            onSelect={(service) => { patch({ service }); next(); }}
          />
        )}

        {currentStep === "datetime" && (
          <DateTimeSelection
            service={booking.service}
            date={booking.date}
            timeSlot={booking.timeSlot}
            onChange={(date, timeSlot) => patch({ date, timeSlot })}
            onNext={next}
            onBack={back}
          />
        )}

        {currentStep === "details" && (
          <PersonalDetails
            data={booking}
            onChange={patch}
            onNext={next}
            onBack={back}
          />
        )}

        {currentStep === "confirmation" && (
          <div className="relative">
            {loading && (
              <div className="absolute inset-0 bg-white/70 rounded-2xl flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-3">
                  <svg className="w-8 h-8 text-brand-500 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  <span className="text-sm text-slate-600 font-medium">Submitting booking…</span>
                </div>
              </div>
            )}
            <Confirmation
              booking={booking}
              submitted={submitted}
              onConfirm={handleConfirm}
              onBack={back}
              onReset={handleReset}
            />
          </div>
        )}
      </div>
    </div>
  );
}
