export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number; // minutes
  price: number;    // USD cents
  icon: string;
}

export interface BookingData {
  service: Service | null;
  date: string | null;       // ISO date string YYYY-MM-DD
  timeSlot: string | null;   // e.g. "10:00 AM"
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
}

export type BookingStep = "service" | "datetime" | "details" | "confirmation";
