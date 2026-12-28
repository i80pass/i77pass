// Dec 28, 2026 (safety rule 7, B-351, C-1040). The Next.js December 2026
// security release (nextjs.org/blog/december-2026-security-release, Dec 15)
// fixed eight issues in 16.5.1 and earlier, among them two Image
// Optimization denial of service bugs (GHSA-8887-pcm3-cj28,
// GHSA-7v27-pfr2-q832) and a Link prefetch issue; this site uses next/link
// and next/image. Patched in 16.5.2; this site takes 16.5.3, the newest
// 16.5 patch, the same as i80pass, i5pass and grapevinepass.
// Fails on 16.5.1, passes on 16.5.3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url)));
const parts = (v) => String(v).replace(/^[^0-9]*/, '').split(/[.-]/).slice(0, 3).map(Number);
function atLeast(v, min) {
  const a = parts(v), b = parts(min);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}

test('next is on the December 2026 security release or later (16.5.2+)', () => {
  assert.ok(atLeast(pkg.dependencies.next, '16.5.2'), `package.json next ${pkg.dependencies.next}`);
  assert.ok(atLeast(lock.packages['node_modules/next'].version, '16.5.2'), `lock next ${lock.packages['node_modules/next'].version}`);
  assert.ok(atLeast(lock.packages['node_modules/@next/env'].version, '16.5.2'), 'lock @next/env');
});

test('next stays on the 16.5 line (no major or minor jump in a security patch)', () => {
  const [maj, min] = parts(pkg.dependencies.next);
  assert.equal(maj, 16);
  assert.equal(min, 5);
});
