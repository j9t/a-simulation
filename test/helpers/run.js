import { defaults } from '../../site/lib/settings.js';
import { Simulation } from '../../site/lib/simulation.js';

export function run(values, steps) {
  const simulation = new Simulation({ ...defaults, ...values });
  for (let i = 0; i < steps; i++) simulation.step();
  return simulation;
}