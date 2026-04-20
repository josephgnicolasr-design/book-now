import twilio from "twilio";
import { logger } from "./logger";
import type { BookingPayload } from "./email";

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString(
    "en-US",
    { month: "short", day: "numeric", year: "numeric" }
  );
}

function formatTime(time: string): string {
  const [hourStr, minuteStr] = time.split(":");
  const hour = Number(hourStr);
  const minute = minuteStr ?? "00";
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${minute} ${period}`;
}

export async function sendBookingSmsNotification(payload: BookingPayload): Promise<void> {
  const adminPhone = process.env.ADMIN_PHONE;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken  = process.env.TWILIO_AUTH_TOKEN;

  if (!adminPhone || !fromNumber || !accountSid || !authToken) {
    logger.warn(
      "Twilio env vars not fully configured – skipping SMS notification",
      { adminPhone: !!adminPhone, fromNumber: !!fromNumber, accountSid: !!accountSid, authToken: !!authToken }
    );
    return;
  }

  const body =
    `New booking: ${payload.serviceType} by ${payload.fullName} ` +
    `on ${formatDate(payload.preferredDate)} at ${formatTime(payload.preferredTime)}. ` +
    `Contact: ${payload.email} / ${payload.phoneNumber}`;

  try {
    const client  = twilio(accountSid, authToken);
    const message = await client.messages.create({ body, from: fromNumber, to: adminPhone });
    logger.info("Booking SMS sent", { sid: message.sid, to: adminPhone });
  } catch (err) {
    logger.error("Failed to send booking SMS", err);
    throw err;
  }
}
