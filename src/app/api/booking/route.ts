import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { sendBookingEmailNotification, type BookingPayload } from "@/lib/email";
import { sendBookingSmsNotification } from "@/lib/sms";

const REQUIRED_FIELDS: (keyof BookingPayload)[] = [
  "fullName",
  "email",
  "phoneNumber",
  "serviceType",
  "preferredDate",
  "preferredTime",
];

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone: string): boolean {
  return /^\+?[\d\s\-().]{7,20}$/.test(phone);
}

function validateDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(Date.parse(date));
}

function validateTime(time: string): boolean {
  return /^\d{1,2}:\d{2}(:\d{2})?$/.test(time);
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    logger.warn("Booking webhook: invalid JSON body");
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  // ── Required field presence check ────────────────────
  const missing = REQUIRED_FIELDS.filter(
    (field) => !body[field] || String(body[field]).trim() === ""
  );
  if (missing.length > 0) {
    logger.warn("Booking webhook: missing required fields", { missing });
    return NextResponse.json(
      { success: false, error: "Missing required fields", fields: missing },
      { status: 422 }
    );
  }

  const payload: BookingPayload = {
    fullName:      String(body.fullName).trim(),
    email:         String(body.email).trim().toLowerCase(),
    phoneNumber:   String(body.phoneNumber).trim(),
    serviceType:   String(body.serviceType).trim(),
    preferredDate: String(body.preferredDate).trim(),
    preferredTime: String(body.preferredTime).trim(),
    message:       body.message ? String(body.message).trim() : undefined,
  };

  // ── Format validation ─────────────────────────────────
  if (!validateEmail(payload.email)) {
    return NextResponse.json(
      { success: false, error: "Invalid email address" },
      { status: 422 }
    );
  }
  if (!validatePhone(payload.phoneNumber)) {
    return NextResponse.json(
      { success: false, error: "Invalid phone number" },
      { status: 422 }
    );
  }
  if (!validateDate(payload.preferredDate)) {
    return NextResponse.json(
      { success: false, error: "Invalid date format – expected YYYY-MM-DD" },
      { status: 422 }
    );
  }
  if (!validateTime(payload.preferredTime)) {
    return NextResponse.json(
      { success: false, error: "Invalid time format – expected HH:MM" },
      { status: 422 }
    );
  }

  logger.info("New booking received", {
    service:  payload.serviceType,
    name:     payload.fullName,
    date:     payload.preferredDate,
    time:     payload.preferredTime,
  });

  // ── Send notifications (parallel, non-blocking on partial failure) ────
  const results = await Promise.allSettled([
    sendBookingEmailNotification(payload),
    sendBookingSmsNotification(payload),
  ]);

  const emailResult = results[0];
  const smsResult   = results[1];

  if (emailResult.status === "rejected") {
    logger.error("Email notification failed", emailResult.reason);
  }
  if (smsResult.status === "rejected") {
    logger.error("SMS notification failed", smsResult.reason);
  }

  const notificationErrors: string[] = [];
  if (emailResult.status === "rejected") notificationErrors.push("email");
  if (smsResult.status   === "rejected") notificationErrors.push("sms");

  return NextResponse.json(
    {
      success: true,
      message: "Booking received successfully",
      ...(notificationErrors.length > 0 && {
        warnings: `Notification delivery issues: ${notificationErrors.join(", ")}`,
      }),
    },
    { status: 200 }
  );
}

// Reject non-POST methods
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
