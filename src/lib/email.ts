import nodemailer from "nodemailer";
import { logger } from "./logger";

export interface BookingPayload {
  fullName:      string;
  email:         string;
  phoneNumber:   string;
  serviceType:   string;
  preferredDate: string;
  preferredTime: string;
  message?:      string;
}

function createTransport() {
  return nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString(
    "en-US",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" }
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

export async function sendBookingEmailNotification(payload: BookingPayload): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    logger.warn("ADMIN_EMAIL not set – skipping email notification");
    return;
  }

  const subject = `New Appointment Booking: ${payload.serviceType} by ${payload.fullName}`;

  const textBody = [
    "You have received a new appointment booking.",
    "",
    `Full Name : ${payload.fullName}`,
    `Email     : ${payload.email}`,
    `Phone     : ${payload.phoneNumber}`,
    `Service   : ${payload.serviceType}`,
    `Date      : ${formatDate(payload.preferredDate)}`,
    `Time      : ${formatTime(payload.preferredTime)}`,
    payload.message ? `Message   : ${payload.message}` : "Message   : (none)",
    "",
    "Please follow up with the client to confirm the appointment.",
  ].join("\n");

  const htmlBody = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: Arial, sans-serif; background: #f9fafb; margin: 0; padding: 20px; }
        .card { background: #ffffff; border-radius: 8px; max-width: 560px; margin: 0 auto;
                padding: 32px; border: 1px solid #e5e7eb; }
        h1 { color: #1d4ed8; font-size: 20px; margin: 0 0 24px; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 8px 0; vertical-align: top; }
        td:first-child { color: #6b7280; font-size: 13px; width: 110px; padding-right: 12px; }
        td:last-child { color: #111827; font-weight: 500; font-size: 14px; }
        .divider { border: none; border-top: 1px solid #e5e7eb; margin: 20px 0; }
        .footer { color: #9ca3af; font-size: 12px; text-align: center; margin-top: 24px; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>📅 New Appointment Booking</h1>
        <table>
          <tr><td>Full Name</td><td>${payload.fullName}</td></tr>
          <tr><td>Email</td><td><a href="mailto:${payload.email}" style="color:#2563eb">${payload.email}</a></td></tr>
          <tr><td>Phone</td><td>${payload.phoneNumber}</td></tr>
          <tr><td>Service</td><td>${payload.serviceType}</td></tr>
          <tr><td>Date</td><td>${formatDate(payload.preferredDate)}</td></tr>
          <tr><td>Time</td><td>${formatTime(payload.preferredTime)}</td></tr>
          <tr><td>Message</td><td>${payload.message || "<em style='color:#9ca3af'>None provided</em>"}</td></tr>
        </table>
        <hr class="divider" />
        <p style="color:#374151;font-size:14px;margin:0">
          Please follow up with the client to confirm the appointment.
        </p>
        <p class="footer">Sent by Book&nbsp;Now · ${process.env.NEXT_PUBLIC_APP_URL ?? ""}</p>
      </div>
    </body>
    </html>
  `.trim();

  try {
    const transporter = createTransport();
    const info = await transporter.sendMail({
      from:    process.env.SMTP_FROM ?? adminEmail,
      to:      adminEmail,
      subject,
      text:    textBody,
      html:    htmlBody,
    });
    logger.info("Booking email sent", { messageId: info.messageId, to: adminEmail });
  } catch (err) {
    logger.error("Failed to send booking email", err);
    throw err;
  }
}
