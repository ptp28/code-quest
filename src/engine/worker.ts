/* eslint-disable no-restricted-globals */
import { PLACES, ROUNDS } from '../levels';
import { ROUTES } from '../routes';
import { runRoute } from './runRoute';
import { simulateAll } from './simulate';
import { RouteRequest, RunRequest } from './types';

const scope = self as unknown as Worker;
const post = scope.postMessage.bind(scope) as (message: unknown) => void;
// A player's program could send messages too, and they would be taken for its result
(scope as { postMessage: unknown }).postMessage = undefined;

self.onmessage = ({ data }: MessageEvent<RunRequest | RouteRequest>) =>
  post('routeIndex' in data
    ? runRoute(ROUTES[data.routeIndex], data.code, data.own)
    : simulateAll((data.isPractice ? ROUNDS : PLACES)[data.levelIndex], data.seeds, data.code, data.from));

post('ready');
