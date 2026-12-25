import { describe, test } from 'node:test';
import assert from 'node:assert';
import { findMilestones } from '../site/lib/report.js';
import { defaults } from '../site/lib/settings.js';
import { HISTORY_MAX, Simulation } from '../site/lib/simulation.js';
import { run } from './helpers/run.js';

const careNone = { careSelf: 0, careFamily: 0, careRegion: 0, careNation: 0, careContinent: 0, careEveryone: 0 };

function total(simulation, key) {
  return simulation.history.reduce((sum, entry) => sum + entry[key], 0);
}

// Two people next to each other, who meet every step but don’t move or have ties, on land without resources
function pair(values, first = {}, second = {}) {
  const simulation = new Simulation({ ...defaults, abilityVariation: 0, births: false, hungerLimit: 10, reserve: 20, returns: 0, risingWants: 0, contactRate: 100, distantContact: 0, fill: 0, movement: false, population: 2, regrowth: 0, ties: 0, ...values });
  const [a, b] = simulation.people;
  simulation.place(a, 1, 1);
  simulation.place(b, 2, 1);
  Object.assign(a, { exploitation: 0, hoarding: 0, homeX: 1, homeY: 1, reach: 0 }, first);
  Object.assign(b, { exploitation: 0, hoarding: 0, homeX: 2, homeY: 1, reach: 0 }, second);
  return { a, b, simulation };
}

describe('Simulation', () => {
  test('Produces the same run from the same settings', () => {
    assert.deepStrictEqual(run({}, 150).history, run({}, 150).history);
    assert.notDeepStrictEqual(run({}, 50).history, run({ seed: 2 }, 50).history);
  });

  test('Neither creates nor loses resources beyond growth and consumption', () => {
    for (const values of [{}, { inheritance: false }, { depletion: 0, exploitation: 100 }]) {
      const simulation = new Simulation({ ...defaults, ...values });
      const before = simulation.totalResources();
      for (let i = 0; i < 500; i++) simulation.step();
      const expected = before + simulation.grown - simulation.consumed;
      assert.ok(Math.abs(simulation.totalResources() - expected) < 1e-4);
      assert.ok(simulation.people.every(({ stock }) => stock >= 0));
      assert.ok(simulation.land.every((stock) => stock >= 0));
    }
  });

  test('Keeps one person per cell, and ties only among the living', () => {
    const { ids, people, size, cells } = run({}, 400);
    assert.strictEqual(new Set(people.map(({ x, y }) => y * size + x)).size, people.length);
    for (const person of people) {
      assert.strictEqual(cells[person.y * size + person.x], person);
      for (const id of person.ties) assert.ok(ids.has(id));
    }
  });
});

describe('History', () => {
  test('Stays limited in long runs, without losing events, the start, or recent steps', () => {
    const steps = HISTORY_MAX + 500;
    const { history, totals } = run({ births: false, deathAge: false, population: 20, size: 24 }, steps);
    assert.ok(history.length < HISTORY_MAX);
    assert.strictEqual(history[0].step, 0);
    assert.deepStrictEqual(history.slice(-1000).map(({ step }) => step), Array.from({ length: 1000 }, (_, i) => steps - 999 + i));
    assert.ok(totals.cooperated > 0);
    for (const [key, sum] of Object.entries(totals)) {
      const covered = history.reduce((result, entry, i) => result + entry[key] * (i ? entry.step - history[i - 1].step : 1), 0);
      assert.ok(Math.abs(covered - sum) < 1e-6, key);
    }
  });

  test('Keeps milestones exact, even if they fall on steps that are combined later', () => {
    const simulation = new Simulation({ ...defaults, population: 100, size: 24 });
    const { people } = simulation;
    const complete = [...simulation.history];
    for (let i = 1; i <= HISTORY_MAX * 2; i++) {
      simulation.time = i;
      simulation.people = i === 501 ? people.slice(0, 40) : people;
      simulation.counts = { avoided: 0, born: 0, cooperated: 0, died: 0, exploited: 0, mutinies: Number(i === 701 || i === 15001), shared: 0 };
      for (const person of people) person.wellbeing = i === 901 ? 90 : 50;
      simulation.record();
      complete.push(simulation.history.at(-1));
    }
    assert.ok(simulation.history.length < HISTORY_MAX);
    const milestones = findMilestones(simulation.remember());
    assert.deepStrictEqual(milestones, findMilestones(complete));
    for (const [label, step] of [['Population halved', 501], ['First mutiny', 701], ['Highest average well-being', 901]]) assert.strictEqual(milestones.find((milestone) => milestone.label === label)?.step, step, label);
  });
});

