import { pickMilestones } from './milestones.js';
import { createRandom } from './random.js';
import { reaches } from './settings.js';

const COUNTS = { avoided: 0, born: 0, cooperated: 0, died: 0, exploited: 0, mutinies: 0, shared: 0 };
const FORGOTTEN = 0.01;
const HISTORY_RECENT = 1000;
export const HISTORY_MAX = 20000;

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

// Only uses arithmetic that is exact across browsers (no `Math.exp`, `Math.pow`, and the like), so that shared links lead to the same run everywhere
export class Simulation {
  constructor(settings) {
    this.settings = { ...settings };
    this.random = createRandom(settings.seed);
    this.size = settings.size;
    this.time = 0;
    this.expansion = 1;
    this.grown = 0;
    this.consumed = 0;
    this.nextId = 1;
    this.people = [];
    this.ids = new Map();
    this.cells = new Array(this.size * this.size).fill(null);
    this.deaths = { hunger: 0, age: 0, strain: 0, despair: 0 };
    this.interactions = [];
    this.history = [];
    this.landmarks = [];
    this.totals = { ...COUNTS };
    this.createLand();
    this.createPeople();
    this.record();
  }

  chance(percent) {
    return this.random() * 100 < percent;
  }

  pick(list) {
    return list[Math.floor(this.random() * list.length)];
  }

