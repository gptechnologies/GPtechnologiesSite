import { existsSync } from 'node:fs';
import { openStore } from './store.mjs';

const filename = process.env.PILOT_DB_PATH ?? '.phone-pilot/pilot.sqlite';
if (!existsSync(filename)) {
  console.error('No pilot database found at the configured path.');
  process.exitCode = 1;
} else {
  const store = openStore(filename);
  console.table(
    store.report().map((row) => ({
      ...row,
      received_at: new Date(row.received_at).toISOString(),
    })),
  );
  store.close();
}
