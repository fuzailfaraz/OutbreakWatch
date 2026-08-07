import nodemailer from 'nodemailer';

// Real SMTP is used only when configured. Otherwise we "simulate" the send (log it and
// return success) so the Decide & Act demo always works without email credentials —
// the same graceful-fallback pattern as the AI layer.
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, ALERT_FROM } = process.env;

let transporter = null;
if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export const EMAIL_ENABLED = Boolean(transporter);

// Send an alert email. Returns { sent, simulated, to, messageId? }.
export async function sendAlertEmail({ to, subject, text }) {
  const from = ALERT_FROM || SMTP_USER || 'nigehban-alerts@demo.pk';
  if (!transporter) {
    // Simulated send — no SMTP configured.
    console.log(`[email:simulated] to=${to} subject="${subject}"`);
    return { sent: false, simulated: true, to, from };
  }
  try {
    const info = await transporter.sendMail({ from, to, subject, text });
    return { sent: true, simulated: false, to, from, messageId: info.messageId };
  } catch (err) {
    // Never let an SMTP hiccup break the flow — fall back to simulated.
    console.error('[email:error]', err.message || err);
    return { sent: false, simulated: true, to, from, error: String(err.message || err) };
  }
}
