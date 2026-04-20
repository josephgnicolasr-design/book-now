"use client";

import type { Service } from "@/types/booking";
import Card from "@/components/ui/Card";

const SERVICES: Service[] = [
  {
    id: "consultation",
    name: "Consultation",
    description: "Initial 1-on-1 consultation to discuss your needs and goals.",
    duration: 30,
    price: 0,
    icon: "💬",
  },
  {
    id: "strategy",
    name: "Strategy Session",
    description: "Deep-dive planning session to map out your roadmap.",
    duration: 60,
    price: 9900,
    icon: "🗺️",
  },
  {
    id: "coaching",
    name: "Coaching Call",
    description: "One-hour focused coaching on a specific challenge.",
    duration: 60,
    price: 14900,
    icon: "🎯",
  },
  {
    id: "workshop",
    name: "Workshop",
    description: "Interactive 90-minute group or private workshop session.",
    duration: 90,
    price: 24900,
    icon: "🛠️",
  },
];

interface ServiceSelectionProps {
  selected: Service | null;
  onSelect: (service: Service) => void;
}

export default function ServiceSelection({ selected, onSelect }: ServiceSelectionProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-1">Choose a Service</h2>
      <p className="text-slate-500 mb-6">Select the type of appointment you&apos;d like to book.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {SERVICES.map((service) => (
          <Card
            key={service.id}
            selected={selected?.id === service.id}
            onClick={() => onSelect(service)}
            className="p-5"
          >
            <div className="flex items-start gap-4">
              <span className="text-3xl">{service.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-800 text-base">{service.name}</h3>
                  <span className="text-sm font-semibold text-brand-600 whitespace-nowrap">
                    {service.price === 0 ? "Free" : `$${(service.price / 100).toFixed(0)}`}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-1 leading-snug">{service.description}</p>
                <span className="inline-block mt-2 text-xs text-slate-400">
                  ⏱ {service.duration} min
                </span>
              </div>
            </div>

            {selected?.id === service.id && (
              <div className="mt-3 pt-3 border-t border-brand-100 flex justify-end">
                <span className="text-xs text-brand-600 font-medium flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Selected — click to continue
                </span>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