describe('Border', () => {
  test('Lies exactly where belonging changes, for all sizes and divisions', () => {
    for (const size of [24, 48, 56, 96]) {
      for (const continents of [1, 2, 3, 4]) {
        const simulation = new Simulation({ ...defaults, continents, population: 2, size, ties: 0 });
        const [a, b] = simulation.people;
        const borders = new Map(simulation.borders().map(({ at, isContinent }) => [at, isContinent]));
        assert.strictEqual(borders.size, continents * 2 - 1);
        for (let x = 1; x < size; x++) {
          Object.assign(a, { homeX: x - 1, homeY: 0 });
          Object.assign(b, { homeX: x, homeY: 0 });
          const distance = simulation.distance(a, b);
          assert.strictEqual(borders.get(x), distance < 4 ? undefined : distance === 5, `Size ${size}, ${continents} continents, column ${x}`);
        }
      }
    }
  });
});

describe('Care reach', () => {
  test('Widens from oneself to everyone', () => {
    const { a, b, simulation } = pair({});
    const last = simulation.size - 1;
    const levels = [[2, 1, 2], [simulation.size / 8, 1, 3], [simulation.size / 4, 1, 4], [last, last, 5]];
    for (const [homeX, homeY, level] of levels) {
      Object.assign(b, { homeX, homeY });
      assert.strictEqual(simulation.distance(a, b), level);
    }
    a.ties.add(b.id);
    assert.strictEqual(simulation.distance(a, b), 1);
  });

  test('Rules out exploitation when it includes everyone', () => {
    const simulation = run({ ...careNone, careEveryone: 100, exploitation: 100, mutation: 0 }, 200);
    assert.strictEqual(total(simulation, 'exploited'), 0);
    assert.ok(total(simulation, 'shared') + total(simulation, 'cooperated') > 0);
  });

  test('Rules out sharing and cooperation when it includes no one', () => {
    const simulation = run({ ...careNone, careSelf: 100, exploitation: 100, mutation: 0 }, 200);
    assert.strictEqual(total(simulation, 'shared') + total(simulation, 'cooperated'), 0);
    assert.ok(total(simulation, 'exploited') > 0);
  });

  test('Thins out with distance if set to', () => {
    const { a, b, simulation } = pair({ careThinning: 100 }, { reach: 5 }, { homeX: 47, homeY: 47 });
    assert.strictEqual(simulation.care(a, b), 0);
    simulation.settings.careThinning = 0;
    assert.strictEqual(simulation.care(a, b), 1);
  });
});

describe('Contact', () => {
  test('Includes family and friends anywhere, to the set extent', () => {
    for (const [closeContact, expected] of [[100, 1], [0, 0]]) {
      const { a, b, simulation } = pair({ closeContact }, { reach: 1, stock: 100 }, { stock: 2 });
      simulation.place(b, 40, 40);
      simulation.tie(a, b);
      simulation.step();
      assert.strictEqual(simulation.history.at(-1).shared, expected);
    }
  });

  test('Falls back to people nearby without family and friends', () => {
    const { simulation } = pair({ closeContact: 100 }, { reach: 5, stock: 100 }, { stock: 2 });
    simulation.step();
    assert.strictEqual(simulation.history.at(-1).shared, 1);
  });
});

describe('Exploitation', () => {
  test('Moves resources and strains the person used', () => {
    const { a, b, simulation } = pair({}, { exploitation: 1, stock: 5 }, { stock: 9 });
    simulation.step();
    assert.ok(a.stock > 5 - defaults.need && b.stock < 9 - defaults.need);
    assert.ok(b.strain > 0 && b.reasons.used < 0);
    assert.strictEqual(a.strain, 0);
  });

  test('Has economic and psychological effects that work independently', () => {
    const economic = pair({ economicLoss: 100, psychologicalLoss: 0 }, { exploitation: 1, stock: 5 }, { stock: 9 });
    economic.simulation.step();
    assert.ok(economic.b.stock < 9 - defaults.need && economic.b.strain === 0);
    const psychological = pair({ economicLoss: 0, psychologicalLoss: 50 }, { exploitation: 1, stock: 5 }, { stock: 9 });
    psychological.simulation.step();
    assert.ok(psychological.b.stock === 9 - defaults.need && psychological.b.strain > 0);
  });

  test('Requires more wealth only if set to', () => {
    for (const [powerRule, expected] of [[true, 0], [false, 1]]) {
      const { simulation } = pair({ powerRule }, { exploitation: 1, stock: 5 }, { stock: 9 });
      simulation.step();
      assert.strictEqual(simulation.history.at(-1).exploited, expected);
    }
  });
});

