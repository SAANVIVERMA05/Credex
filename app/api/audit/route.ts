import { NextResponse } from 'next/server';
import { runAudit, AuditInput } from '../../../lib/auditEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json() as AuditInput;
    
    if (!body.companyName || body.monthlySpend === undefined) {
      return NextResponse.json({ error: 'Company Name and Monthly Spend are required.' }, { status: 400 });
    }

    const auditResult = runAudit(body);
    return NextResponse.json(auditResult);
  } catch (error) {
    console.error('Audit API error:', error);
    return NextResponse.json({ error: 'An error occurred while running the audit.' }, { status: 500 });
  }
}
