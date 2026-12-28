import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import assert from 'node:assert';
import { compareUse, countChildren, countReturns, countWealth, updateReadme as updateAssumptions } from '../scripts/assumptions.js';
import { updateReadme as updateCalibration } from '../scripts/calibration.js';
import { defaults, presets } from '../site/lib/settings.js';

describe('README', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

  test('Documents the assumptions behind all current settings', () => {
    assert.ok(updateAssumptions(readme) === readme, 'Outdated: Run `npm run assumptions`');
  });

  test('Rests the birth settings on the figures it cites', () => {
    const children = countChildren(defaults);
    assert.ok(Math.abs(children - 2.25) < 0.1, `${children} children for every two people`);
    const drop = 1 - countChildren({ ...defaults, fill: 0 }) / children;
    assert.ok(Math.abs(drop - 0.37) < 0.02, `births fall by ${drop}`);
  });

  test('Rests the wealth settings on the figures it cites', () => {
    const years = countWealth(defaults);
    assert.ok(Math.abs(years - 6) < 0.5, `${years} years of gathering`);
    const returns = countReturns(defaults);
    assert.ok(returns > 2.5 && returns < 7, `${returns}% per year`);
  });

  test('States how much children differ from their parents by default', () => {
    assert.ok(readme.includes(`is 1% (instead of ${defaults.mutation}%)`));
  });

  test('States how scarce land is in “Scarcity”', () => {
    const { values } = presets.find(({ key }) => key === 'scarcity');
    assert.ok(readme.includes(`In “Scarcity,” people need about ${compareUse({ ...defaults, ...values })}% of what the land can regrow at the start, compared with about ${compareUse(defaults)}% in the world today`));
  });

  test('Compares belongings at the start with the world', () => {
    assert.ok(updateCalibration(readme) === readme, 'Outdated: Run `npm run calibration`');
  });
});