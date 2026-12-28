// Increase when changes to the model or its defaults alter what existing links show
export const VERSION = 6;

export const reaches = [
  { key: 'careSelf', name: 'No one else' },
  { key: 'careFamily', name: 'Family and friends' },
  { key: 'careRegion', name: 'Region' },
  { key: 'careNation', name: 'Nation' },
  { key: 'careContinent', name: 'Continent' },
  { key: 'careEveryone', name: 'Everyone' }
];

export const groups = [
  { key: 'essentials', name: 'Essentials' },
  { key: 'care', name: 'Care', description: 'How far do people’s circles of care reach? These set how many people belong to each group, relative to the others.' },
  { key: 'land', name: 'Land' },
  { key: 'people', name: 'People' },
  { key: 'relations', name: 'Relations' },
  { key: 'consequences', name: 'Consequences', description: 'What being used leads to, beyond strain.' },
  { key: 'wellbeing', name: 'Well-being', description: 'Well-being runs from 0 to 100. These weights are assumptions, and decide what counts as doing well. Change them to test your conclusions.' },
  { key: 'life', name: 'Life and death' },
  { key: 'change', name: 'Change' }
];

function number(group, key, label, value, min, max, step, unit, description, extra) {
  return { group, key, label, value, min, max, step, unit, description, type: 'number', ...extra };
}

function toggle(group, key, label, value, description, extra) {
  return { group, key, label, value, description, type: 'boolean', ...extra };
}

function choice(group, key, label, value, options, description, extra) {
  return { group, key, label, value, options, description, type: 'choice', ...extra };
}

// `starts` marks settings that shape how a run begins, and that hence need a restart
const starts = { starts: true };

