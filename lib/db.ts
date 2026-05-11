import fs from 'fs';
import path from 'path';
import { AuditResult } from './auditEngine';

// Simple JSON file-based database for persistence with Supabase optional backend.
const DB_FILE_PATH = path.join(process.cwd(), 'db.json');
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
const SUPABASE_AUDITS_TABLE = process.env.SUPABASE_AUDITS_TABLE || 'audits';

// Memory cache fallback
let memoryDb: Record<string, AuditResult> = {};

function loadDb(): Record<string, AuditResult> {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to read db.json, using memory instead:', error);
  }
  return memoryDb;
}

function saveDb(db: Record<string, AuditResult>) {
  memoryDb = db;
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write db.json:', error);
  }
}

async function saveAuditToSupabase(result: AuditResult): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Supabase not configured for audit storage');
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_AUDITS_TABLE}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify([
      {
        id: result.id,
        createdAt: result.createdAt,
        payload: result,
      },
    ]),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase audit save failed: ${response.status} ${body}`);
  }

  return true;
}

async function getAuditFromSupabase(id: string): Promise<AuditResult | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return null;
  }

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/${SUPABASE_AUDITS_TABLE}?id=eq.${encodeURIComponent(id)}&select=payload`,
    {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    }
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase audit lookup failed: ${response.status} ${body}`);
  }

  const records = (await response.json()) as Array<{ payload: AuditResult }>;
  if (!records || records.length === 0) {
    return null;
  }

  return records[0].payload;
}

export async function saveAudit(result: AuditResult): Promise<boolean> {
  try {
    await saveAuditToSupabase(result);
    return true;
  } catch (error) {
    console.warn('Supabase audit save failed, falling back to local db:', error);
  }

  try {
    const db = loadDb();
    db[result.id] = result;
    saveDb(db);
    return true;
  } catch (error) {
    console.error('Failed to save audit locally:', error);
    return false;
  }
}

export async function getAudit(id: string): Promise<AuditResult | null> {
  try {
    const supabaseResult = await getAuditFromSupabase(id);
    if (supabaseResult) {
      return supabaseResult;
    }
  } catch (error) {
    console.warn('Supabase audit lookup failed, falling back to local db:', error);
  }

  try {
    const db = loadDb();
    return db[id] || null;
  } catch (error) {
    console.error('Failed to get audit:', error);
    return null;
  }
}

export async function getAllAudits(): Promise<AuditResult[]> {
  try {
    const db = loadDb();
    return Object.values(db).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Failed to get all audits:', error);
    return [];
  }
}
