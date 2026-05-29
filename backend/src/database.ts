import initSqlJs, { type Database, type QueryExecResult } from 'sql.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCHEMA_SQL, DEMO_DATA_SQL } from './schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = join(__dirname, '..', 'data');
const DB_PATH = join(DATA_DIR, 'ecommerce.db');

let db: Database | null = null;
let sqlModule: Awaited<ReturnType<typeof initSqlJs>> | null = null;

function ensureDataDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function saveDb(): void {
  if (!db) return;
  ensureDataDir();
  const data = db.export();
  const buffer = Buffer.from(data);
  writeFileSync(DB_PATH, buffer);
}

export async function getDb(): Promise<Database> {
  if (db) return db;

  if (!sqlModule) {
    sqlModule = await initSqlJs();
  }

  ensureDataDir();

  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new sqlModule.Database(buffer);
  } else {
    db = new sqlModule.Database();
  }

  return db;
}

export async function initDb(): Promise<void> {
  const database = await getDb();

  const tableCheck = database.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='orders'");

  if (tableCheck.length === 0 || tableCheck[0].values.length === 0) {
    console.log('[DB] Initializing schema and demo data...');
    database.exec(SCHEMA_SQL);
    database.exec(DEMO_DATA_SQL);
    saveDb();
    console.log('[DB] Schema and demo data seeded successfully.');
  } else {
    console.log('[DB] Database already initialized, skipping seed.');
  }
}

export async function execSql(sql: string): Promise<Record<string, string | number>[]> {
  const database = await getDb();

  const results = database.exec(sql);

  if (results.length === 0) {
    return [];
  }

  return rowsFromExecResult(results[0]);
}

function rowsFromExecResult(result: QueryExecResult): Record<string, string | number>[] {
  const { columns, values } = result;
  return values.map(row => {
    const obj: Record<string, string | number> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i] as string | number;
    });
    return obj;
  });
}

export function closeDb(): void {
  if (db) {
    saveDb();
    db.close();
    db = null;
  }
}