export const settings = [
  number('essentials', 'population', 'People at the start', 300, 2, 1000, 1, '', 'How many people the simulation begins with.', starts),
  number('essentials', 'exploitation', 'Readiness to exploit', 30, 0, 100, 1, '%', 'How readily people, on average, use those they don’t care about. How often that happens also depends on how far they care, whom they meet, and what they want.', starts),
  number('essentials', 'hoarding', 'Saving and hoarding', 30, 0, 100, 1, '%', 'How much people, on average, want to keep beyond a sensible reserve, from nothing (0%) through savings to a complete hoard (100%).', starts),
  number('essentials', 'regrowth', 'Regrowth', 2.5, 0, 20, 0.5, '%', 'How much of its limit the land can regrow per step.'),
  number('essentials', 'growth', 'Growth of the limit', 5, 0, 50, 1, '%', 'How much the limit of regrowth rises every 100 steps, compared with the start.'),
  number('essentials', 'seed', 'Seed', 1, 1, 999999, 1, '', 'The number all chance derives from. The same seed and settings always lead to the same run.', { ...starts, field: true }),

  number('care', 'careSelf', 'No one else', 10, 0, 100, 1, '', 'Care only about themselves.', starts),
  number('care', 'careFamily', 'Family and friends', 25, 0, 100, 1, '', 'Care about the people they have ties with, wherever they are.', starts),
  number('care', 'careRegion', 'Region', 5, 0, 100, 1, '', 'Also care about everyone from their region.', starts),
  number('care', 'careNation', 'Nation', 35, 0, 100, 1, '', 'Also care about everyone from their nation.', starts),
  number('care', 'careContinent', 'Continent', 5, 0, 100, 1, '', 'Also care about everyone from their continent.', starts),
  number('care', 'careEveryone', 'Everyone', 20, 0, 100, 1, '', 'Care about every person.', starts),
  number('care', 'careThinning', 'Thinning of care', 25, 0, 100, 1, '%', 'How much weaker care gets with distance. At 0%, people treat strangers they care about like family.'),
  choice('care', 'belonging', 'Where people belong', 'birthplace', [{ value: 'birthplace', name: 'Where they were born' }, { value: 'location', name: 'Where they are' }], 'What decides someone’s region, nation, and continent.'),
  number('care', 'continents', 'Continents per side', 2, 1, 4, 1, '', 'How the world is divided: 2 means 2 by 2 continents. Each continent has 4 nations, and each nation has 4 regions.'),
  number('care', 'ties', 'Family and friends per person', 4, 0, 12, 1, '', 'How many ties people have on average at the start. Later ties come from births: Children are tied to their parent, siblings, and grandparent.', starts),
  number('care', 'friendRange', 'Closeness of friends', 6, 1, 20, 1, ' cells', 'How far apart family and friends are, at most, at the start.', starts),

  number('land', 'size', 'Grid size', 48, 24, 96, 8, ' cells', 'Cells per side. Each cell holds resources and at most one person.', starts),
  number('land', 'capacity', 'Resource limit', 10, 1, 50, 1, ' per cell', 'Up to how much a cell regrows at the start, on average.', starts),
  number('land', 'fill', 'Resources at the start', 60, 0, 100, 1, '%', 'How full the land is when the simulation begins.', starts),
  number('land', 'unevenness', 'Unevenness', 60, 0, 100, 1, '%', 'How much some places are richer than others.', starts),
  number('land', 'depletion', 'Harm from overuse', 50, 0, 100, 1, '%', 'How much slower empty land regrows than full land. At 100%, land that’s used up never recovers.'),

  number('people', 'need', 'Need', 1, 0.1, 5, 0.1, ' per step', 'How many resources a person uses up per step.'),
  number('people', 'gathering', 'Gathering', 1.5, 0, 20, 0.5, ' per step', 'How many resources a person can collect from their cell per step.'),
  number('people', 'abilityVariation', 'Differences in ability', 50, 0, 100, 1, '%', 'How much more or less than average individuals can gather. Ability isn’t inherited.'),
  number('people', 'returns', 'Returns on wealth', 1, 0, 10, 0.5, '%', 'How much more people can gather per step, as a share of what they own beyond a reserve. This lets wealth create wealth.'),
  number('people', 'startStock', 'Belongings at the start', 45, 0, 200, 1, '', 'How many resources each person begins with.', starts),
  number('people', 'startInequality', 'Inequality at the start', 95, 0, 100, 1, '%', 'How unequally belongings are spread at the start. At 100%, a few people own most.', starts),
  number('people', 'reserve', 'Sensible reserve', 5, 1, 50, 1, ' steps', 'How many steps’ worth of resources everyone wants to have. People with less are in need, and people with more have a surplus.'),
  number('people', 'hoardSize', 'Size of a hoard', 100, 0, 500, 10, ' steps', 'How many more steps’ worth of resources a complete hoarder wants to have.'),
  number('people', 'risingWants', 'Rising wants', 100, 0, 200, 5, '%', 'How much people’s wants grow with what they have. The more people save or hoard, the more this applies to them.'),
  number('people', 'variation', 'Differences between people', 50, 0, 100, 1, '%', 'How far individuals can be from the average for readiness to exploit, and for saving and hoarding.', starts),
  number('people', 'workAge', 'Age from which people work', 0, 0, 200, 5, ' steps', 'Younger people can’t gather, and live off what they got at birth and what others share. At 0, everyone works.'),
  number('people', 'oldest', 'Oldest people at the start', 85, 0, 100, 1, '% of lifespan', 'Ages at the start are spread evenly up to this.', starts),
  toggle('people', 'movement', 'People move', true, 'People move to the richest free cell in sight when their own can’t provide what they want.'),
  number('people', 'vision', 'Vision', 3, 1, 10, 1, ' cells', 'How far people see, and hence move.', { requires: 'movement' }),

  number('relations', 'contactRate', 'Contact', 50, 0, 100, 1, '%', 'How likely a person is to approach another person per step. This is about encounters that matter, not everyday ones.'),
  number('relations', 'contactRange', 'Contact range', 3, 1, 10, 1, ' cells', 'How far away people can be to interact, compare themselves, and learn from each other.'),
  number('relations', 'closeContact', 'Contact with family and friends', 40, 0, 100, 1, '%', 'How many contacts people seek with family and friends, wherever they are. At 0%, they meet them only by chance.'),
  number('relations', 'distantContact', 'Distant contact', 10, 0, 100, 1, '%', 'How many of the other contacts are with anyone in the world, regardless of distance.'),
  toggle('relations', 'sharing', 'Sharing', true, 'People give surplus to those in need whom they care about.'),
  number('relations', 'generosity', 'Generosity', 50, 0, 100, 1, '%', 'How much of their surplus people offer at once. The more people save or hoard, the less they offer.', { requires: 'sharing' }),
  toggle('relations', 'cooperation', 'Cooperation', true, 'People gather together with those they care about, and split the result evenly.'),
  number('relations', 'teamwork', 'Teamwork bonus', 50, 0, 200, 5, '%', 'How much more people can gather together, on top of what they gather alone.', { requires: 'cooperation' }),
  toggle('relations', 'mutual', 'Cooperation requires mutual care', false, 'Both people need to care about each other. If off, it’s enough if the person who approaches the other cares.', { requires: 'cooperation' }),
  toggle('relations', 'exploiting', 'Exploitation is possible', true, 'People can use those they don’t care about. If off, no one is ever used.'),
  number('relations', 'economicLoss', 'Economic exploitation', 80, 0, 100, 1, '%', 'How much of a step’s worth of work a used person loses to the other.', { requires: 'exploiting' }),
  number('relations', 'psychologicalLoss', 'Psychological exploitation', 10, 0, 100, 1, '%', 'How much strain being used causes each time, as through lost attention, energy, and dignity.', { requires: 'exploiting' }),
  toggle('relations', 'powerRule', 'Exploitation requires more wealth', false, 'Only people with more resources than the other person can use them.', { requires: 'exploiting' }),
  toggle('relations', 'exploitWant', 'Exploitation only for a purpose', true, 'People use others only while they have less than they want. If off, they do so regardless.', { requires: 'exploiting' }),
  number('relations', 'recovery', 'Recovery from strain', 4, 0, 50, 1, '%', 'How much strain goes away per step.'),
  number('relations', 'strainWork', 'Effect of strain on work', 25, -100, 100, 5, '%', 'How much less a completely strained person gathers. Below 0, strain makes people work more, as if under pressure.'),

  toggle('consequences', 'remembering', 'People remember being used', true, 'Being used causes resentment toward the person responsible. If off, there’s no resentment, avoidance, or mutiny.'),
  number('consequences', 'resentment', 'Growth of resentment', 25, 0, 100, 1, '%', 'How much resentment toward someone grows each time they use a person.', { requires: 'remembering' }),
  number('consequences', 'forgiving', 'Forgiving', 4, 0, 50, 0.5, '%', 'How much resentment fades per step. At 0%, people never forgive.', { requires: 'remembering' }),
  number('consequences', 'avoidance', 'Avoidance', 50, 0, 100, 1, '%', 'How likely people are to avoid someone they fully resent. Avoiding someone means not helping, not working with, and not being used by them.', { requires: 'remembering' }),
  toggle('consequences', 'mutiny', 'Mutiny', true, 'People who resent the same person nearby can revolt together.', { requires: 'remembering' }),
  number('consequences', 'mutinyAt', 'Breaking point', 40, 1, 100, 1, '%', 'The resentment from which people are ready to revolt.', { requires: 'mutiny' }),
  number('consequences', 'mutinySize', 'People needed for a mutiny', 3, 1, 20, 1, '', 'How many people near the same person need to be ready. At 1, individuals retaliate on their own.', { requires: 'mutiny' }),
  number('consequences', 'mutinySuccess', 'Chance of success', 50, 0, 100, 1, '%', 'How likely a mutiny is to succeed. If it fails, only the cost remains. Either way, resentment starts over.', { requires: 'mutiny' }),
  number('consequences', 'mutinyLoss', 'Loss through mutiny', 50, 0, 100, 1, '%', 'How much of their belongings the person responsible loses to those who revolt, if successful.', { requires: 'mutiny' }),
  number('consequences', 'mutinyDeterrence', 'Deterrence', 25, 0, 100, 1, '%', 'How much less the person responsible exploits others after a successful mutiny.', { requires: 'mutiny' }),
  number('consequences', 'mutinyStrain', 'Cost of revolting', 10, 0, 100, 1, '%', 'How much strain a mutiny causes for those who revolt.', { requires: 'mutiny' }),

  number('wellbeing', 'baseline', 'Baseline', 45, 0, 100, 1, '', 'How well people are if nothing affects them.'),
  number('wellbeing', 'weightAccess', 'Access to resources', 30, 0, 100, 1, '', 'Gained with a full reserve, lost with nothing. More than a reserve doesn’t add to this.'),
  number('wellbeing', 'weightConnection', 'Working with and helping others', 20, 0, 100, 1, '', 'Gained through recent sharing (on both sides) and cooperation.'),
  number('wellbeing', 'weightUsed', 'Being used', 20, 0, 100, 1, '', 'Lost at full strain.'),
  number('wellbeing', 'weightComparison', 'Having less than others', 20, 0, 100, 1, '', 'Lost if everyone nearby has far more. Smaller gaps cost less.'),
  number('wellbeing', 'comparisonCare', 'Comfort of being cared about', 95, 0, 100, 1, '%', 'How much less it hurts to have less than people who care about oneself. This assumes that those who care help, meaning they are a safety net, not a threat. At 100%, it doesn’t hurt at all if they care fully. At 0%, it hurts the same whether they care or not.'),
  number('wellbeing', 'weightEmpathy', 'Well-being of others', 10, 0, 100, 1, '', 'Gained or lost with the well-being of people nearby whom one cares about. People who care about no one feel neither.'),
  number('wellbeing', 'weightPower', 'Using others', 0, -100, 100, 1, '', 'Gained through recently using others or, below 0, lost, as through guilt.'),
  number('wellbeing', 'weightResentment', 'Resentment', 10, 0, 100, 1, '', 'Lost at full resentment.'),
  number('wellbeing', 'weightWealth', 'Wealth beyond a reserve', 0, 0, 100, 1, '', 'Gained with a complete hoard. At 0, more than enough doesn’t add to well-being.'),
  number('wellbeing', 'fading', 'Fading of experiences', 10, 1, 100, 1, '%', 'How quickly the effects of sharing, cooperating, and using others wear off per step.'),
  number('wellbeing', 'adaptation', 'Speed of change', 10, 1, 100, 1, '%', 'How quickly well-being follows circumstances.'),

  toggle('life', 'births', 'Births', true, 'Adults with enough resources and a free cell nearby can have children. For simplicity, one parent is enough.'),
  number('life', 'birthRate', 'Birth rate', 1, 0, 20, 0.5, '%', 'How likely a person who can have a child is to have one per step.', { requires: 'births' }),
  number('life', 'birthCost', 'Cost of a child', 15, 0, 200, 1, '', 'How many resources a parent hands to a child at birth. Parents need this on top of their reserve.', { requires: 'births' }),
  toggle('life', 'birthSaving', 'Saving for children', true, 'People who can have children want to have enough for one, on top of their reserve and other savings. If off, they don’t plan for children, and have them only if they happen to own enough.', { requires: 'births' }),
  number('life', 'adulthood', 'Adulthood', 80, 0, 500, 5, ' steps', 'The age from which people can have children.', { requires: 'births' }),
  number('life', 'fertileUntil', 'End of fertility', 225, 0, 2000, 5, ' steps', 'The age until which people can have children.', { requires: 'births' }),
  number('life', 'birthCaution', 'Caution about births', 25, 0, 100, 1, '%', 'How much scarcity discourages births. At 100%, no one has children where the land nearby is half empty or worse.', { requires: 'births' }),
  toggle('life', 'birthWell', 'Only people who are well have children', false, 'People below a certain well-being don’t have children.', { requires: 'births' }),
  number('life', 'birthWellAt', 'Well-being needed for children', 50, 0, 100, 1, '', 'The least well-being with which people have children.', { requires: 'birthWell' }),
  toggle('life', 'deathAge', 'Death from old age', true, 'People die when they reach the end of their lifespan.'),
  number('life', 'lifespan', 'Lifespan', 370, 20, 2000, 10, ' steps', 'How long people live on average. 5 steps stand for about a year. Everyone’s own lifespan is set at birth.', { requires: 'deathAge' }),
  number('life', 'lifespanVariation', 'Differences in lifespan', 20, 0, 90, 1, '%', 'How much individual lifespans can differ from the average.', { requires: 'deathAge' }),
  toggle('life', 'deathHunger', 'Death from hunger', true, 'People die when they go without resources for too long.'),
  number('life', 'hungerLimit', 'Endurance', 1, 1, 100, 1, ' steps', 'How long people survive without any resources. With some, but not enough, they survive longer.', { requires: 'deathHunger' }),
  toggle('life', 'deathStrain', 'Death from exhaustion', false, 'Very strained people are at risk of dying.'),
  number('life', 'deathStrainAt', 'Deadly strain', 90, 0, 100, 1, '%', 'The strain from which people are at risk.', { requires: 'deathStrain' }),
  toggle('life', 'deathDespair', 'Death from despair', false, 'People with very low well-being are at risk of dying.'),
  number('life', 'deathDespairAt', 'Deadly despair', 10, 0, 100, 1, '', 'The well-being up to which people are at risk.', { requires: 'deathDespair' }),
  number('life', 'deathRisk', 'Risk of dying', 2, 0, 100, 1, '%', 'How likely exhausted or despairing people at risk are to die per step.'),
  toggle('life', 'inheritance', 'Inheritance', true, 'Belongings go to family and friends in equal parts. If off, or if there’s no one, they return to the land.'),

  number('change', 'mutation', 'Mutation (change between generations)', 40, 0, 100, 1, '%', 'How likely children are to care one level more or less than their parent, and how much their readiness to exploit, and their saving and hoarding, can differ.'),
  choice('change', 'copying', 'People copy others', 'off', [{ value: 'off', name: 'No' }, { value: 'better', name: 'Yes, people who are better off' }, { value: 'richer', name: 'Yes, richer people' }], 'Whether people take over how others nearby care, exploit, save, and hoard.'),
  number('change', 'copyRate', 'Speed of copying', 2, 0, 100, 1, '%', 'How likely a person is to copy someone per step.', { requires: 'copying' })
];

