// Writes the assumptions behind all settings into the README
import { defaults, describeValue, groups, leanings, reaches, settings } from '../site/lib/settings.js';
import { isRun, replaceSection, writeReadme } from './readme.js';

const sources = {
  accounts: '[National Ecological Footprint and Biocapacity Accounts, 2026](https://footprint.info.yorku.ca/data/)',
  acemoglu: '[Acemoglu and Wolitzky](https://www.nber.org/papers/w15581)',
  aknin: '[Aknin et al., 2020](https://pubmed.ncbi.nlm.nih.gov/32250135/)',
  dohmen: '[Dohmen et al., 2006](https://www.iza.org/publications/dp/2380/the-intergenerational-transmission-of-risk-and-trust-attitudes)',
  engel: '[Engel, 2011](https://homepage.coll.mpg.de/pdf_dat/2010_07online.pdf)',
  epstein: '[Epstein, 2002](https://doi.org/10.1073/pnas.092080199)',
  fehr: '[Fehr and Gächter, 2002](https://doi.org/10.1038/415137a)',
  gerhardt: '[Gerhardt et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8111761)',
  gerlach: '[Gerlach et al., 2019](https://www.mpib-berlin.mpg.de/press-releases/psychology-of-lying)',
  happiness: '[World Happiness Report 2022](https://worldhappiness.report/ed/2022/happiness-benevolence-and-trust-during-covid-19-and-beyond/)',
  hechter: '[Hechter et al., 2016](https://soc.washington.edu/research/publications/grievances-and-genesis-rebellion-analysis-mutiny-royal-navy-1740-1820)',
  herrmann: '[Herrmann et al., 2008](https://doi.org/10.1126/science.1153808)',
  hui: '[Hui et al., 2020](https://pubmed.ncbi.nlm.nih.gov/32881540/)',
  ilo: '[International Labour Organization, 2022](https://www.ilo.org/resource/news/violence-and-harassment-work-has-affected-more-one-five-people)',
  jorda: '[Jordà et al., 2017](https://conference.nber.org/conf_papers/f97061/f97061.pdf)',
  killingsworth: '[Killingsworth et al., 2023](https://doi.org/10.1073/pnas.2208661120)',
  kube: '[Kube et al., 2013](https://doi.org/10.1111/jeea.12022)',
  luttmer: '[Luttmer, 2005](https://www.nber.org/papers/w10667)',
  rand: '[Rand et al., 2011](https://doi.org/10.1073/pnas.1108243108)',
  smith: '[Smith et al., 2012](https://doi.org/10.1177/1088868311430825)',
  tan: '[Tan et al., 2020](https://midus.wisc.edu/findings/pdfs/2222.pdf)',
  wang: '[Wang et al., 2012](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/w_s_w_PNAS_12.pdf)',
  connections: '[Gallup and Meta, 2023](https://gallup.com/file/analytics/513347/Gallup-Meta-Global%20State%20of%20Social%20Connections%20Report-2023.pdf)',
  fertility: '[United Nations, through Our World in Data](https://ourworldindata.org/grapher/children-per-woman-un)',
  gallup: '[Gallup, 2025](https://news.gallup.com/poll/692816/people-globally-living-better-lives.aspx)',
  inequality: '[World Inequality Report 2026, through Al Jazeera](https://aljazeera.com/news/2025/12/10/where-in-the-world-are-wealth-and-income-most-unequal)',
  mousa: '[Mousa et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8765757)',
  overshoot: '[Global Footprint Network, 2025](https://overshoot.footprintnetwork.org/newsroom/press-release-june-2025-english/)',
  pew: '[Pew Research Center, 2023](https://www.pewresearch.org/global/2023/12/06/attitudes-on-an-interconnected-world/)',
  population: '[United Nations, 2024](https://www.un.org/en/global-issues/population)',
  waytz: '[Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)',
  wealth: '[World Inequality Report 2026](https://wir2026.wid.world/?p=13)',
  zhang: '[Zhang and Liao, 2015](https://doi.org/10.1007/s10490-015-9425-0)'
};

