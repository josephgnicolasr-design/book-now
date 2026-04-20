"use client";

import { useState } from "react";
import type { Service } from "@/types/booking";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

const TIME_SLOTS = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM",
  "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
  "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM",
];

// Deterministically mark some slots unavailable for demo
const UNAVAILABLE_SLOTS = new Set(["9:30 AM", "11:00 AM", "2:00 PM", "4:00 PM"]);

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

function toIso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

interface DateTimeSelectionProps {
  service:    Service | null;
  date:       string | null;
  timeSlot:   string | null;
  onChange:   (date: string, timeSlot: string) => void;
  onNext:     () => void;
  onBack:     () => void;
}

export default function DateTimeSelection({
  service, date, timeSlot, onChange, onNext, onBack,
}: DateTimeSelectionProps) {
  const today = new Date();
  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth     = new Date(viewYear, viewMonth + 1, 0).getDate();

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  function isDisabled(day: number): boolean {
    const d = new Date(viewYear, viewMonth, day);
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return d < todayMidnight || d.getDay() === 0 || d.getDay() === 6;
  }

  function handleDayClick(day: number) {
    if (isDisabled(day)) return;
    const iso = toIso(viewYear, viewMonth, day);
    onChange(iso, "");
  }

  function handleSlotClick(slot: string) {
    if (!date || UNAVAILABLE_SLOTS.has(slot)) return;
    onChange(date, slot);
  }

  const selectedDay = date
    ? (() => {
        const [y, m, d] = date.split("-").map(Number);
        return y === viewYear && m - 1 === viewMonth ? d : null;
      })()
    : null;

  const canContinue = !!date && !!timeSlot;

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-1">Pick a Date &amp; Time</h2>
      {service && (
        <p className="text-slate-500 mb-6">
          Select an available slot for your{" "}
          <span className="font-medium text-brand-600">{service.name}</span> appointment.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ── Calendar ── */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition"
              aria-label="Previous month"
            >
              <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="font-semibold text-slate-700">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition"
              aria-label="Next month"
            >
              <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAY_NAMES.map(d => (
              <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfMonth }, (_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day      = i + 1;
              const disabled = isDisabled(day);
              const isToday  =
                day === today.getDate() &&
                viewMonth === today.getMonth() &&
                viewYear === today.getFullYear();
              const isSelected = day === selectedDay;

              return (
                <button
                  key={day}
                  onClick={() => handleDayClick(day)}
                  disabled={disabled}
                  className={`
                    rounded-lg py-1.5 text-sm font-medium transition-all
                    ${disabled
                      ? "text-slate-300 cursor-not-allowed"
                      : isSelected
                      ? "bg-brand-600 text-white shadow-sm"
                      : isToday
                      ? "border border-brand-400 text-brand-600 hover:bg-brand-50"
                      : "text-slate-700 hover:bg-brand-50 hover:text-brand-600"}
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-400 mt-3 text-center">
            Weekends unavailable · Past dates disabled
          </p>
        </Card>

        {/* ── Time Slots ── */}
        <div>
          <h3 className="font-semibold text-slate-700 mb-3 text-sm">
            {date
              ? `Available times for ${new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}`
              : "Select a date to see available times"}
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {TIME_SLOTS.map((slot) => {
              const unavailable = UNAVAILABLE_SLOTS.has(slot);
              const isSelected  = slot === timeSlot;
              return (
                <button
                  key={slot}
                  onClick={() => handleSlotClick(slot)}
                  disabled={!date || unavailable}
                  className={`
                    py-2 px-3 rounded-xl text-sm font-medium border transition-all
                    ${!date
                      ? "border-slate-200 text-slate-300 cursor-not-allowed"
                      : unavailable
                      ? "border-slate-200 text-slate-300 line-through cursor-not-allowed"
                      : isSelected
                      ? "border-brand-500 bg-brand-600 text-white shadow-sm"
                      : "border-slate-200 text-slate-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-600"}
                  `}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-8">
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <Button onClick={onNext} disabled={!canContinue}>
          Continue →
        </Button>
      </div>
    </div>
  );
}
