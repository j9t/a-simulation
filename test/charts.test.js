import { describe, test } from 'node:test';
import assert from 'node:assert';
import { findIndex, plan, read } from '../site/lib/charts.js';

const series = [{ key: 'died', label: 'deaths', color: 'ink' }];
const area = { bottom: 100, top: 0, width: 400 };

describe('Charts', () => {
  // Steps 1 to 20 are merged into two entries
  const thinned = [{ step: 0, died: 0 }, { step: 10, died: 2 }, { step: 20, died: 4 }, { step: 21, died: 14 }];

  test('Find the entry that covers a step', () => {
    for (const [step, index] of [[0, 0], [1, 1], [10, 1], [11, 2], [21, 3], [99, 3]]) assert.strictEqual(findIndex(thinned, step), index, `Step ${step}`);
  });

  test('Average counts over 10 steps, no matter how many entries these take', () => {
    const entry = { key: 'died', smooth: true };
    assert.strictEqual(read(thinned, 1, entry), 2);
    assert.strictEqual(read(thinned, 3, entry), 5);
    assert.strictEqual(read([{ step: 0, died: 0 }, { step: 1, died: 4 }], 1, entry), 2);
  });

  test('Place thinned entries at their steps, also for the previous run', () => {
    const { last, lines } = plan({ series }, thinned, { ...area, previous: [...thinned, { step: 80, died: 1 }] });
    assert.strictEqual(last, 50);
    for (const { points } of lines) assert.deepStrictEqual(points.map(([step]) => step), [0, 10, 20, 21]);
  });
});