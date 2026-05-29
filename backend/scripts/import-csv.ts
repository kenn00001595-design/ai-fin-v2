import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, closeDb, initDb } from '../src/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CSV_DIR = join(__dirname, '..', '..', '02_raw_data', 'ECommerce_dataset');

function parseCsv(content: string): { headers: string[]; rows: string[][] } {
  const lines = content.trim().split(/\r?\n/);
  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const parseLine = (line: string): string[] => {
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
  };

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(parseLine);

  return { headers, rows };
}

function guessTable(filename: string): string | null {
  const lower = filename.toLowerCase();
  if (lower.includes('order_detail') || lower.includes('orderdetail')) return 'order_details';
  if (lower.includes('order')) return 'orders';
  if (lower.includes('sales_target') || lower.includes('target')) return 'sales_targets';
  return null;
}

function mapRow(headers: string[], row: string[], table: string): string {
  const escape = (v: string) => `'${v.replace(/'/g, "''")}'`;
  const colMap: Record<string, string[]> = {
    orders: ['OrderID', 'OrderDate', 'CustomerID', 'CustomerName', 'Region', 'PaymentMethod', 'OrderStatus'],
    order_details: ['OrderID', 'ProductID', 'ProductName', 'Quantity', 'UnitPrice', 'Discount', 'TotalAmount'],
    sales_targets: ['Month', 'Year', 'Region', 'SalesPerson', 'TargetAmount'],
  };

  const cols = colMap[table];
  if (!cols) return '';

  const values: string[] = [];
  for (const col of cols) {
    let idx = headers.findIndex(h => {
      const hLower = h.toLowerCase().replace(/[\s_-]/g, '');
      const cLower = col.toLowerCase().replace(/[\s_-]/g, '');
      return hLower === cLower;
    });

    if (idx >= 0 && idx < row.length) {
      const val = row[idx];
      if (col === 'Quantity') {
        values.push(String(parseInt(val) || 0));
      } else if (col === 'UnitPrice' || col === 'TotalAmount' || col === 'TargetAmount' || col === 'Discount') {
        values.push(String(parseFloat(val) || 0));
      } else {
        values.push(escape(val));
      }
    } else {
      if (col === 'Quantity') {
        values.push('0');
      } else if (col === 'UnitPrice' || col === 'TotalAmount' || col === 'TargetAmount') {
        values.push('0.0');
      } else if (col === 'Discount') {
        values.push('0.0');
      } else {
        values.push("''");
      }
    }
  }

  return `INSERT OR IGNORE INTO ${table} (${cols.join(', ')}) VALUES (${values.join(', ')});`;
}

async function main() {
  console.log('[Import] Checking for CSV files...');

  if (!existsSync(CSV_DIR)) {
    console.log(`[Import] Directory not found: ${CSV_DIR}`);
    console.log('[Import] No CSV files found, run `npm run seed-demo` for demo data');
    return;
  }

  const files = readdirSync(CSV_DIR).filter(f => f.endsWith('.csv'));

  if (files.length === 0) {
    console.log('[Import] No CSV files found, run `npm run seed-demo` for demo data');
    return;
  }

  console.log(`[Import] Found ${files.length} CSV file(s): ${files.join(', ')}`);

  const db = await getDb();
  await initDb();

  let totalInserted = 0;

  for (const file of files) {
    const table = guessTable(file);
    if (!table) {
      console.log(`[Import] Skipping unrecognized file: ${file}`);
      continue;
    }

    console.log(`[Import] Processing ${file} → table "${table}"...`);
    const content = readFileSync(join(CSV_DIR, file), 'utf-8');
    const { headers, rows } = parseCsv(content);

    console.log(`[Import] Headers: ${headers.join(', ')}`);
    console.log(`[Import] Rows: ${rows.length}`);

    const batch: string[] = [];

    for (const row of rows) {
      const sql = mapRow(headers, row, table);
      if (sql) {
        batch.push(sql);
      }
    }

    if (batch.length > 0) {
      db.exec('BEGIN TRANSACTION;');
      for (const stmt of batch) {
        try {
          db.exec(stmt);
          totalInserted++;
        } catch (err) {
          console.error(`[Import] Error inserting row: ${stmt.substring(0, 80)}...`, err);
        }
      }
      db.exec('COMMIT;');
      console.log(`[Import] Inserted ${batch.length} rows into "${table}".`);
    }
  }

  closeDb();
  console.log(`[Import] Done. Total rows inserted: ${totalInserted}`);
}

main().catch(err => {
  console.error('[Import] Error:', err);
  process.exit(1);
});