  createLand() {
    const { capacity, fill, unevenness } = this.settings;
    const { size } = this;
    const spacing = 8;
    const side = Math.ceil(size / spacing) + 1;
    const points = Array.from({ length: side * side }, () => this.random());
    const smooth = (t) => t * t * (3 - 2 * t);
    const noise = new Float64Array(size * size);
    let sum = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const column = Math.floor(x / spacing);
        const row = Math.floor(y / spacing);
        const tx = smooth((x % spacing) / spacing);
        const ty = smooth((y % spacing) / spacing);
        const top = points[row * side + column] * (1 - tx) + points[row * side + column + 1] * tx;
        const bottom = points[(row + 1) * side + column] * (1 - tx) + points[(row + 1) * side + column + 1] * tx;
        const value = top * (1 - ty) + bottom * ty;
        noise[y * size + x] = value * value;
        sum += value * value;
      }
    }
    const mean = sum / noise.length;
    const share = unevenness / 100;
    this.capacities = noise.map((value) => capacity * (1 - share + share * value / mean));
    this.land = this.capacities.map((value) => value * fill / 100);
  }

  createPeople() {
    const { settings } = this;
    const free = this.cells.map((_, i) => i);
    const weights = reaches.map(({ key }) => settings[key]);
    const sum = weights.reduce((a, b) => a + b, 0);
    const count = Math.min(settings.population, free.length);
    for (let i = 0; i < count; i++) {
      const j = i + Math.floor(this.random() * (free.length - i));
      [free[i], free[j]] = [free[j], free[i]];
      const x = free[i] % this.size;
      const y = Math.floor(free[i] / this.size);
      this.addPerson(x, y, {
        age: Math.floor(this.random() * settings.lifespan * settings.oldest / 100),
        exploitation: this.vary(settings.exploitation / 100, settings.variation / 100),
        hoarding: this.vary(settings.hoarding / 100, settings.variation / 100),
        reach: sum ? this.pickWeighted(weights, sum) : Math.floor(this.random() * weights.length),
        stock: settings.startStock * this.drawWealth()
      });
    }
    this.createTies();
  }

  createTies() {
    const wanted = Math.round(this.people.length * this.settings.ties / 2);
    if (this.people.length < 2) return;
    for (let i = 0; i < wanted; i++) {
      const person = this.pick(this.people);
      const near = this.near(person, this.settings.friendRange);
      const other = near.length ? this.pick(near) : this.pick(this.people);
      if (other !== person) this.tie(person, other);
    }
  }

  pickWeighted(weights, sum) {
    let rest = this.random() * sum;
    for (let i = 0; i < weights.length; i++) {
      rest -= weights[i];
      if (rest < 0) return i;
    }
    return weights.findLastIndex((weight) => weight > 0);
  }

  // Averages 1; at 100%, the richest tenth owns about three quarters, and the poorer half close to nothing
  drawWealth() {
    const value = this.random();
    const fourth = value * value * value * value;
    const share = this.settings.startInequality / 100;
    return 1 - share + share * 13 * fourth * fourth * fourth;
  }

  vary(value, spread) {
    return clamp(value + (this.random() * 2 - 1) * spread);
  }

  addPerson(x, y, traits) {
    const person = {
      id: this.nextId++,
      x,
      y,
      homeX: x,
      homeY: y,
      wellbeing: this.settings.baseline,
      hunger: 0,
      ability: 1 + (this.random() * 2 - 1) * this.settings.abilityVariation / 100,
      life: 1 + (this.random() * 2 - 1) * this.settings.lifespanVariation / 100,
      strain: 0,
      grudges: new Map(),
      connection: 0,
      parentId: null,
      power: 0,
      reasons: { access: 0, connection: 0, used: 0, comparison: 0, empathy: 0, power: 0, resentment: 0, wealth: 0 },
      ties: new Set(),
      ...traits
    };
    this.people.push(person);
    this.ids.set(person.id, person);
    this.cells[y * this.size + x] = person;
    return person;
  }

  place(person, x, y) {
    const from = person.y * this.size + person.x;
    if (this.cells[from] === person) this.cells[from] = null;
    person.x = x;
    person.y = y;
    this.cells[y * this.size + x] = person;
  }

  tie(a, b) {
    a.ties.add(b.id);
    b.ties.add(a.id);
  }

  // Siblings and the grandparent of a person’s future child
  relatives(parent) {
    return [...parent.ties].map((id) => this.ids.get(id)).filter(({ id, parentId }) => parentId === parent.id || id === parent.parentId);
  }

  near(person, range) {
    const { cells, size } = this;
    const found = [];
    for (let y = Math.max(0, person.y - range); y <= Math.min(size - 1, person.y + range); y++) {
      for (let x = Math.max(0, person.x - range); x <= Math.min(size - 1, person.x + range); x++) {
        const other = cells[y * size + x];
        if (other && other !== person) found.push(other);
      }
    }
    return found;
  }

  // The region of a column or row: Two regions per side form a nation, and two nations a continent
  region(position) {
    return Math.floor(position / (this.size / this.settings.continents / 4));
  }

  // The columns, and likewise rows, at which another nation or continent begins
  borders() {
    const found = [];
    for (let at = 1; at < this.size; at++) {
      const before = this.region(at - 1);
      const after = this.region(at);
      if (before >> 1 !== after >> 1) found.push({ at, isContinent: before >> 2 !== after >> 2 });
    }
    return found;
  }

  // The narrowest circle of care that includes the other person, as an index of `reaches`
  distance(a, b) {
    if (a.ties.has(b.id)) return 1;
    const isBirthplace = this.settings.belonging === 'birthplace';
    const ax = this.region(isBirthplace ? a.homeX : a.x);
    const ay = this.region(isBirthplace ? a.homeY : a.y);
    const bx = this.region(isBirthplace ? b.homeX : b.x);
    const by = this.region(isBirthplace ? b.homeY : b.y);
    for (let level = 0; level < 3; level++) {
      if (ax >> level === bx >> level && ay >> level === by >> level) return level + 2;
    }
    return 5;
  }

  isInReach(a, b) {
    return a.reach > 0 && a.reach >= this.distance(a, b);
  }

  care(a, b) {
    if (a.reach === 0) return 0;
    const distance = this.distance(a, b);
    return a.reach >= distance ? 1 - this.settings.careThinning / 100 * (distance - 1) / 4 : 0;
  }

  reserve() {
    return this.settings.need * this.settings.reserve;
  }

  isFertile({ age }) {
    const { adulthood, births, fertileUntil } = this.settings;
    return births && age >= adulthood && age <= fertileUntil;
  }

  // What a person wants to have, from a sensible reserve to a complete hoard, and beyond if wants rise with wealth
  goal(person) {
    const { birthCost, birthSaving, hoardSize, need, risingWants } = this.settings;
    // Includes what people use up before they can have a child
    const savings = birthSaving && this.isFertile(person) ? birthCost + need : 0;
    return this.reserve() + savings + (need * hoardSize + person.stock * risingWants / 100) * person.hoarding;
  }

  workload(person) {
    if (person.age < this.settings.workAge) return 0;
    const { gathering, returns, strainWork } = this.settings;
    const capital = Math.max(0, person.stock - this.reserve()) * returns / 100;
    return (gathering * person.ability + capital) * (1 - person.strain * strainWork / 100);
  }

  take(person, amount) {
    const index = person.y * this.size + person.x;
    const taken = Math.min(this.land[index], Math.max(0, amount));
    this.land[index] -= taken;
    return taken;
  }

  step() {
    this.time++;
    this.interactions = [];
    this.counts = { ...COUNTS };
    this.regrow();
    const order = [...this.people];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const person of order) {
      if (this.settings.movement) this.move(person);
      person.stock += this.take(person, Math.min(this.workload(person), this.goal(person) - person.stock));
      if (this.chance(this.settings.contactRate)) this.interact(person);
    }
    if (this.settings.mutiny) this.revolt(order);
    for (const person of order) this.consume(person);
    for (const person of order) this.feel(person);
    for (const person of order) this.live(person);
    if (this.settings.copying !== 'off') this.copy();
    this.record();
  }

  regrow() {
    const { depletion, growth, regrowth } = this.settings;
    const { capacities, land } = this;
    // Grows by a share of the initial limit, that is, linearly
    this.expansion += growth / 100 / 100;
    for (let i = 0; i < land.length; i++) {
      const limit = capacities[i] * this.expansion;
      if (limit <= 0 || land[i] >= limit) continue;
      const speed = 1 - depletion / 100 * (1 - land[i] / limit);
      const grown = Math.min(limit - land[i], limit * regrowth / 100 * speed);
      land[i] += grown;
      this.grown += grown;
    }
  }

  move(person) {
    const { cells, land, size } = this;
    const { vision } = this.settings;
    const wanted = Math.min(this.workload(person), this.goal(person) - person.stock);
    let best = land[person.y * size + person.x];
    if (best >= wanted) return;
    let options = [];
    for (let y = Math.max(0, person.y - vision); y <= Math.min(size - 1, person.y + vision); y++) {
      for (let x = Math.max(0, person.x - vision); x <= Math.min(size - 1, person.x + vision); x++) {
        const index = y * size + x;
        if (cells[index] || land[index] < best) continue;
        if (land[index] > best) {
          best = land[index];
          options = [];
        }
        options.push(index);
      }
    }
    if (!options.length) return;
    const index = this.pick(options);
    this.place(person, index % size, Math.floor(index / size));
  }

  interact(person) {
    const { settings } = this;
    let other;
    if (person.ties.size && this.chance(settings.closeContact)) {
      other = this.ids.get(this.pick([...person.ties]));
    } else if (this.chance(settings.distantContact)) {
      other = this.pick(this.people);
      if (other === person) return;
    } else {
      const near = this.near(person, settings.contactRange);
      if (!near.length) return;
      other = this.pick(near);
    }
    if (this.avoids(person, other) || this.avoids(other, person)) {
      this.counts.avoided++;
      return;
    }
    if (this.isInReach(person, other)) {
      if (this.random() >= this.care(person, other)) return;
      if (settings.sharing) this.share(person, other);
      if (settings.cooperation) this.cooperate(person, other);
    } else if (settings.exploiting && this.random() < person.exploitation) {
      this.exploit(person, other);
    }
  }

  avoids(person, other) {
    const grudge = person.grudges.get(other.id);
    return grudge !== undefined && this.chance(grudge * this.settings.avoidance);
  }

  share(person, other) {
    const surplus = person.stock - this.reserve();
    const shortfall = this.reserve() - other.stock;
    if (surplus <= 0 || shortfall <= 0) return;
    const amount = Math.min(shortfall, surplus * this.settings.generosity / 100 * (1 - person.hoarding));
    if (amount <= 0) return;
    person.stock -= amount;
    other.stock += amount;
    this.connect('shared', person, other);
  }

  cooperate(person, other) {
    if (this.settings.mutual && !this.isInReach(other, person)) return;
    if (person.stock >= this.goal(person) && other.stock >= this.goal(other)) return;
    const bonus = this.settings.teamwork / 100;
    const output = this.take(person, this.workload(person) * bonus) + this.take(other, this.workload(other) * bonus);
    if (output <= 0) return;
    person.stock += output / 2;
    other.stock += output / 2;
    this.connect('cooperated', person, other);
  }

  connect(type, person, other) {
    person.connection = 1;
    other.connection = 1;
    this.counts[type]++;
    this.interactions.push({ type, from: person, to: other });
  }

  exploit(person, other) {
    const { settings } = this;
    const wanted = settings.exploitWant ? this.goal(person) - person.stock : Infinity;
    if (wanted <= 0 || (settings.powerRule && person.stock <= other.stock)) return;
    const amount = Math.min(wanted, other.stock, this.workload(other) * settings.economicLoss / 100);
    person.stock += amount;
    other.stock -= amount;
    other.strain = clamp(other.strain + settings.psychologicalLoss / 100);
    person.power = 1;
    if (settings.remembering) other.grudges.set(person.id, clamp((other.grudges.get(person.id) ?? 0) + settings.resentment / 100));
    this.counts.exploited++;
    this.interactions.push({ type: 'exploited', from: person, to: other });
  }

  // People revolt together against someone nearby once enough of them resent that person enough
  revolt(order) {
    const { settings } = this;
    const groups = new Map();
    for (const person of order) {
      for (const [id, grudge] of person.grudges) {
        const target = this.ids.get(id);
        if (!target || grudge * 100 < settings.mutinyAt) continue;
        if (Math.max(Math.abs(target.x - person.x), Math.abs(target.y - person.y)) > settings.contactRange) continue;
        if (!groups.has(target)) groups.set(target, []);
        groups.get(target).push(person);
      }
    }
    for (const [target, rebels] of groups) {
      if (rebels.length < settings.mutinySize) continue;
      this.counts.mutinies++;
      const isSuccessful = this.chance(settings.mutinySuccess);
      const loss = isSuccessful ? target.stock * settings.mutinyLoss / 100 : 0;
      target.stock -= loss;
      if (isSuccessful) target.exploitation *= 1 - settings.mutinyDeterrence / 100;
      for (const rebel of rebels) {
        rebel.stock += loss / rebels.length;
        rebel.strain = clamp(rebel.strain + settings.mutinyStrain / 100);
        rebel.grudges.delete(target.id);
        this.interactions.push({ type: 'mutinies', from: rebel, to: target });
      }
    }
  }

  consume(person) {
    const { hungerLimit, need } = this.settings;
    const eaten = Math.min(person.stock, need);
    person.stock -= eaten;
    this.consumed += eaten;
    const missing = 1 - eaten / need;
    person.hunger = clamp(person.hunger + (missing > 1e-9 ? missing : -1) / hungerLimit);
  }

  feel(person) {
    const { settings } = this;
    const near = this.near(person, settings.contactRange);
    let envy = 0;
    let cared = 0;
    let mood = 0;
    for (const other of near) {
      if (other.stock > person.stock) envy += (1 - person.stock / other.stock) * (1 - this.care(other, person) * settings.comparisonCare / 100);
      const care = this.care(person, other);
      cared += care;
      mood += care * (other.wellbeing - 50) / 50;
    }
    let resentment = 0;
    for (const grudge of person.grudges.values()) resentment += grudge;
    const access = clamp(person.stock / this.reserve()) * (1 - person.hunger);
    person.reasons = {
      access: (access * 2 - 1) * settings.weightAccess,
      connection: person.connection * settings.weightConnection,
      used: -person.strain * settings.weightUsed,
      comparison: near.length ? -envy / near.length * settings.weightComparison : 0,
      empathy: cared ? mood / cared * settings.weightEmpathy : 0,
      power: person.power * settings.weightPower,
      resentment: -clamp(resentment) * settings.weightResentment,
      wealth: clamp((person.stock - this.reserve()) / (settings.need * Math.max(1, settings.hoardSize))) * settings.weightWealth
    };
    const target = clamp(settings.baseline + Object.values(person.reasons).reduce((a, b) => a + b, 0), 0, 100);
    person.wellbeing += (target - person.wellbeing) * settings.adaptation / 100;
    person.strain *= 1 - settings.recovery / 100;
    for (const [id, grudge] of person.grudges) {
      const rest = grudge * (1 - settings.forgiving / 100);
      if (rest < FORGOTTEN || !this.ids.has(id)) person.grudges.delete(id);
      else person.grudges.set(id, rest);
    }
    person.connection *= 1 - settings.fading / 100;
    person.power *= 1 - settings.fading / 100;
  }

  live(person) {
    const { settings } = this;
    person.age++;
    let cause;
    if (settings.deathHunger && person.hunger >= 1 - 1e-9) cause = 'hunger';
    else if (settings.deathAge && person.age >= settings.lifespan * person.life) cause = 'age';
    else if (settings.deathStrain && person.strain >= settings.deathStrainAt / 100 && this.chance(settings.deathRisk)) cause = 'strain';
    else if (settings.deathDespair && person.wellbeing <= settings.deathDespairAt && this.chance(settings.deathRisk)) cause = 'despair';
    if (cause) {
      this.die(person, cause);
      return;
    }
    if (
      this.isFertile(person) &&
      person.stock >= this.reserve() + settings.birthCost &&
      (!settings.birthWell || person.wellbeing >= settings.birthWellAt) &&
      this.chance(settings.birthRate) &&
      this.random() < this.birthConfidence(person)
    ) this.giveBirth(person);
  }

  // Falls from 1 on full land to 0 on half-empty land, if caution is at its maximum
  birthConfidence(person) {
    const { capacities, expansion, land, size } = this;
    const { birthCaution, contactRange } = this.settings;
    let available = 0;
    let possible = 0;
    for (let y = Math.max(0, person.y - contactRange); y <= Math.min(size - 1, person.y + contactRange); y++) {
      for (let x = Math.max(0, person.x - contactRange); x <= Math.min(size - 1, person.x + contactRange); x++) {
        available += land[y * size + x];
        possible += capacities[y * size + x] * expansion;
      }
    }
    const scarcity = possible ? 1 - available / possible : 1;
    return clamp(1 - 2 * scarcity * birthCaution / 100);
  }

  die(person, cause) {
    const heirs = this.settings.inheritance ? [...person.ties].map((id) => this.ids.get(id)) : [];
    if (heirs.length) for (const heir of heirs) heir.stock += person.stock / heirs.length;
    else this.land[person.y * this.size + person.x] += person.stock;
    for (const id of person.ties) this.ids.get(id).ties.delete(person.id);
    this.cells[person.y * this.size + person.x] = null;
    this.ids.delete(person.id);
    this.people.splice(this.people.indexOf(person), 1);
    person.cause = cause;
    this.deaths[cause]++;
    this.counts.died++;
  }

  giveBirth(parent) {
    const { cells, size } = this;
    const { birthCost, mutation } = this.settings;
    const free = [];
    for (let y = Math.max(0, parent.y - 1); y <= Math.min(size - 1, parent.y + 1); y++) {
      for (let x = Math.max(0, parent.x - 1); x <= Math.min(size - 1, parent.x + 1); x++) {
        if (!cells[y * size + x]) free.push(y * size + x);
      }
    }
    if (!free.length) return null;
    const index = this.pick(free);
    const shift = this.chance(mutation) ? (this.random() < 0.5 ? -1 : 1) : 0;
    parent.stock -= birthCost;
    const family = [parent, ...this.relatives(parent)];
    const child = this.addPerson(index % size, Math.floor(index / size), {
      age: 0,
      exploitation: this.vary(parent.exploitation, mutation / 100),
      hoarding: this.vary(parent.hoarding, mutation / 100),
      parentId: parent.id,
      reach: clamp(parent.reach + shift, 0, reaches.length - 1),
      stock: birthCost
    });
    for (const relative of family) this.tie(relative, child);
    this.counts.born++;
    return child;
  }

  copy() {
    const { contactRange, copying, copyRate } = this.settings;
    const key = copying === 'better' ? 'wellbeing' : 'stock';
    // Collected first, so that no one copies what someone else just copied
    const changes = [];
    for (const person of this.people) {
      if (!this.chance(copyRate)) continue;
      const near = this.near(person, contactRange);
      if (!near.length) continue;
      const { exploitation, hoarding, reach, [key]: value } = this.pick(near);
      if (value > person[key]) changes.push([person, { exploitation, hoarding, reach }]);
    }
    for (const [person, traits] of changes) Object.assign(person, traits);
  }

  totalResources() {
    return this.land.reduce((a, b) => a + b, 0) + this.people.reduce((sum, { stock }) => sum + stock, 0);
  }

  limit() {
    return this.capacities.reduce((a, b) => a + b, 0) * this.expansion;
  }

  inequality() {
    const stocks = this.people.map(({ stock }) => stock).sort((a, b) => a - b);
    const sum = stocks.reduce((a, b) => a + b, 0);
    if (!sum) return 0;
    const weighted = stocks.reduce((result, stock, i) => result + stock * (i + 1), 0);
    return clamp(2 * weighted / (stocks.length * sum) - (stocks.length + 1) / stocks.length) * 100;
  }

  // The average well-being of the tenth of people who are least well
  worstOff() {
    const lowest = this.people.map(({ wellbeing }) => wellbeing).sort((a, b) => a - b).slice(0, Math.ceil(this.people.length / 10));
    return lowest.length ? lowest.reduce((a, b) => a + b, 0) / lowest.length : 0;
  }

  record() {
    const { people } = this;
    const counts = this.counts ?? COUNTS;
    const held = people.reduce((sum, { stock }) => sum + stock, 0);
    this.history.push({
      step: this.time,
      people: people.length,
      wellbeing: people.length ? people.reduce((sum, { wellbeing }) => sum + wellbeing, 0) / people.length : 0,
      worstOff: this.worstOff(),
      inequality: this.inequality(),
      land: this.land.reduce((a, b) => a + b, 0),
      held,
      limit: this.limit(),
      ...counts
    });
    for (const key of Object.keys(COUNTS)) this.totals[key] += counts[key];
    if (this.history.length > HISTORY_MAX) this.thinHistory();
  }

  // The history with the original entries of milestones, which can otherwise get lost when steps are combined
  remember() {
    return [...this.landmarks, ...this.history].sort((a, b) => a.step - b.step);
  }

  // Combines older steps, so that long runs don’t use up memory: Counts become averages per step, and all else is as of the last step combined
  thinHistory() {
    const { history } = this;
    this.landmarks = [...new Set(pickMilestones(this.remember()).map(({ entry }) => entry))];
    const end = this.time - HISTORY_RECENT;
    let span = 1;
    while (end / span > HISTORY_MAX / 2) span *= 2;
    const thinned = [history[0]];
    let group = 0;
    let start = 0;
    for (let i = 1; i < history.length; i++) {
      const entry = history[i];
      const last = thinned.at(-1);
      const next = Math.ceil(entry.step / span);
      if (entry.step > end || next !== group) {
        start = last.step;
        group = next;
        thinned.push(entry);
        continue;
      }
      const share = (entry.step - last.step) / (entry.step - start);
      const combined = { ...entry };
      for (const key of Object.keys(COUNTS)) combined[key] = last[key] + (entry[key] - last[key]) * share;
      thinned[thinned.length - 1] = combined;
    }
    this.history = thinned;
  }

  // Current averages for each circle of care
  summarize() {
    return reaches.map(({ name }, reach) => {
      const members = this.people.filter((person) => person.reach === reach);
      const average = (read) => members.length ? members.reduce((sum, person) => sum + read(person), 0) / members.length : null;
      return {
        name,
        people: members.length,
        wellbeing: average(({ wellbeing }) => wellbeing),
        stock: average(({ stock }) => stock),
        strain: average(({ strain }) => strain * 100),
        resentment: average(({ grudges }) => clamp([...grudges.values()].reduce((a, b) => a + b, 0)) * 100)
      };
    });
  }
}