// An interpretation of what a higher value adds; settings that describe conditions have no leaning
export const leanings = {
  careFamily: 'Love',
  careRegion: 'Love',
  careNation: 'Love',
  careContinent: 'Love',
  careEveryone: 'Love',
  exploitation: 'Fear',
  hoarding: 'Fear',
  risingWants: 'Fear',
  sharing: 'Love',
  generosity: 'Love',
  cooperation: 'Love',
  resentment: 'Fear',
  forgiving: 'Love',
  avoidance: 'Fear',
  mutiny: 'Fear or love',
  weightEmpathy: 'Love',
  birthSaving: 'Fear or love',
  birthCaution: 'Fear'
};

export const defaults = Object.fromEntries(settings.map(({ key, value }) => [key, value]));

function care(...weights) {
  return Object.fromEntries(reaches.map(({ key }, i) => [key, weights[i]]));
}

// Even the purest worlds have about 1% of outliers
export const causes = { hunger: 'Hunger', age: 'Old age', strain: 'Exhaustion', despair: 'Despair' };

export const presets = [
  { key: 'default', name: 'The World Today (Estimate)', values: {} },
  { key: 'themselves', name: 'Everyone for Themselves', values: { ...care(99, 0, 0, 0, 0, 1), hoarding: 60, mutation: 1 } },
  { key: 'tribes', name: 'Family First', values: { ...care(1, 98, 0, 0, 0, 1), mutation: 1 } },
  { key: 'nations', name: 'Nations', values: { ...care(1, 0, 0, 98, 0, 1), mutation: 1 } },
  { key: 'universal', name: 'Universal Care', values: { ...care(1, 0, 0, 0, 0, 99), careThinning: 0, exploitation: 0, hoarding: 0, mutation: 1, variation: 1 } },
  { key: 'few', name: 'A Ruthless Few', values: { ...care(10, 0, 0, 0, 0, 90), careThinning: 0, exploitation: 100, mutation: 1, variation: 1 } },
  { key: 'indifference', name: 'Indifference', values: { ...care(99, 0, 0, 0, 0, 1), exploitation: 0, mutation: 1, variation: 1 } },
  { key: 'breaking', name: 'Breaking Point', values: { ...care(99, 0, 0, 0, 0, 1), avoidance: 10, exploitation: 70, forgiving: 0, mutation: 1 } },
  { key: 'learning', name: 'Learning From Others', values: { copying: 'better' } },
  { key: 'scarcity', name: 'Scarcity', values: { capacity: 6, growth: 0, regrowth: 2 } }
];

