import sgMail from "@sendgrid/mail";

export function isSendGridConfigured() {
  return Boolean(process.env.SENDGRID_API_KEY?.length && process.env.SENDGRID_FROM_EMAIL?.length);
}

export async function sendEmailMessage(opts: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) {
  if (!isSendGridConfigured()) {
    throw new Error("SendGrid is not configured (SENDGRID_API_KEY / SENDGRID_FROM_EMAIL).");
  }
  sgMail.setApiKey(process.env.SENDGRID_API_KEY!);
  const from = process.env.SENDGRID_FROM_EMAIL!;
  const [res] = await sgMail.send({
    to: opts.to,
    from,
    subject: opts.subject,
    text: opts.text,
    html: opts.html ?? opts.text.replace(/\n/g, "<br/>"),
    trackingSettings: {
      clickTracking: { enable: true },
      openTracking: { enable: true },
    },
  });
  const messageId = res.headers["x-message-id"] as string | undefined;
  return { messageId: messageId ?? null };
}
