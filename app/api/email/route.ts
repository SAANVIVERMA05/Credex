import { NextResponse } from 'next/server';
import { getAudit } from '../../../lib/db';

export async function POST(request: Request) {
  try {
    const { email, auditId } = await request.json() as { email: string; auditId: string };
    
    if (!email || !auditId) {
      return NextResponse.json({ error: 'Email and Audit ID are required.' }, { status: 400 });
    }

    const audit = getAudit(auditId);
    if (!audit) {
      return NextResponse.json({ error: 'Audit result not found.' }, { status: 404 });
    }

    // Mock sending email
    console.log(`[MOCK EMAIL] Sending AI Spend Audit Report to ${email}`);
    console.log(`[MOCK EMAIL] Company: ${audit.companyName}`);
    console.log(`[MOCK EMAIL] Savings: $${audit.monthlySavings}/month ($${audit.annualSavings}/year)`);

    // In a real application, we would use nodemailer or a transactional email API (SendGrid, Resend) here.
    
    return NextResponse.json({ success: true, message: `Report successfully sent to ${email} (Mocked)` });
  } catch (error) {
    console.error('Email API error:', error);
    return NextResponse.json({ error: 'An error occurred while sending email.' }, { status: 500 });
  }
}
