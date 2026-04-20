"use client";

import type { BookingData } from "@/types/booking";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

interface ConfirmationProps {
  booking:    BookingData;
  submitted:  boolean;
  onConfirm:  () => void;
  onBack:     () => void;
  onReset:    () => void;
}

interface RowProps { label: string; value: string }
function Row({ label, value }: RowProps) {
  return (
    <div className="flex justify-between py-2.5 border-b border-slate-100 last:border-0 gap-4">
      <span className="text-sm text-slate-500 shrink-0">{label}</span>
      <span className="text-sm font-medium text-slate-800 text-right">{value}</span>
    </div>
  );
}

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

export default function Confirmation({
  booking, submitted, onConfirm, onBack, onReset,
}: ConfirmationProps) {
  if (submitted) {
    return (
      <div className="text-center py-10 animate-slide-up">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Booking Confirmed!</h2>
        <p className="text-slate-500 max-w-sm mx-auto mb-2">
          Your <strong>{booking.service?.name}</strong> appointment has been submitted for{" "}
          <strong>{booking.date ? formatDate(booking.date) : ""}</strong> at{" "}
          <strong>{booking.timeSlot}</strong>.
        </p>
        <p className="text-slate-500 max-w-sm mx-auto mb-8">
          A confirmation will be sent to{" "}
          <span className="font-medium text-brand-600">{booking.email}</span>.
        </p>
        <Button variant="secondary" onClick={onReset}>
          Book Another Appointment
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-1">Review &amp; Confirm</h2>
      <p className="text-slate-500 mb-6">
        Please check your booking details before submitting.
      </p>

      <Card className="p-5 mb-4">
        <h3 className="font-semibold text-slate-700 mb-2 text-sm uppercase tracking-wide">
          Appointment
        </h3>
        {booking.service && (
          <>
            <Row label="Service"  value={`${booking.service.icon}  ${booking.service.name}`} />
            <Row label="Duration" value={`${booking.service.duration} minutes`} />
            <Row label="Price"    value={booking.service.price === 0 ? "Free" : `$${(booking.service.price / 100).toFixed(0)}`} />
          </>
        )}
        {booking.date     && <Row label="Date"     value={formatDate(booking.date)} />}
        {booking.timeSlot && <Row label="Time"     value={booking.timeSlot} />}
      </Card>

      <Card className="p-5 mb-6">
        <h3 className="font-semibold text-slate-700 mb-2 text-sm uppercase tracking-wide">
          Your Information
        </h3>
        <Row label="Name"  value={`${booking.firstName} ${booking.lastName}`} />
        <Row label="Email" value={booking.email} />
        <Row label="Phone" value={booking.phone} />
        {booking.notes && <Row label="Notes" value={booking.notes} />}
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <Button size="lg" onClick={onConfirm}>
          Confirm Booking ✓
        </Button>
      </div>
    </div>
  );
}
