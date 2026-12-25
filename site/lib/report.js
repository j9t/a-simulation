import { charts, plan } from './charts.js';
import { causes, describeTime, describeValue, groups, leanings, settings, VERSION } from './settings.js';

// Repeats the light colors of `default.css`, as reports work on their own
export const COLORS = {
  avoided: '#f2a600',
  cooperated: '#257de0',
  exploited: '#f47230',
  grid: '#e0e3e7',
  held: '#6a4ce2',
  ink: '#373c44',
  land: '#008a17',
  mutinies: '#ee7fac',
  shared: '#00b894'
};

const RESULTS = {
  people: 'People',
  wellbeing: 'Average well-being',
  worstOff: 'Average well-being of the worst-off tenth',
  inequality: 'Inequality (Gini index)',
  land: 'Resources on the land',
  held: 'Resources held by people',
  limit: 'Limit of regrowth'
};

const TOTALS = {
  shared: 'Shared',
  cooperated: 'Cooperated',
  exploited: 'Exploited',
  avoided: 'Encounters avoided (resentment)',
  mutinies: 'Mutinies',
  born: 'Births',
  died: 'Deaths'
};

const STYLE = `
body { color: ${COLORS.ink}; font: 1rem/1.5 system-ui, sans-serif; margin: 0 auto; max-width: 60rem; padding: 1.5rem; }
figure { margin: 0 0 1.5rem; }
img, svg { display: block; height: auto; max-width: 100%; }
table { border-collapse: collapse; margin-block-end: 1.5rem; width: 100%; }
td, th { border-block-end: 1px solid ${COLORS.grid}; padding: 0.25rem 1rem 0.25rem 0; text-align: start; vertical-align: top; }
.charts { display: grid; gap: 0 2rem; grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr)); }
`;

const escape = (text) => String(text).replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);
const formatNumber = (value) => value === null ? '–' : value.toLocaleString('en', { maximumFractionDigits: 0 });
const toDataUrl = (type, text) => `data:${type};charset=utf-8,${text.replace(/[^\w.,:;=/()+*-]/gu, encodeURIComponent)}`;
const round = (value) => Number(value.toFixed(3));

function toTable(head, rows) {
  const cells = (row) => row.map((cell, i) => i ? `<td>${escape(cell)}</td>` : `<th scope="row">${escape(cell)}</th>`).join('');
  return `<table>
<thead><tr>${head.map((cell) => `<th scope="col">${escape(cell)}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((row) => `<tr>${cells(row)}</tr>`).join('\n')}
</tbody>
</table>`;
}

export function toCsv(history) {
  const keys = Object.keys(history[0]);
  return [keys.join(','), ...history.map((entry) => keys.map((key) => round(entry[key])).join(','))].join('\n');
}

export function findMilestones(history) {
  const milestones = [];
  const add = (label, entry, key) => {
    if (entry) milestones.push({ label, step: entry.step, ...(key && { value: round(entry[key]) }) });
  };
  const start = history[0].people;
  // Well-being begins at the baseline for everyone, which says nothing about the run
  const lived = history.filter(({ people, step }) => step > 0 && people > 0);
  const pick = (entries, key, isBetter) => entries.reduce((best, entry) => !best || isBetter(entry[key], best[key]) ? entry : best, null);
  const isHigher = (a, b) => a > b;
  const isLower = (a, b) => a < b;
  add('First mutiny', history.find(({ mutinies }) => mutinies > 0));
  add('Population doubled', history.find(({ people }) => people >= start * 2), 'people');
  add('Population halved', history.find(({ people }) => people <= start / 2), 'people');
  add('Everyone had died', history.find(({ people }) => people === 0));
  add('Largest population', pick(history, 'people', isHigher), 'people');
  add('Smallest population', pick(history, 'people', isLower), 'people');
  add('Highest average well-being', pick(lived, 'wellbeing', isHigher), 'wellbeing');
  add('Lowest average well-being', pick(lived, 'wellbeing', isLower), 'wellbeing');
  add('Highest inequality (Gini index)', pick(lived, 'inequality', isHigher), 'inequality');
  add('Fewest resources on the land', pick(history, 'land', isLower), 'land');
  return milestones.sort((a, b) => a.step - b.step);
}

export function chartToSvg(chart, history) {
  const width = 640;
  const height = 240;
  const { bottom, last, limit, lines, top, x, y } = plan(chart, history, { bottom: height - 24, top: 64, width });
  const text = (content, left, baseline, attributes = '') => `<text x="${left}" y="${baseline}"${attributes}>${escape(content)}</text>`;
  const grid = [0, limit / 2, limit].map((value) => `<path d="M0 ${y(value).toFixed(1)}H${width}" stroke="${COLORS.grid}"/>`);
  const paths = lines.map(({ entry, points }) => {
    const path = points.map(([step, value]) => `${x(step).toFixed(1)} ${y(value).toFixed(1)}`).join('L');
    return `<path d="M${path}" fill="none" stroke="${COLORS[entry.color]}" stroke-linejoin="round" stroke-width="2"${entry.dashed ? ' stroke-dasharray="6 4"' : ''}/>`;
  });
  let left = 0;
  const key = chart.series.length < 2 ? [] : chart.series.map(({ color, dashed, label }) => {
    const item = `<path d="M${left} 32h16" stroke="${COLORS[color]}" stroke-width="2"${dashed ? ' stroke-dasharray="6 4"' : ''}/>${text(label, left + 22, 36)}`;
    // Text can’t be measured here, so this assumes wide letters
    left += 40 + label.length * 7;
    return item;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Line chart: ${escape(chart.title)}" font-family="system-ui, sans-serif" font-size="12" fill="${COLORS.ink}">
${text(chart.title, 0, 14, ' font-size="14" font-weight="600"')}
${[...key, ...grid, ...paths].join('\n')}
${text(limit.toLocaleString('en'), 0, top - 5)}
${text('0', 0, bottom + 16)}
${text(`Step ${last.toLocaleString('en')}`, width, bottom + 16, ' text-anchor="end"')}
</svg>`;
}

