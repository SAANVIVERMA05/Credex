import fs from 'fs';
import path from 'path';

export interface LeadRecord {
  id: string;
  email: string;
  auditId: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
  createdAt: string;
  source: 'supabase' | 'local';
}

const LEADS_FILE_PATH = path.join(process.cwd(), 'leads.json');
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

function loadLocalLeads(): LeadRecord[] {
  try {
    if (fs.existsSync(LEADS_FILE_PATH)) {
      const raw = fs.readFileSync(LEADS_FILE_PATH, 'utf-8');
      return JSON.parse(raw) as LeadRecord[];
    }
  } catch (error) {
    console.error('Unable to read leads.json, using empty lead file.', error);
  }
  return [];
}

function saveLocalLeads(leads: LeadRecord[]) {
  try {
    fs.writeFileSync(LEADS_FILE_PATH, JSON.stringify(leads, null, 2), 'utf-8');
  } catch (error) {
    console.error('Unable to write leads.json.', error);
  }
}

async function saveLeadToSupabase(lead: Omit<LeadRecord, 'id' | 'createdAt' | 'source'>): Promise<LeadRecord> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Supabase not configured');
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Prefer: 'return=representation',
    },
    body: JSON.stringify([{ ...lead, createdAt: new Date().toISOString() }]),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase lead insert failed: ${response.status} ${body}`);
  }

  const records = (await response.json()) as Array<LeadRecord & { id: string }>;
  const record = records[0];
  return { ...record, source: 'supabase' };
}

async function saveLeadToLocal(lead: Omit<LeadRecord, 'id' | 'createdAt' | 'source'>): Promise<LeadRecord> {
  const leads = loadLocalLeads();
  const record: LeadRecord = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    source: 'local',
    ...lead,
  };
  leads.push(record);
  saveLocalLeads(leads);
  return record;
}

export async function saveLead(lead: Omit<LeadRecord, 'id' | 'createdAt' | 'source'>): Promise<LeadRecord> {
  try {
    return await saveLeadToSupabase(lead);
  } catch (error) {
    console.warn('Supabase lead save failed, falling back to local leads.json:', error);
    return await saveLeadToLocal(lead);
  }
}
