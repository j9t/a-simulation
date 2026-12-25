import { once } from 'node:events';
import { describe, test } from 'node:test';
import assert from 'node:assert';
import { Worker } from 'node:worker_threads';

describe('Default world', () => {
  // Long runs, hence in parallel
  test('Sustains a population', async () => {
    await Promise.all([1, 2, 3, 4, 5].map(async (seed) => {
      const worker = new Worker(new URL('./helpers/worker.js', import.meta.url), { workerData: { steps: 1500, values: { seed } } });
      const [{ count }] = await once(worker, 'message');
      assert.ok(count > 50, `Seed ${seed}: ${count} people`);
    }));
  });
});