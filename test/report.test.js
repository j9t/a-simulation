import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import assert from 'node:assert';
import { charts } from '../site/lib/charts.js';
import { COLORS, chartToSvg, createReport, findMilestones, toCsv } from '../site/lib/report.js';
import { defaults, settings } from '../site/lib/settings.js';
import { run } from './helpers/run.js';

const entry = (step, values) => ({ step, people: 100, wellbeing: 50, inequality: 50, land: 100, mutinies: 0, ...values });
const find = (history) => Object.fromEntries(findMilestones(history).map(({ label, step }) => [label, step]));

describe('Milestones', () => {
  test('Tell when things first happened, and when they peaked', () => {
    const milestones = find([entry(0), entry(1, { people: 200, wellbeing: 70 }), entry(2, { mutinies: 1, people: 210 }), entry(3, { mutinies: 2, people: 50, wellbeing: 20 })]);
    assert.strictEqual(milestones['First mutiny'], 2);
    assert.strictEqual(milestones['Population doubled'], 1);
    assert.strictEqual(milestones['Population halved'], 3);
    assert.strictEqual(milestones['Largest population'], 2);
    assert.strictEqual(milestones['Highest average well-being'], 1);
    assert.strictEqual(milestones['Lowest average well-being'], 3);
  });

  test('Leave out what didn’t happen', () => {
    const milestones = find([entry(0), entry(1)]);
    for (const label of ['First mutiny', 'Population doubled', 'Population halved', 'Everyone had died']) assert.ok(!(label in milestones), label);
  });

  test('Don’t count the well-being of no one', () => {
    const milestones = find([entry(0), entry(1, { wellbeing: 30 }), entry(2, { people: 0, wellbeing: 0 })]);
    assert.strictEqual(milestones['Everyone had died'], 2);
    assert.strictEqual(milestones['Lowest average well-being'], 1);
  });
});

describe('Data', () => {
  test('Tells how many steps each row covers', () => {
    assert.strictEqual(toCsv([{ step: 0, died: 0 }, { step: 4, died: 0.5 }, { step: 5, died: 1 }]), 'step,steps,died\n0,0,0\n4,4,0.5\n5,1,1');
  });
});

describe('Report', () => {
  const world = run({}, 60);
  const report = (changes = []) => createReport({ changes, date: new Date(0), image: 'data:image/png;base64,AAAA', url: 'https://example.com/#v=1&seed=1', values: defaults, world });
  const decode = (html, type) => decodeURIComponent(html.match(new RegExp(`href="data:${type};charset=utf-8,([^"]*)"`))[1]);

  test('Contains all settings, charts, and the map', () => {
    const html = report();
    for (const { label } of settings) assert.ok(html.includes(`>${label}<`), label);
    assert.strictEqual(html.match(/<svg /g).length, charts.length);
    assert.match(html, /<img src="data:image\/png/);
  });

  test('Marks settings that come down to fear or love', () => {
    const html = report();
    assert.match(html, /<th scope="row">Generosity<\/th><td>50%<\/td><td>50%<\/td><td>Love<\/td>/);
    assert.match(html, /<th scope="row">Regrowth<\/th><td>2\.5%<\/td><td>2\.5%<\/td><td><\/td>/);
  });

  test('Contains the complete data', () => {
    const html = report();
    assert.strictEqual(decode(html, 'text/csv'), toCsv(world.history));
    const data = JSON.parse(decode(html, 'application/json'));
    assert.deepStrictEqual(data.settings, defaults);
    assert.strictEqual(data.history.length, 61);
    assert.deepStrictEqual(data.milestones, findMilestones(world.history));
  });

  test('Names the step of the export, in the report and in its files', () => {
    const html = report();
    assert.match(html, /At export \(step 60\)/);
    for (const [, name] of html.matchAll(/download="([^"]+)"/g)) assert.match(name, /^a-simulation-1-step-60[.-]/);
  });

  test('Tells when older steps are averages, and keeps exact totals', () => {
    assert.doesNotMatch(report(), /older steps are combined/);
    const history = world.history.filter(({ step }) => step === 0 || step > 20);
    const html = createReport({ changes: [], date: new Date(0), image: '', url: '', values: defaults, world: Object.assign(Object.create(world), { history }) });
    assert.match(html, /older steps are combined/);
    assert.deepStrictEqual(JSON.parse(decode(html, 'application/json')).history.slice(0, 3).map(({ steps }) => steps), [0, 21, 1]);
    assert.deepStrictEqual(JSON.parse(decode(html, 'application/json')).totals, JSON.parse(decode(report(), 'application/json')).totals);
  });

  test('Works on its own, without scripts and external files', () => {
    assert.doesNotMatch(report(), /<script|<link|src="(?!data:)|url\(/);
  });

  test('Lists changes during the run, as the link alone doesn’t reproduce it then', () => {
    assert.doesNotMatch(report(), /Changes During the Run/);
    assert.match(report([{ key: 'regrowth', from: 4, step: 20, to: 8 }]), /Changes During the Run[^]*Regrowth[^]*4%[^]*8%/);
  });

  test('Draws finite charts, even right after the start', () => {
    for (const { history } of [world, run({}, 0)]) {
      for (const chart of charts) assert.doesNotMatch(chartToSvg(chart, history), /NaN|Infinity|undefined/);
    }
  });

  test('Uses the colors of the page', () => {
    const css = readFileSync(new URL('../site/default.css', import.meta.url), 'utf8');
    for (const [name, color] of Object.entries(COLORS)) assert.ok(css.includes(`--chart-${name}: ${color};`), name);
  });
});