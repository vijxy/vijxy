import nodemailer from 'nodemailer';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const transport = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { name, email, company, budget, message, whatsapp } = req.body ?? {};

    if (!name || !email || !whatsapp) {
      res.status(400).json({ error: 'Name, email, and WhatsApp are required.' });
      return;
    }

    const subject = `New portfolio inquiry from ${name}`;
    const html = `
      <div style="font-family: Arial, sans-serif; background:#0C0C0C; color:#D7E2EA; padding:24px;">
        <div style="max-width:640px; margin:0 auto; background:#121212; border:1px solid rgba(215,226,234,0.12); border-radius:24px; padding:24px;">
          <h2 style="margin:0 0 16px; font-size:28px; line-height:1; color:#BBCCD7;">New contact inquiry</h2>
          <p style="margin:0 0 8px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p style="margin:0 0 8px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p style="margin:0 0 8px;"><strong>Company:</strong> ${escapeHtml(company || 'Not provided')}</p>
          <p style="margin:0 0 8px;"><strong>Budget:</strong> ${escapeHtml(budget || 'Not provided')}</p>
          <p style="margin:0 0 8px;"><strong>WhatsApp:</strong> ${escapeHtml(whatsapp)}</p>
          <p style="margin:16px 0 8px;"><strong>Message:</strong></p>
          <p style="white-space:pre-wrap; line-height:1.7; margin:0;">${escapeHtml(message || 'Not provided')}</p>
        </div>
      </div>
    `;

    await transport.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER,
      replyTo: email,
      subject,
      html,
    });

    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Contact API error:', error);
    res.status(500).json({ error: 'Failed to send email.' });
  }
}
