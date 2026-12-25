import { parentPort, workerData } from 'node:worker_threads';
import { reaches } from '../../site/lib/settings.js';
import { run } from './run.js';

const { people } = run(workerData.values, workerData.steps);
parentPort.postMessage({ caring: people.filter(({ reach }) => reach === reaches.length - 1).length, count: people.length });