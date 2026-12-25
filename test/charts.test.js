import { describe, test } from 'node:test';
import assert from 'node:assert';
import { findIndex, plan, read } from '../site/lib/charts.js';

const series = [{ key: 'died', label: 'deaths', color: 'ink' }];
const area = { bottom: 100, top: 0, width: 400 };

describe('Chart', () => {
  // Steps 1 to 20 are merged into two entries
  const thinned = [{ step: 0, died: 0 }, { step: 10, died: 2 }, { step: 20, died: 4 }, { step: 21, died: 14 }];

  test('Finds the entry that covers a step', () => {
    for (const [step, index] of [[0, 0], [1, 1], [10, 1], [11, 2], [21, 3], [99, 3]]) assert.strictEqual(findIndex(thinned, step), index, `Step ${step}`);
  });

  test('Averages counts over 10 steps, no matter how many entries these take', () => {
    const entry = { key: 'died', smooth: true };
    assert.strictEqual(read(thinned, 1, entry), 2);
    assert.strictEqual(read(thinned, 3, entry), 5);
    assert.strictEqual(read([{ step: 0, died: 0 }, { step: 1, died: 4 }], 1, entry), 2);
  });

  test('Places thinned entries at their steps', () => {
    const { last, lines } = plan({ series }, thinned, area);
    assert.strictEqual(last, 50);
    assert.deepStrictEqual(lines[0].points.map(([step]) => step), [0, 10, 20, 21]);
  });

  test('Draws the previous run up to where the current one is, even between entries', () => {
    const [previous] = plan({ series }, thinned, { ...area, previous: [{ step: 0, died: 0 }, { step: 200, died: 8 }, { step: 400, died: 0 }] }).lines;
    assert.deepStrictEqual(previous.points, [[0, 0], [50, 2]]);
  });
});