function sanitizeOne(setting, value) {
  if (setting.type === 'boolean') return typeof value === 'boolean' ? value : setting.value;
  if (setting.type === 'choice') return setting.options.some((option) => option.value === value) ? value : setting.value;
  if (typeof value !== 'number' || !Number.isFinite(value)) return setting.value;
  const steps = Math.round((Math.min(setting.max, Math.max(setting.min, value)) - setting.min) / setting.step);
  return Number((setting.min + steps * setting.step).toFixed(2));
}

export function sanitize(values) {
  return Object.fromEntries(settings.map((setting) => [setting.key, sanitizeOne(setting, values[setting.key])]));
}

// A dependent setting has an effect only while the rule it belongs to is on
export function isActive({ requires }, values) {
  if (!requires) return true;
  if (values[requires] === false || values[requires] === 'off') return false;
  return isActive(settings.find(({ key }) => key === requires), values);
}

// Follows from a lifespan of 370 steps for about 74 years; a sense of scale, hence no dates
export function describeTime(steps) {
  const years = Math.floor(steps / 5);
  if (!years) return 'less than a year';
  return `about ${years.toLocaleString('en')} ${years === 1 ? 'year' : 'years'}`;
}

// “1 step,” but “2 steps”
export function describeUnit(value, unit) {
  return value === 1 ? unit.replace(/^( \w+)s$/, '$1') : unit;
}

export function describeValue({ options, type, unit, value: fallback }, value = fallback) {
  if (type === 'boolean') return value ? 'On' : 'Off';
  if (type === 'choice') return options.find((option) => option.value === value).name;
  return `${value}${describeUnit(value, unit)}`;
}

// Links always include the seed, and otherwise only what differs from the defaults,
// unless they need to outlast these
export function toHash(values, { isComplete = false } = {}) {
  const parameters = new URLSearchParams({ v: VERSION, seed: values.seed });
  for (const { key, type, value } of settings) {
    if (key === 'seed' || (!isComplete && values[key] === value)) continue;
    parameters.set(key, type === 'boolean' ? Number(values[key]) : values[key]);
  }
  return parameters.toString();
}

export function fromHash(hash) {
  const parameters = new URLSearchParams(hash.replace(/^#/, ''));
  const values = {};
  for (const { key, type } of settings) {
    const raw = parameters.get(key);
    if (!raw) continue;
    if (type === 'boolean') values[key] = { 0: false, 1: true }[raw];
    else values[key] = type === 'number' ? Number(raw) : raw;
  }
  return { values: sanitize(values), version: Number(parameters.get('v')) || VERSION };
}