describe('Strain', () => {
  test('Lowers or raises work by the set extent', () => {
    for (const [strainWork, expected] of [[100, 0.5], [0, 1], [-50, 1.25]]) {
      const { a, simulation } = pair({ strainWork }, { strain: 0.5 });
      assert.strictEqual(simulation.workload(a), defaults.gathering * expected);
    }
  });
});

describe('Resentment', () => {
  test('Follows being used, fades, and ends with the other person', () => {
    const { a, b, simulation } = pair({ forgiving: 10, mutiny: false, resentment: 50 }, { exploitation: 1, stock: 5 }, { stock: 50 });
    simulation.step();
    const first = b.grudges.get(a.id);
    assert.ok(first > 0.4 && b.reasons.resentment < 0 && !a.grudges.size);
    a.exploitation = 0;
    simulation.step();
    assert.ok(b.grudges.get(a.id) < first);
    simulation.die(a, 'age');
    simulation.step();
    assert.strictEqual(b.grudges.size, 0);
  });

  test('Doesn’t exist if people don’t remember', () => {
    const { b, simulation } = pair({ remembering: false }, { exploitation: 1, stock: 5 }, { stock: 50 });
    simulation.step();
    assert.strictEqual(b.grudges.size, 0);
  });

  test('Lets people avoid those who used them', () => {
    for (const [avoidance, exploited, avoided] of [[100, 0, 1], [0, 1, 0]]) {
      const { a, b, simulation } = pair({ avoidance, mutiny: false }, { exploitation: 1, stock: 5 }, { stock: 50 });
      b.grudges.set(a.id, 1);
      simulation.step();
      const entry = simulation.history.at(-1);
      assert.strictEqual(entry.exploited, exploited);
      assert.strictEqual(entry.avoided > 0, avoided > 0);
    }
  });
});

describe('Inequality', () => {
  test('Exists at the start only if set to, without changing the total much', () => {
    const [equal, unequal] = [0, 100].map((startInequality) => new Simulation({ ...defaults, population: 1000, startInequality }));
    assert.ok(equal.history[0].inequality < 0.01);
    assert.ok(unequal.history[0].inequality > 50);
    assert.ok(Math.abs(unequal.history[0].held / equal.history[0].held - 1) < 0.15);
  });

  test('Follows from ability and wealth if set to', () => {
    const { a, b, simulation } = pair({ returns: 5 }, { ability: 1.5, stock: 0 }, { stock: 100 });
    assert.strictEqual(simulation.workload(a), defaults.gathering * 1.5);
    assert.ok(simulation.workload(b) > defaults.gathering);
    simulation.settings.returns = 0;
    assert.strictEqual(simulation.workload(b), defaults.gathering);
  });

  test('Raises wants only for those who hoard, and only if set to', () => {
    const { a, b, simulation } = pair({ risingWants: 100 }, { hoarding: 1, stock: 500 }, { stock: 500 });
    assert.ok(simulation.goal(a) > 500);
    assert.ok(simulation.goal(b) < 500);
    simulation.settings.risingWants = 0;
    assert.ok(simulation.goal(a) < 500);
  });
});

