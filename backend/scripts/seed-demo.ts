import { getDb, closeDb } from '../src/database.js';
import { SCHEMA_SQL, DEMO_DATA_SQL } from '../src/schema.js';

async function main() {
  console.log('[Seed] Connecting to database...');
  const db = await getDb();

  console.log('[Seed] Running schema...');
  db.exec(SCHEMA_SQL);

  console.log('[Seed] Inserting demo data...');
  db.exec(DEMO_DATA_SQL);

  closeDb();
  console.log('[Seed] Demo data seeded successfully');
}

main().catch(err => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
