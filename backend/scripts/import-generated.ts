/**
 * Import generated CSV data from backend/data/ into SQLite.
 * Run after `npm run generate-data` creates the CSV files.
 */
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = join(__dirname, '..', 'data');
const DB_PATH = join(__dirname, '..', 'data', 'ecommerce.db');
const SCHEMA_PATH = join(__dirname, '..', 'src', 'schema.ts');

const CSV_FILES = [
  { file: 'orders.csv', table: 'orders' },
  { file: 'order_details.csv', table: 'order_details' },
  { file: 'sales_targets.csv', table: 'sales_targets' },
];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

async function main() {
  console.log('[Import-Generated] Starting...');

  // Check CSVs exist
  for (const { file } of CSV_FILES) {
    const fp = join(DATA_DIR, file);
    if (!existsSync(fp)) {
      console.error(`[Import-Generated] Missing: ${fp}`);
      console.error('[Import-Generated] Run `npm run generate-data` first.');
      process.exit(1);
    }
  }

  // Load sql.js WASM
  const SQL = await initSqlJs();

  // Delete old db if exists
  if (existsSync(DB_PATH)) {
    console.log(`[Import-Generated] Removing old database: ${DB_PATH}`);
    unlinkSync(DB_PATH);
  }

  // Create new database (in-memory)
  const db = new SQL.Database();

  // Extract SCHEMA_SQL from schema.ts using simple parsing
  const schemaContent = readFileSync(SCHEMA_PATH, 'utf-8');
  const schemaMatch = schemaContent.match(/export const SCHEMA_SQL = `([\s\S]*?)`;/);
  const indexMatch = schemaContent.match(/export const INDEXES_SQL = `([\s\S]*?)`;/);
  if (!schemaMatch) {
    console.error('[Import-Generated] Could not extract SCHEMA_SQL from schema.ts');
    process.exit(1);
  }

  const schemaSQL = schemaMatch[1].trim();
  const indexesSQL = indexMatch ? indexMatch[1].trim() : '';

  // Helper to persist database to disk
  function persistDb() {
    writeFileSync(DB_PATH, Buffer.from(db.export()));
  }

  // Build schema
  console.log('[Import-Generated] Creating schema...');
  db.run(schemaSQL);
  persistDb();

  let totalRows = 0;

  // Import each CSV
  for (const { file, table } of CSV_FILES) {
    const fp = join(DATA_DIR, file);
    const content = readFileSync(fp, 'utf-8');
    const lines = content.trim().split(/\r?\n/);

    if (lines.length < 2) {
      console.log(`[Import-Generated] ${file}: no data rows, skipping.`);
      continue;
    }

    const headers = parseCsvLine(lines[0]);
    const rows = lines.slice(1);

    console.log(`[Import-Generated] ${file}: ${rows.length} rows → table "${table}"`);
    console.log(`[Import-Generated]   Headers: ${headers.join(', ')}`);

    const escape = (v: string) => `'${v.replace(/'/g, "''")}'`;
    const batchSize = 1000;
    let imported = 0;

    // Begin transaction
    db.run('BEGIN TRANSACTION;');

    for (let i = 0; i < rows.length; i++) {
      const fields = parseCsvLine(rows[i]);
      const quoted = fields.map((f, idx) => {
        // Quote all values; let SQLite handle type coercion
        const raw = f.trim();
        if (raw === '' || raw === '""') return 'NULL';
        return escape(raw);
      });

      const sql = `INSERT INTO ${table} (${headers.join(', ')}) VALUES (${quoted.join(', ')});`;
      try {
        db.run(sql);
        imported++;
      } catch (err: any) {
        console.error(`[Import-Generated] Error at line ${i + 2}: ${err.message}`);
        console.error(`[Import-Generated]   SQL: ${sql.substring(0, 100)}...`);
      }

      // Commit and restart transaction every batchSize rows
      if (i > 0 && i % batchSize === 0) {
        db.run('COMMIT;');
        persistDb();
        db.run('BEGIN TRANSACTION;');
        const pct = ((i / rows.length) * 100).toFixed(0);
        console.log(`[Import-Generated]   ${file}: ${i}/${rows.length} (${pct}%)`);
      }
    }

    db.run('COMMIT;');
    persistDb();
    totalRows += imported;
    console.log(`[Import-Generated]   ${file}: done, ${imported} rows imported.`);
  }

  // Build indexes
  if (indexesSQL) {
    console.log('[Import-Generated] Building indexes...');
    db.run(indexesSQL);
    db.run('ANALYZE;');
    persistDb();
  }

  // Verify
  console.log('[Import-Generated] Verifying...');
  const orderCount = db.exec('SELECT COUNT(*) as cnt FROM orders')[0]?.values[0][0] || 0;
  const detailCount = db.exec('SELECT COUNT(*) as cnt FROM order_details')[0]?.values[0][0] || 0;
  const targetCount = db.exec('SELECT COUNT(*) as cnt FROM sales_targets')[0]?.values[0][0] || 0;

  console.log(`[Import-Generated] ========== DONE ==========`);
  console.log(`[Import-Generated]   orders:         ${orderCount}`);
  console.log(`[Import-Generated]   order_details:  ${detailCount}`);
  console.log(`[Import-Generated]   sales_targets:  ${targetCount}`);
  console.log(`[Import-Generated]   total:          ${Number(orderCount) + Number(detailCount) + Number(targetCount)}`);

  db.close();
}

main().catch(err => {
  console.error('[Import-Generated] Fatal error:', err);
  process.exit(1);
});
