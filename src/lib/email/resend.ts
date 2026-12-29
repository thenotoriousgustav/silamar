import { Resend } from "resend";

import { env } from "@/config/env";

import type { EmailClient, SendEmailParams, SendEmailResult } from "./types";

export const resend = new Resend(env.RESEND_API_KEY);

const FROM_EMAIL = env.RESEND_FROM_EMAIL;

// ─── EmailClient Interface Implementation ─────────────────────────────────────

/**
 * Creates an EmailClient backed by Resend.
 * Use this factory function for dependency injection.
 */
export function createResendClient(): EmailClient {
  const client = new Resend(env.RESEND_API_KEY);

  return {
    async sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
      const { data, error } = await client.emails.send({
        from: FROM_EMAIL,
        to: params.to,
        subject: params.subject,
        html: params.html,
      });

      if (error) {
        throw new Error(`Failed to send email: ${error.message}`);
      }

      return { id: data?.id ?? "" };
    },
  };
}

// ─── Email Templates ──────────────────────────────────────────────────────────

export async function sendWelcomeEmail({
  to,
  name,
}: {
  to: string;
  name: string;
}) {
  await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: "🎉 Selamat Datang di SiLamar!",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1a1a1a;">
          <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="color: #7C3AED; font-size: 28px; margin: 0;">SiLamar</h1>
          </div>
          <h2>Selamat Datang, ${name}! 🎉</h2>
          <p>Kamu telah berhasil bergabung dengan SiLamar dan mendapat <strong>3 kredit gratis</strong> untuk mencoba fitur AI kami.</p>
          <p>Dengan SiLamar, kamu bisa:</p>
          <ul>
            <li>📄 Buat CV/Resume yang ATS-friendly</li>
            <li>🤖 Analisis CV dengan AI</li>
            <li>📝 Generate cover letter otomatis</li>
            <li>📊 Track semua lamaran kerja kamu</li>
            <li>🎯 Analisis skill gap</li>
          </ul>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${env.NEXT_PUBLIC_APP_URL}/dashboard"
               style="display: inline-block; background: #7C3AED; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Mulai Sekarang →
            </a>
          </div>
        </body>
      </html>
    `,
  });
}
