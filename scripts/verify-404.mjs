import http from 'node:http';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.mjs';

const server = createAppServer();

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}`;

async function check(pathname, expectedStatus, mustContain) {
  const res = await fetch(`${baseUrl}${pathname}`, { redirect: 'manual' });
  const text = await res.text();
  assert.equal(
    res.status,
    expectedStatus,
    `Expected HTTP ${expectedStatus} for ${pathname}, got ${res.status}`
  );
  if (mustContain) {
    assert.ok(
      text.includes(mustContain),
      `Expected body for ${pathname} to include "${mustContain}"`
    );
  }
  console.log(`PASS ${res.status} ${pathname}`);
}

try {
  // Real routes & assets MUST return 200 OK
  await check('/', 200, 'Archive Workstation Online');
  await check('/archive', 200, 'Surviving Disk Archive');
  await check('/manual', 200, 'Operator Manual');
  await check('/styles.css', 200, '--charcoal: #1a1a16');
  await check('/app.js', 200, 'findSuggestedRoute');
  await check('/sw.js', 200, 'insert-disk-404');
  await check('/favicon.svg', 200, '<svg');
  await check('/favicon.ico', 200);

  // Shallow and deeply nested missing routes MUST return true HTTP 404
  await check('/this-does-not-exist', 404, 'File missing on inserted disk');
  await check('/deep/nested/missing/route', 404, 'File missing on inserted disk');
  await check('/archve', 404, 'Return Home (/)');
  await check('/a/b/c', 404, '/styles.css');

  console.log('\nAll containment gate checks passed (12/12).');
} finally {
  server.close();
}
