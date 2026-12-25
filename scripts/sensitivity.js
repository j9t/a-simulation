// Shows how much results depend on assumptions: Each row changes some, and compares worlds that differ only in care and exploitation. For checking the model only: These are results, and don’t belong in the documentation.
import { once } from 'node:events';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { defaults, reaches } from '../site/lib/settings.js';
import { Simulation } from '../site/lib/simulation.js';

const SEEDS = [11, 12, 13, 14, 15, 16, 17, 18];
const STEPS = 600;
const STEPS_AVERAGED = 100;

const only = (key) => Object.fromEntries(reaches.map((reach) => [reach.key, reach.key === key ? 100 : 0]));

const worlds = {
  'No care, exploitation': only('careSelf'),
  'No care, no exploitation': { ...only('careSelf'), exploitation: 0, variation: 0 },
  'Family and friends': only('careFamily'),
  'Everyone': { ...only('careEveryone'), careThinning: 0 }
};

const noRewards = { weightConnection: 0, weightEmpathy: 0 };

const variants = {
  'Defaults': {},
  'Working with and helping others doesn’t add well-being': { weightConnection: 0 },
  'Well-being of others doesn’t matter': { weightEmpathy: 0 },
  'Neither of the two': noRewards,
  'People meet family and friends only by chance': { closeContact: 0 },
  'No cooperation': { cooperation: false },
  'Cooperation requires mutual care': { mutual: true },
  'Being used doesn’t cost well-being': { weightUsed: 0 },
  'Strain reduces work completely': { strainWork: 100 },
  'Strain makes people work more': { strainWork: -25 },
  'People don’t remember being used': { remembering: false },
  'People start equal, are equally able, and wealth has no returns': { abilityVariation: 0, returns: 0, startInequality: 0 },
  'No mutinies': { mutiny: false },
  'Individuals retaliate on their own': { mutinySize: 1 },
  'Being used causes no strain': { psychologicalLoss: 0 },
  'Using others adds well-being (40)': { weightPower: 40 },
  'Having less than others doesn’t matter': { weightComparison: 0 },
  'Having less hurts the same, whether others care or not': { comparisonCare: 0 },
  'Wealth beyond a reserve adds well-being (10)': { weightWealth: 10 },
  'Wealth beyond a reserve adds much well-being (40)': { weightWealth: 40 },
  'Using others adds well-being, care and being used don’t matter': { ...noRewards, weightPower: 40, weightUsed: 0 }
};

function measure([variant, world]) {
  const wellbeing = [];
  let people = 0;
  for (const seed of SEEDS) {
    // Without mutation, so that worlds keep their circles of care
    const simulation = new Simulation({ ...defaults, mutation: 0, ...worlds[world], ...variants[variant], seed });
    for (let i = 0; i < STEPS; i++) simulation.step();
    const { history } = simulation;
    wellbeing.push(history.slice(-STEPS_AVERAGED).reduce((sum, entry) => sum + entry.wellbeing, 0) / STEPS_AVERAGED);
    people += history.at(-1).people / SEEDS.length;
  }
  const mean = wellbeing.reduce((a, b) => a + b, 0) / SEEDS.length;
  const variance = wellbeing.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (SEEDS.length - 1);
  return `${mean.toFixed(1)} ± ${Math.sqrt(variance / SEEDS.length).toFixed(1)} (${people.toFixed(0)})`;
}

if (isMainThread) {
  const jobs = Object.keys(variants).flatMap((variant) => Object.keys(worlds).map((world) => [variant, world]));
  const results = new Map();
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, async () => {
    const worker = new Worker(new URL(import.meta.url));
    while (queue.length) {
      const job = queue.shift();
      worker.postMessage(job);
      const [result] = await once(worker, 'message');
      results.set(job.join(), result);
    }
    await worker.terminate();
  }));
  console.log([
    `| Assumption changed | ${Object.keys(worlds).join(' | ')} |`,
    `| --- |${' --- |'.repeat(Object.keys(worlds).length)}`,
    ...Object.keys(variants).map((variant) => `| ${variant} | ${Object.keys(worlds).map((world) => results.get([variant, world].join())).join(' | ')} |`)
  ].join('\n'));
} else {
  parentPort.on('message', (job) => parentPort.postMessage(measure(job)));
}