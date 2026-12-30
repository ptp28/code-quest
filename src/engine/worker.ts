/* eslint-disable no-restricted-globals */
import { REGIONS } from '../regions';
import { runRoute } from './runRoute';
import { simulateAll } from './simulate';
import { RouteRequest, RunRequest } from './types';

const scope = self as unknown as Worker;
const post = scope.postMessage.bind(scope) as (message: unknown) => void;
// A player's program could send messages too, and they would be taken for its result
(scope as { postMessage: unknown }).postMessage = undefined;

self.onmessage = ({ data }: MessageEvent<RunRequest | RouteRequest>) => {
  const { routes, rounds, places } = REGIONS[data.regionIndex];
  post('routeIndex' in data
    ? runRoute(routes[data.routeIndex], data.code, data.own)
    : simulateAll((data.isPractice ? rounds : places)[data.levelIndex], data.seeds, data.code, data.from));
};

post('ready');
