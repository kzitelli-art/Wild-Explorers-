/* One encounter type per habitat. Each is a small module with
   start, update, pointer, and optionally frame, resize, end. */
import { scatter } from './scatter.js';
import { drift } from './drift.js';
import { fish } from './fish.js';
export const ENCOUNTERS = { scatter, drift, fish };
