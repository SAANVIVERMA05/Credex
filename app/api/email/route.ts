import { NextResponse } from 'next/server';
import { getAudit } from '../../../lib/db';
import { sendTransactionalEmail } from '../../../lib/email';
import { isRateLimited } from '../../../lib/rateLimit';

export async function POST(request: Request) {
  try {
    if (isRateLimited(request)) {
      return NextResponse.json({ error: 'Too many email requests. Please wait a minute and try again.' }, { status: 429 });
    }

    const { email, auditId } = await request.json() as { email: string; auditId: string };

    if (!email || !auditId) {
      return NextResponse.json({ error: 'Email and Audit ID are required.' }, { status: 400 });
    }

    const audit = await getAudit(auditId);
    if (!audit) {
      return NextResponse.json({ error: 'Audit result not found.' }, { status: 404 });
    }

    const subject = `Credex AI Spend Audit for ${audit.companyName}`;
    const text = `Here is your Credex audit summary for ${audit.companyName}.

Monthly savings estimate: $${audit.monthlySavings}/mo
Annual savings estimate: $${audit.annualSavings}/yr

Recommendations include model routing, prompt caching, and tool plan fit improvements.

Visit Credex to generate a permanent share link or review the full report.`;
    const html = `<p>Here is your Credex audit summary for <strong>${audit.companyName}</strong>.</p>
<p><strong>Monthly savings estimate:</strong> $${audit.monthlySavings}/mo<br /><strong>Annual savings estimate:</strong> $${audit.annualSavings}/yr</p>
<p>Recommendations include model routing, prompt caching, and tool plan fit improvements.</p>
<p>Visit Credex to generate a permanent share link or review the full report.</p>`;

    try {
      await sendTransactionalEmail({ to: email, subject, html, text });
      return NextResponse.json({ success: true, message: `Report successfully sent to ${email}.` });
    } catch (sendError) {
      console.error('Transactional email error:', sendError);
      return NextResponse.json({ success: true, message: `Report captured, but email delivery could not be completed.`, warning: true });
    }
  } catch (error) {
    console.error('Email API error:', error);
    return NextResponse.json({ error: 'An error occurred while sending email.' }, { status: 500 });
  }
}