// The share of people whose care reaches at least this far
function countCaring(key) {
  const weights = reaches.map((reach) => defaults[reach.key]);
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  return Math.round(sum(weights.slice(reaches.findIndex((reach) => reach.key === key))) / sum(weights) * 100);
}

// What people need at the start, as a share of what the land can regrow
export function compareUse({ capacity, depletion, fill, need, population, regrowth, size }) {
  const regrown = size * size * capacity * regrowth / 100 * (1 - depletion / 100 * (1 - fill / 100));
  return Math.round(population * need / regrown * 100);
}

// How many children two people have over their fertile years if they can afford them, at the fill of the land at the start
export function countChildren({ adulthood, birthCaution, birthRate, fertileUntil, fill }) {
  const confidence = Math.min(1, Math.max(0, 1 - 2 * (1 - fill / 100) * birthCaution / 100));
  return 2 * (fertileUntil - adulthood) * birthRate / 100 * confidence;
}

const STEPS_PER_YEAR = 5;

// How many years of average gathering people own at the start
export const countWealth = ({ gathering, startStock }) => startStock / (gathering * STEPS_PER_YEAR);

// Returns per year in percent, without compounding
export const countReturns = ({ returns }) => returns * STEPS_PER_YEAR;

// What isn’t listed here is an estimate; where research supports a direction, the numbers are still estimates
const bases = {
  ...Object.fromEntries(reaches.map(({ key }) => [key, 'Estimate'])),
  careRegion: `Estimate: With wider circles, ${countCaring('careRegion')}% care at least this far. In 24 countries, a median of 78% feel close to people in their local community (${sources.pew}). As feeling close costs nothing, this serves as an upper limit.`,
  careNation: `Estimate: With wider circles, ${countCaring('careNation')}% care at least this far. A median of 83% feel close to people in their country (${sources.pew}), which serves as an upper limit.`,
  careEveryone: `Estimate: A median of 50% feel close to people all over the world (${sources.pew}), which serves as an upper limit.`,
  exploitation: `Estimate: There are only figures for related behavior. When people could share money in experiments, 36% gave nothing (${sources.engel}). When they could lie for gain, about 40% did (${sources.gerlach}). At work, 18% have experienced psychological violence (${sources.ilo}).`,
  closeContact: `Calibrated: In 142 countries, 58% of people interact daily with family and friends nearby, and 30% with those far away, which is about 42% of the daily interactions reported across six groups (${sources.connections}). In 27 surveys, 43% of contacts happened at home (${sources.mousa}). Neither is limited to encounters that matter.`,
  careThinning: `Supported: People place close relationships first (${sources.waytz}).`,
  psychologicalLoss: `Supported: Abuse at work goes along with lower well-being (${sources.zhang}).`,
  weightUsed: `Supported: Mistreatment at work goes along with lower general well-being (r = −.25) and life satisfaction (r = −.14, ${sources.gerhardt}). The weight is an estimate, as correlations don’t convert into weights.`,
  strainWork: `Disputed: A pay cut lowered output by more than 20% (${sources.kube}), but in theory, coercion raises effort (${sources.acemoglu}).`,
  resentment: `Supported: Resentment about unfair disadvantages predicts attitudes and behavior (${sources.smith}).`,
  weightResentment: 'Plausible, but not checked against research.',
  avoidance: `Supported: In experiments, people avoid or leave those who don’t cooperate (${sources.rand}; ${sources.wang}).`,
  mutiny: `Supported: Mutinies in the Royal Navy followed from grievances, especially from unexpected ones on top of usual ones (${sources.hechter}). The model doesn’t distinguish these.`,
  mutinyAt: `Plausible: Follows a model in which people rebel when grievance outweighs risk by enough (${sources.epstein}), simplified to grievance only.`,
  mutinyDeterrence: `Disputed: Punishment can sustain cooperation (${sources.fehr}), but can also hit those who cooperate, and then not help (${sources.herrmann}).`,
  weightAccess: `Supported: Emotional well-being rises with income (${sources.killingsworth}). Equating resources with income is a simplification.`,
  weightWealth: `Disputed: For most people, emotional well-being keeps rising with income, but for an unhappy minority, it levels off (${sources.killingsworth}). As this may reflect security and status, which the model covers through access and comparison, it’s off by default.`,
  hungerLimit: `Supported: Hunger strikers died after about 45 to 61 days without food ([Open University](https://www.open.edu/openlearn/course/view.php?id=12669)), which is less than a step.`,
  returns: `Roughly calibrated: This is about ${countReturns(defaults)}% per year. In 16 advanced economies since 1870, average real returns per year were about 7% for equities, 8% for housing, 2.5% for bonds, and 1% for bills (${sources.jorda}). What people can gather isn’t the same as financial returns.`,
  startStock: `Roughly calibrated: This is what an average person can gather in about ${Math.round(countWealth(defaults))} years. Worldwide, wealth was about six times yearly income in 2025 (${sources.wealth}). That includes wealth that can’t be used up, like land.`,
  startInequality: `Calibrated: Chosen so that belongings at the start are spread as in the world (see [“Time and Calibration”](#time-and-calibration)). The richest tenth owned 75%, and the poorer half 2%, in 2025 (${sources.inequality}).`,
  regrowth: `Calibrated: At the start, people need about ${compareUse(defaults)}% of what the land can regrow. Worldwide, it was about 68% in 2023, without carbon emissions, which aren’t part of the model (calculated from the ${sources.accounts}).`,
  fill: `Estimate: Forests, soils, and other natural resources have been depleted (${sources.overshoot}), so the land isn’t full. How full it is, is a guess.`,
  birthRate: `Calibrated: At the start, two people who can afford it would have about ${countChildren(defaults).toFixed(1)} children over their fertile years. Worldwide, it was 2.25 children per woman in 2023 (${sources.fertility}).`,
  birthCaution: `Roughly calibrated: On empty land, births are about ${Math.round((1 - countChildren({ ...defaults, fill: 0 }) / countChildren(defaults)) * 100)}% lower than at the start. In China’s famine, children per woman fell by about 37% from 1955–1957 to 1961 (${sources.fertility}). This is a single case, and it also had political causes.`,
  lifespan: `Calibrated: Global life expectancy was about 73 years in 2024 (${sources.population}).`,
  baseline: `Estimate: Worldwide, people rated their lives at 5.9 of 10 in 2024 (${sources.gallup}), but that includes everything that affects them, and the baseline doesn’t.`,
  weightConnection: `Supported: Spending on others makes people happier, but the effect is small (${sources.aknin}), helping goes along with well-being (r = .13, ${sources.hui}), and countries where more people have someone to count on rate their lives higher (${sources.happiness}). The weight is an estimate.`,
  weightComparison: `Disputed: Higher earnings of neighbors go along with lower happiness (${sources.luttmer}), but later work also finds positive effects of close neighbors. Across studies, how people see their own status matters about as much (r = .20) as income (r = .23, ${sources.tan}).`,
  mutation: `Supported: Parents and children resemble each other in how willing they are to take risks and to trust (${sources.dohmen}). How much they differ is an estimate.`,
  comparisonCare: 'Plausible, but not checked against research: If those who have more care and help, what they own is a safety net.'
};

export function describeAssumptions() {
  return groups.map(({ key, name }) => {
    const rows = settings
      .filter(({ group }) => group === key)
      .map((setting) => `| _${setting.label}_ | ${describeValue(setting)} | ${setting.description} | ${bases[setting.key] ?? 'Estimate'} |`);
    return [`#### ${name.replace('death', 'Death')}`, '', '| Setting | Default | Assumption | Basis |', '| --- | --- | --- | --- |', ...rows].join('\n');
  }).join('\n\n');
}

function describeLeanings() {
  const list = (leaning) => settings.filter(({ key }) => leanings[key] === leaning).map(({ label }) => `_${label}_`).join(', ');
  return ['Love', 'Fear', 'Fear or love'].map((leaning) => `* **${leaning}:** ${list(leaning)}`).join('\n');
}

const NOTE = 'generated by `npm run assumptions`';

export const updateReadme = (readme) => replaceSection(replaceSection(readme, 'Assumptions', NOTE, describeAssumptions()), 'Leanings', NOTE, describeLeanings());

if (isRun(import.meta.url)) writeReadme(updateReadme);