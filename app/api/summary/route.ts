import { NextResponse } from 'next/server';
import { generateAuditSummary } from '../../../lib/summary';
import { AuditResult } from '../../../lib/auditEngine';

export async function POST(request: Request) {
  try {
    const audit = (await request.json()) as AuditResult;
    if (!audit?.id || !audit?.companyName) {
      return NextResponse.json({ error: 'Invalid audit payload.' }, { status: 400 });
    }

    const summary = await generateAuditSummary(audit);
    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Summary API error:', error);
    return NextResponse.json({ error: 'Unable to generate audit summary.' }, { status: 500 });
  }
}
