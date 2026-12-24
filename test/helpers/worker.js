import { parentPort, workerData } from 'node:worker_threads';
import { run } from './run.js';

parentPort.postMessage(run(workerData.values, workerData.steps).people.length);