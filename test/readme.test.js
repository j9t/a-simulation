import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import assert from 'node:assert';
import { updateReadme } from '../scripts/assumptions.js';

describe('README', () => {
  test('Documents the assumptions behind all current settings', () => {
    const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
    assert.ok(updateReadme(readme) === readme, 'Outdated: Run `npm run assumptions`');
  });
});