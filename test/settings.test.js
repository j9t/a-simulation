import { describe, test } from 'node:test';
import assert from 'node:assert';
import { defaults, describeTime, fromHash, isActive, leanings, presets, sanitize, settings, toHash, VERSION } from '../site/lib/settings.js';

describe('Settings', () => {
  test('Have unique keys and valid defaults', () => {
    assert.strictEqual(new Set(settings.map(({ key }) => key)).size, settings.length);
    assert.deepStrictEqual(sanitize(defaults), defaults);
  });

  test('Depend only on settings that exist', () => {
    for (const { key, requires } of settings) {
      if (requires) assert.ok(requires in defaults, `${key} requires unknown ${requires}`);
    }
  });

  test('Are inactive while the rule they depend on is off', () => {
    const lifespan = settings.find(({ key }) => key === 'lifespan');
    assert.strictEqual(isActive(lifespan, defaults), true);
    assert.strictEqual(isActive(lifespan, { ...defaults, deathAge: false }), false);
    const size = settings.find(({ key }) => key === 'mutinySize');
    assert.strictEqual(isActive(size, defaults), true);
    assert.strictEqual(isActive(size, { ...defaults, remembering: false }), false);
  });
});

describe('Leanings', () => {
  test('Belong to settings that exist, and are fear, love, or either', () => {
    for (const [key, leaning] of Object.entries(leanings)) {
      assert.ok(key in defaults, key);
      assert.match(leaning, /^(Fear|Love|Fear or love)$/, key);
    }
  });
});

describe('Presets', () => {
  test('Contain only known keys and values in range', () => {
    for (const { name, values } of presets) {
      for (const key of Object.keys(values)) assert.ok(key in defaults, `${name}: ${key}`);
      assert.deepStrictEqual(sanitize({ ...defaults, ...values }), { ...defaults, ...values }, name);
    }
  });
});

describe('Links', () => {
  test('Survive a round trip for every setting', () => {
    const changed = {};
    for (const setting of settings) {
      if (setting.type === 'boolean') changed[setting.key] = !setting.value;
      else if (setting.type === 'choice') changed[setting.key] = setting.options.at(-1).value;
      else changed[setting.key] = setting.value === setting.max ? setting.min : setting.max;
    }
    assert.deepStrictEqual(fromHash(toHash(changed)).values, changed);
  });

  test('Contain only the version, the seed, and what differs from the defaults', () => {
    assert.strictEqual(toHash(defaults), `v=${VERSION}&seed=${defaults.seed}`);
    assert.strictEqual(toHash({ ...defaults, births: false }), `v=${VERSION}&seed=${defaults.seed}&births=0`);
  });

  test('Contain every setting if complete, so that they don’t depend on defaults', () => {
    const parameters = new URLSearchParams(toHash(defaults, { isComplete: true }));
    for (const { key } of settings) assert.ok(parameters.has(key), key);
    assert.deepStrictEqual(fromHash(parameters.toString()), { values: defaults, version: VERSION });
  });

  test('Ignore unknown, malformed, and out-of-range values', () => {
    const { values } = fromHash('#population=999999&need=abc&births=maybe&copying=nonsense&evil=1&hoarding=');
    assert.deepStrictEqual(values, { ...defaults, population: settings.find(({ key }) => key === 'population').max });
  });

  test('Report the version they were made with', () => {
    assert.strictEqual(fromHash('#v=99').version, 99);
    assert.strictEqual(fromHash('').version, VERSION);
  });
});

describe('Time', () => {
  test('Turns steps into rough years', () => {
    assert.deepStrictEqual([0, 4, 5, 90, 6000].map(describeTime), ['less than a year', 'less than a year', 'about 1 year', 'about 18 years', 'about 1,200 years']);
  });
});