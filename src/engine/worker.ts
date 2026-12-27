/* eslint-disable no-restricted-globals */
import { PLACES } from '../levels';
import { simulateAll } from './simulate';
import { RunRequest } from './types';

const post = (message: unknown) => (self as unknown as Worker).postMessage(message);

self.onmessage = ({ data }: MessageEvent<RunRequest>) =>
  post(simulateAll(PLACES[data.levelIndex], data.seeds, data.code, data.from));

post('ready');