describe('Mutiny', () => {
  const values = { avoidance: 100, contactRate: 0, mutinyDeterrence: 50, mutinyLoss: 50, mutinySize: 1, mutinyStrain: 10 };

  test('Takes resources, strains, and deters if it succeeds', () => {
    const { a, b, simulation } = pair({ ...values, mutinySuccess: 100 }, { exploitation: 1, stock: 100 }, { stock: 50 });
    b.grudges.set(a.id, 1);
    simulation.step();
    assert.strictEqual(a.stock, 50 - defaults.need);
    assert.strictEqual(b.stock, 100 - defaults.need);
    assert.strictEqual(a.exploitation, 0.5);
    assert.ok(b.strain > 0);
    assert.strictEqual(b.grudges.size, 0);
    assert.strictEqual(simulation.history.at(-1).mutinies, 1);
  });

  test('Only costs those who revolt if it fails', () => {
    const { a, b, simulation } = pair({ ...values, mutinySuccess: 0 }, { exploitation: 1, stock: 100 }, { stock: 50 });
    b.grudges.set(a.id, 1);
    simulation.step();
    assert.strictEqual(a.stock, 100 - defaults.need);
    assert.strictEqual(a.exploitation, 1);
    assert.ok(b.strain > 0);
  });

  test('Needs enough people with enough resentment nearby', () => {
    for (const change of [{ mutinySize: 2 }, { mutinyAt: 100 }, { contactRange: 1 }, { mutiny: false }]) {
      const { a, b, simulation } = pair({ ...values, ...change }, { exploitation: 1, stock: 100 }, { stock: 50 });
      if (change.contactRange) simulation.place(b, 5, 5);
      b.grudges.set(a.id, 0.9);
      simulation.step();
      assert.strictEqual(simulation.history.at(-1).mutinies, 0, JSON.stringify(change));
    }
  });
});

describe('Exploitation without want', () => {
  test('Happens only if set to', () => {
    for (const [exploitWant, expected] of [[true, 0], [false, 1]]) {
      const { simulation } = pair({ exploitWant }, { exploitation: 1, stock: 500 }, { stock: 9 });
      simulation.step();
      assert.strictEqual(simulation.history.at(-1).exploited, expected);
    }
  });
});

describe('Cooperation', () => {
  test('Requires care on both sides only if set to', () => {
    for (const [mutual, expected] of [[true, 0], [false, 1]]) {
      const { simulation } = pair({ fill: 100, gathering: 1, mutual }, { reach: 5, stock: 5 }, { stock: 9 });
      simulation.step();
      assert.strictEqual(simulation.history.at(-1).cooperated, expected);
    }
  });
});

describe('Well-being', () => {
  test('Grows with wealth beyond a reserve only if set to', () => {
    for (const [weightWealth, check] of [[0, (value) => value === 0], [40, (value) => value > 0]]) {
      const { a, simulation } = pair({ weightWealth }, { stock: 100 }, { stock: 9 });
      simulation.step();
      assert.ok(check(a.reasons.wealth));
    }
  });
});

describe('Worst-off tenth', () => {
  test('Averages the people with the lowest well-being', () => {
    const simulation = new Simulation({ ...defaults, population: 20 });
    simulation.people.forEach((person, i) => {
      person.wellbeing = i < 2 ? 10 + i * 10 : 90;
    });
    simulation.record();
    assert.strictEqual(simulation.history.at(-1).worstOff, 15);
    simulation.people.length = 0;
    simulation.record();
    assert.strictEqual(simulation.history.at(-1).worstOff, 0);
  });
});

describe('Comparison', () => {
  const values = { contactRate: 0, need: 0.1, weightComparison: 20 };
  const compare = (stock, change = {}, other = {}) => {
    const { a, simulation } = pair({ ...values, ...change }, { stock: 50 }, { stock, ...other });
    simulation.step();
    return -a.reasons.comparison;
  };

  test('Hurts more the larger the gap is, and not without one', () => {
    assert.strictEqual(compare(40), 0);
    assert.strictEqual(compare(50), 0);
    assert.ok(compare(55) > 0 && compare(55) < compare(500));
    assert.ok(compare(500) < values.weightComparison);
  });

  test('Hurts less if those who have more care, to the set extent', () => {
    const [none, half, full] = [0, 50, 100].map((comparisonCare) => compare(500, { careThinning: 0, comparisonCare }, { reach: 5 }));
    assert.strictEqual(none, compare(500, { comparisonCare: 100 }));
    assert.ok(Math.abs(half - none / 2) < 1e-9);
    assert.strictEqual(full, 0);
  });
});

describe('Sharing', () => {
  test('Moves surplus to those in need, less so for hoarders', () => {
    const received = [0, 1].map((hoarding) => {
      const { b, simulation } = pair({}, { hoarding, reach: 5, stock: 100 }, { stock: 2 });
      simulation.step();
      return b.stock - (2 - defaults.need);
    });
    assert.ok(received[0] > 0);
    assert.strictEqual(received[1], 0);
  });
});

