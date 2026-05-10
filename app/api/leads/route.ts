import { NextResponse } from 'next/server';
import { getAudit } from '../../../lib/db';
import { saveLead } from '../../../lib/leads';
import { sendTransactionalEmail } from '../../../lib/email';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const rateMap = new Map<string, { count: number; firstSeen: number }>();

function getClientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

function checkRateLimit(ip: string) {
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || now - entry.firstSeen > RATE_LIMIT_WINDOW_MS) {
    rateMap.set(ip, { count: 1, firstSeen: now });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  rateMap.set(ip, { count: entry.count + 1, firstSeen: entry.firstSeen });
  return false;
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (checkRateLimit(ip)) {
      return NextResponse.json({ error: 'Too many lead capture requests. Please wait a minute and try again.' }, { status: 429 });
    }

    const body = (await request.json()) as {
      email?: string;
      auditId?: string;
      companyName?: string;
      role?: string;
      teamSize?: number;
      website?: string;
    };

    if (body.website) {
      return NextResponse.json({ error: 'Spam detected.' }, { status: 400 });
    }

    const email = body.email?.trim();
    const auditId = body.auditId?.trim();

    if (!email || !auditId) {
      return NextResponse.json({ error: 'Email and audit reference are required.' }, { status: 400 });
    }

    const audit = getAudit(auditId);
    if (!audit) {
      return NextResponse.json({ error: 'Referenced audit could not be found.' }, { status: 404 });
    }

    await saveLead({
      email,
      auditId,
      companyName: body.companyName?.trim() || audit.companyName,
      role: body.role?.trim() || undefined,
      teamSize: Number.isFinite(body.teamSize) ? body.teamSize : audit.teamSize,
    });

    const subject = 'Credex AI Spend Audit Confirmation';
    const summaryLine = `Your report estimates $${audit.monthlySavings}/month savings and $${audit.annualSavings}/year in AI spend optimization.`;
    const outreachLine = audit.monthlySavings > 500
      ? 'A Credex specialist will follow up directly for high-savings cases like this.'
      : 'We’ll keep you posted when new AI spend optimization opportunities emerge for your stack.';

    const text = `Thanks for requesting the Credex audit confirmation for ${audit.companyName}.

${summaryLine}
${outreachLine}

If you would like to discuss next steps, reply to this email or visit Credex.`;

    const html = `<p>Thanks for requesting the Credex audit confirmation for <strong>${audit.companyName}</strong>.</p>
<p>${summaryLine}</p>
<p>${outreachLine}</p>
<p>If you would like to discuss next steps, reply to this email or visit Credex.</p>`;

    let emailMessage = 'Lead captured successfully.';
    try {
      await sendTransactionalEmail({ to: email, subject, html, text });
      emailMessage = 'Lead captured and confirmation email sent.';
    } catch (sendError) {
      console.error('Transactional email error:', sendError);
      emailMessage = 'Lead captured. Confirmation email could not be sent right now.';
    }

    return NextResponse.json({ success: true, message: emailMessage });
  } catch (error) {
    console.error('Leads API error:', error);
    return NextResponse.json({ error: 'Unable to capture lead at this time.' }, { status: 500 });
  }
}