export const nameFile = ({ history, settings: { seed } }) => `a-simulation-${seed}-step-${history.at(-1).step}`;

// `values` are the settings at the start of the run, and `changes` those made since
export function createReport({ changes, date, image, url, values, world }) {
  const { deaths, history, totals: counts } = world;
  const first = history[0];
  const final = history.at(-1);
  const milestones = findMilestones(history);
  const reaches = world.summarize();
  const totals = Object.fromEntries(Object.keys(TOTALS).map((key) => [key, counts[key]]));
  const labels = Object.fromEntries(settings.map((setting) => [setting.key, setting]));
  const data = {
    version: VERSION,
    date: date.toISOString(),
    url,
    settings: values,
    changes,
    milestones,
    totals,
    deaths,
    reaches,
    history: history.map((entry) => Object.fromEntries(Object.entries(entry).map(([key, value]) => [key, round(value)])))
  };
  const file = nameFile(world);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>A Simulation: Report for Seed ${values.seed}, Step ${final.step}</title>
<style>${STYLE}</style>
</head>
<body>
<h1>A Simulation: Report</h1>
<p>${formatNumber(final.step)} steps (${describeTime(final.step)}), exported on ${date.toISOString().slice(0, 10)}. <a href="${escape(url)}">Replay this run from the start (same seed and settings).</a></p>
<p>This is a thought experiment, not evidence. The defaults are an estimate of the world today.</p>
<p>Data: <a href="${toDataUrl('text/csv', toCsv(history))}" download="${file}.csv">results per step (CSV)</a>, <a href="${toDataUrl('application/json', JSON.stringify(data))}" download="${file}.json">everything (JSON)</a></p>
${history.length <= final.step ? '<p>As this was a long run, older steps are combined in the data and charts: Counts are averages per step, and all else is as of the last step combined. Milestones are only as precise as that. Totals are exact.</p>\n' : ''}<h2>Milestones</h2>
${toTable(['What happened', 'Step', 'Value'], milestones.map(({ label, step, value }) => [label, formatNumber(step), value === undefined ? '' : formatNumber(value)]))}
<h2>Results</h2>
${toTable(['Measure', 'At the start', `At export (step ${formatNumber(final.step)})`], Object.entries(RESULTS).map(([key, label]) => [label, formatNumber(first[key]), formatNumber(final[key])]))}
${toTable(['Event', 'Total'], Object.entries(TOTALS).map(([key, label]) => [label, formatNumber(totals[key])]))}
${toTable(['Cause of death', 'Total'], Object.entries(causes).map(([key, label]) => [label, formatNumber(deaths[key])]))}
<h3>By Reach of Care, at Export</h3>
${toTable(['Care reaches', 'People', 'Well-being', 'Resources', 'Strain', 'Resentment'], reaches.map(({ name, people, wellbeing, stock, strain, resentment }) => [name, ...[people, wellbeing, stock, strain, resentment].map(formatNumber)]))}
<h2>Charts</h2>
<div class="charts">
${charts.map((chart) => {
    const svg = chartToSvg(chart, history);
    return `<figure>\n${svg}\n<figcaption><a href="${toDataUrl('image/svg+xml', svg)}" download="${file}-${chart.series[0].key}.svg">Download “${escape(chart.title)}” (SVG)</a></figcaption>\n</figure>`;
  }).join('\n')}
</div>
<h2>Map at Export</h2>
<img src="${image}" alt="Map of the world, with land and people">
<h2>Settings at the Start</h2>
${groups.map((group) => `<h3>${escape(group.name.replace('death', 'Death'))}</h3>
${toTable(['Setting', 'Value', 'Default', 'Fear or love'], settings.filter((setting) => setting.group === group.key).map((setting) => [setting.label, describeValue(setting, values[setting.key]), describeValue(setting), leanings[setting.key] ?? '']))}`).join('\n')}
${changes.length ? `<h2>Changes During the Run</h2>
<p>The link applies the settings from the start of the run, and hence doesn’t include these changes.</p>
${toTable(['Setting', 'Step', 'From', 'To'], changes.map(({ from, key, step, to }) => [labels[key].label, formatNumber(step), describeValue(labels[key], from), describeValue(labels[key], to)]))}` : ''}
<footer>
<p>Made with <a href="https://j9t.github.io/a-simulation/">A Simulation</a>. A project by <a href="https://meiert.com/">Jens Oliver Meiert</a>.</p>
</footer>
</body>
</html>`;
}