const SMOOTHING = 10;

// `counts` only appear as numbers, as their lines would be too low to read
export const charts = [
  {
    title: 'Well-being',
    max: 100,
    series: [
      { key: 'wellbeing', label: 'of 100 on average', color: 'ink' },
      { key: 'worstOff', label: 'for the worst-off tenth', color: 'ink', dashed: true }
    ]
  },
  {
    title: 'Population',
    series: [{ key: 'people', label: 'people', color: 'ink' }],
    counts: [
      { key: 'born', label: 'births per step', smooth: true },
      { key: 'died', label: 'deaths per step', smooth: true }
    ]
  },
  {
    title: 'Interactions per step',
    series: [
      { key: 'shared', label: 'shared', color: 'shared', smooth: true },
      { key: 'cooperated', label: 'cooperated', color: 'cooperated', smooth: true },
      { key: 'exploited', label: 'exploited', color: 'exploited', smooth: true }
    ]
  },
  {
    title: 'Resistance per step',
    series: [
      { key: 'avoided', label: 'encounters avoided (resentment)', color: 'avoided', smooth: true },
      { key: 'mutinies', label: 'mutinies', color: 'mutinies', smooth: true }
    ]
  },
  {
    title: 'Resources',
    series: [
      { key: 'land', label: 'on the land', color: 'land' },
      { key: 'held', label: 'held by people', color: 'held' },
      { key: 'limit', label: 'limit of regrowth', color: 'ink', dashed: true }
    ]
  },
  { title: 'Inequality (Gini index)', max: 100, series: [{ key: 'inequality', label: 'of 100 (0: all have the same)', color: 'ink' }] }
];

// The index of the entry that covers a step, as entries of long runs can cover several
export function findIndex(history, step) {
  let low = 0;
  let high = history.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (history[middle].step < step) low = middle + 1;
    else high = middle;
  }
  return low;
}

// Averages counts per step over the last few steps, as they jump around too much to read
export function read(history, index, { key, smooth }) {
  if (!smooth) return history[index][key];
  let sum = 0;
  let covered = 0;
  for (let i = index; i >= 0 && covered < SMOOTHING; i--) {
    const steps = Math.min(SMOOTHING - covered, i ? history[i].step - history[i - 1].step : 1);
    sum += history[i][key] * steps;
    covered += steps;
  }
  return sum / covered;
}

function roundUp(value) {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= value) * magnitude;
}

// Turns a run into lines and scales, for any way of drawing them
export function plan({ max, series }, history, { bottom, previous, top, width }) {
  const last = Math.max(50, history.at(-1).step);
  const lines = [];
  // The previous run stays visible for comparison, up to where the current one is
  for (const [list, isPrevious] of [[previous, true], [history, false]]) {
    if (!list) continue;
    const stride = Math.max(1, Math.floor(findIndex(list, last) / width));
    for (const entry of series) {
      const points = [];
      for (let i = 0; i < list.length; i += stride) {
        const { step } = list[i];
        const value = read(list, i, entry);
        if (step <= last) {
          points.push([step, value]);
          continue;
        }
        // Cuts off the line at the end of the axis
        const [stepBefore, valueBefore] = points.at(-1);
        if (stepBefore < last) points.push([last, valueBefore + (value - valueBefore) * (last - stepBefore) / (step - stepBefore)]);
        break;
      }
      lines.push({ entry, isPrevious, points });
    }
  }
  const limit = max ?? roundUp(lines.reduce((highest, { points }) => points.reduce((value, [, y]) => Math.max(value, y), highest), 0));
  const x = (step) => step / last * width;
  const y = (value) => bottom - value / limit * (bottom - top);
  return { bottom, last, limit, lines, top, x, y };
}