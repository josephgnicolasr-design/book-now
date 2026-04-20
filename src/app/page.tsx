"use client";

import BookingFlow from "@/components/BookingFlow";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-100 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-bold text-brand-700 tracking-tight">
            Book an Appointment
          </h1>
          <p className="mt-2 text-slate-500 text-lg">
            Choose a service, pick a time, and you&apos;re all set.
          </p>
        </header>
        <BookingFlow />
      </div>
    </main>
  );
}