describe('Life', () => {
  test('Ends only through causes that are on', () => {
    const immortal = { births: false, deathAge: false, deathHunger: false };
    assert.strictEqual(run({ ...immortal, regrowth: 0 }, 600).people.length, defaults.population);
    const starved = run({ births: false, deathAge: false, growth: 0, regrowth: 0, startInequality: 0, startStock: 15 }, 600);
    assert.strictEqual(starved.people.length, 0);
    assert.strictEqual(starved.deaths.hunger, defaults.population);
    assert.strictEqual(starved.deaths.age, 0);
  });

  test('Begins only if births are on', () => {
    assert.strictEqual(total(run({ births: false }, 300), 'born'), 0);
    assert.ok(total(run({}, 300), 'born') > 0);
  });

  test('Begins only while parents are fertile', () => {
    for (const [age, expected] of [[100, 1], [300, 0]]) {
      const { simulation } = pair({ birthCaution: 0, birthRate: 100, births: true, fertileUntil: 200 }, { age, stock: 500 }, { age: 0 });
      simulation.step();
      assert.strictEqual(simulation.history.at(-1).born, expected);
    }
  });

  test('Makes fertile people save for a child only if set to', () => {
    for (const [values, age, expected] of [[{}, 100, defaults.birthCost + defaults.need], [{}, 0, 0], [{}, 300, 0], [{ birthSaving: false }, 100, 0], [{ births: false }, 100, 0]]) {
      const { a, simulation } = pair({ births: true, ...values }, { age });
      assert.strictEqual(simulation.goal(a) - simulation.reserve(), expected, JSON.stringify({ values, age }));
    }
  });

  test('Lets people who save for a child afford one after using up what they need', () => {
    const { a, simulation } = pair({ births: true }, { age: 100 });
    a.stock = simulation.goal(a);
    simulation.consume(a);
    assert.ok(a.stock >= simulation.reserve() + simulation.settings.birthCost);
  });

  test('Begins with childhood, in which people work only if set to', () => {
    for (const [workAge, expected] of [[0, true], [50, false]]) {
      const { a, simulation } = pair({ workAge }, { age: 10 });
      assert.strictEqual(simulation.workload(a) > 0, expected);
    }
  });

  test('Ends at the set thresholds and risk', () => {
    const { a, simulation } = pair({ deathRisk: 100, deathStrain: true, deathStrainAt: 50, recovery: 0 }, { stock: 50, strain: 0.4 }, { stock: 50 });
    simulation.step();
    assert.strictEqual(simulation.deaths.strain, 0);
    a.strain = 0.6;
    simulation.step();
    assert.strictEqual(simulation.deaths.strain, 1);
  });

  test('Ties children to their parents and passes on dials', () => {
    const simulation = run({ mutation: 0 }, 1);
    const [parent] = simulation.people;
    Object.assign(parent, { age: defaults.adulthood, reach: 4, stock: 200 });
    const child = simulation.giveBirth(parent);
    assert.ok(child.ties.has(parent.id) && parent.ties.has(child.id));
    assert.strictEqual(child.reach, 4);
    assert.strictEqual(child.stock, defaults.birthCost);
    assert.strictEqual(parent.stock, 200 - defaults.birthCost);
  });

  test('Ties children to siblings and their grandparent, but not to friends of the family', () => {
    const { a, b: friend, simulation } = pair({}, { stock: 500 }, { stock: 500 });
    simulation.tie(a, friend);
    simulation.step();
    const child = simulation.giveBirth(a);
    const sibling = simulation.giveBirth(a);
    child.stock = 500;
    const grandchild = simulation.giveBirth(child);
    assert.deepStrictEqual(sibling.ties, new Set([a.id, child.id]));
    assert.deepStrictEqual(grandchild.ties, new Set([child.id, a.id]));
    assert.ok(child.ties.has(sibling.id) && a.ties.has(grandchild.id));
  });
});

describe('Copying', () => {
  test('Spreads the dials of better-off or richer people, if on', () => {
    for (const [copying, expected] of [['off', 0], ['better', 5], ['richer', 5]]) {
      const { a, simulation } = pair({ copying, copyRate: 100 }, { wellbeing: 10, stock: 5 }, { wellbeing: 90, reach: 5, stock: 50 });
      simulation.step();
      assert.strictEqual(a.reach, expected, copying);
    }
  });
});