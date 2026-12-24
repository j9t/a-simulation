import { describe, test } from 'node:test';
import assert from 'node:assert';
import { presets } from '../site/lib/settings.js';
import { run } from './helpers/run.js';

describe('Presets', () => {
  test('Runs every preset with numbers that make sense', () => {
    for (const { name, values } of presets) {
      for (const entry of run(values, 300).history) {
        for (const [key, value] of Object.entries(entry)) assert.ok(Number.isFinite(value) && value >= 0, `${name}: ${key}`);
        assert.ok(entry.wellbeing <= 100 && entry.inequality <= 100, name);
      }
    }
  });
});