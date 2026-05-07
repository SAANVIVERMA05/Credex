import fs from 'fs';
import path from 'path';
import { AuditResult } from './auditEngine';

// Simple JSON file-based database for persistence
const DB_FILE_PATH = path.join(process.cwd(), 'db.json');

// Memory cache fallback
let memoryDb: Record<string, AuditResult> = {};

// Helper to load DB from file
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

// Helper to save DB to file
function saveDb(db: Record<string, AuditResult>) {
  memoryDb = db;
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write db.json:', error);
  }
}

export function saveAudit(result: AuditResult): boolean {
  try {
    const db = loadDb();
    db[result.id] = result;
    saveDb(db);
    return true;
  } catch (error) {
    console.error('Failed to save audit:', error);
    return false;
  }
}

export function getAudit(id: string): AuditResult | null {
  try {
    const db = loadDb();
    return db[id] || null;
  } catch (error) {
    console.error('Failed to get audit:', error);
    return null;
  }
}

export function getAllAudits(): AuditResult[] {
  try {
    const db = loadDb();
    return Object.values(db).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Failed to get all audits:', error);
    return [];
  }
}
