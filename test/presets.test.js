import { once } from 'node:events';
import { describe, test } from 'node:test';
import assert from 'node:assert';
import { Worker } from 'node:worker_threads';
import { defaults, presets, reaches } from '../site/lib/settings.js';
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

  test('Contain a few outliers', () => {
    for (const { name, values } of presets) {
      const { mutation, variation, ...rest } = { ...defaults, ...values };
      assert.ok(mutation > 0 && variation > 0, name);
      assert.ok(reaches.filter(({ key }) => rest[key]).length > 1, name);
    }
  });

  // Long runs, hence in parallel
  test('Keep universal care, and the people in it', async () => {
    const { values } = presets.find(({ key }) => key === 'universal');
    const shares = await Promise.all([1, 2, 3, 4, 5].map(async (seed) => {
      const worker = new Worker(new URL('./helpers/worker.js', import.meta.url), { workerData: { steps: 1000, values: { ...values, seed } } });
      const [{ caring, count }] = await once(worker, 'message');
      assert.ok(count > 50, `Seed ${seed}: ${count} people`);
      return caring / count;
    }));
    // On average, as chance can spread a family that cares less in single runs
    const share = shares.reduce((a, b) => a + b, 0) / shares.length;
    assert.ok(share > 0.9, `${Math.round(share * 100)}% of people care about everyone`);
  });
});