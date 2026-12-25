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
      { key: 'limit', label: 'limit of the land', color: 'ink', dashed: true }
    ]
  },
  { title: 'Inequality (Gini index)', max: 100, series: [{ key: 'inequality', label: 'of 100 (0: all have the same)', color: 'ink' }] }
];

// Averages counts per step over the last few steps, as they jump around too much to read
export function read(history, index, { key, smooth }) {
  if (!smooth) return history[index][key];
  let sum = 0;
  const first = Math.max(0, index - SMOOTHING + 1);
  for (let i = first; i <= index; i++) sum += history[i][key];
  return sum / (index - first + 1);
}

function roundUp(value) {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= value) * magnitude;
}

// Turns a run into lines and scales, for any way of drawing them
export function plan({ max, series }, history, { bottom, previous, top, width }) {
  const last = Math.max(50, history.length - 1);
  const stride = Math.max(1, Math.floor(last / width));
  const lines = [];
  // The previous run stays visible for comparison, up to where the current one is
  for (const [list, isPrevious] of [[previous, true], [history, false]]) {
    if (!list) continue;
    for (const entry of series) {
      const points = [];
      for (let i = 0; i < list.length && i <= last; i += stride) points.push([i, read(list, i, entry)]);
      lines.push({ entry, isPrevious, points });
    }
  }
  const limit = max ?? roundUp(lines.reduce((highest, { points }) => points.reduce((value, [, y]) => Math.max(value, y), highest), 0));
  const x = (step) => step / last * width;
  const y = (value) => bottom - value / limit * (bottom - top);
  return { bottom, last, limit, lines, top, x, y };
}