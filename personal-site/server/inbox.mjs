import { openStore } from './store.mjs';

const db = openStore();
const [command = 'list', id = '', stage] = process.argv.slice(2);
if (command === 'list') {
  const prospects = db
    .prepare(
      `
    SELECT id,business,stage,scenario,status,d.created_at FROM demo_requests d
    JOIN demo_outbox o ON d.id=o.request_id
    WHERE instr(lower(business),lower(?)) OR instr(lower(email),lower(?))
    ORDER BY d.created_at DESC
  `,
    )
    .all(id, id);
  console.table(prospects);
} else if (command === 'show') {
  const item = db
    .prepare(
      'SELECT id,business,email,topic,stage,source,scenario,created_at,updated_at FROM demo_requests WHERE id=?',
    )
    .get(id);
  console.log(item ?? 'No matching request.');
} else if (command === 'stage' && ['contacted', 'demo_scheduled', 'won', 'closed'].includes(stage)) {
  const result = db
    .prepare('UPDATE demo_requests SET stage=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(stage, id);
  console.log(result.changes ? 'Updated.' : 'No matching request.');
} else if (command === 'delete' && id) {
  const result = db.prepare('DELETE FROM demo_requests WHERE id=?').run(id);
  console.log(result.changes ? 'Deleted.' : 'No matching request.');
} else {
  console.error(
    'Usage: npm run inbox -- list [search] | show ID | stage ID contacted|demo_scheduled|won|closed | delete ID',
  );
  process.exitCode = 1;
}
db.close();
