import { NextResponse } from 'next/server';
import { saveAudit } from '../../../lib/db';
import { AuditResult } from '../../../lib/auditEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json() as AuditResult;
    
    if (!body.id || !body.companyName) {
      return NextResponse.json({ error: 'Invalid audit result payload.' }, { status: 400 });
    }

    const success = await saveAudit(body);
    if (success) {
      return NextResponse.json({ success: true, id: body.id });
    } else {
      return NextResponse.json({ error: 'Failed to save audit result.' }, { status: 500 });
    }
  } catch (error) {
    console.error('Save API error:', error);
    return NextResponse.json({ error: 'An error occurred while saving.' }, { status: 500 });
  }
}
