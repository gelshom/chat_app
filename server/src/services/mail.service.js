import nodemailer from 'nodemailer';
import { config } from '../config.js';

/**
 * SMTP transporter. If no SMTP config is set, we fall back to a "console
 * transport" that logs the outgoing mail so the app still works in dev.
 */
export function getTransport() {
  if (config.smtp.host) {
    return nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }
  return {
    async sendMail(opts) {
      console.info(`[mail:mock] To=${opts.to} | Subject=${opts.subject}\n${opts.text || ''}`);
    },
  };
}

export async function sendEmail(to, subject, text, html) {
  const transport = getTransport();
  await transport.sendMail({ from: config.smtp.from, to, subject, text, html });
}