import { RouteRequest, RouteResult, RunRequest, RunResult } from './types';

const TIME_LIMIT_MS = 2000;

let spare: Promise<Worker> | null = null;

function startWorker(): Promise<Worker> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url));
    worker.onmessage = () => resolve(worker); // its first message is "ready"
    worker.onerror = () => reject(new Error('The game engine could not start. Try reloading the page.'));
  });
}

/** Has a worker ready and waiting, so the next run starts at once. */
export function prepareRunner(): Promise<Worker> {
  if (!spare) {
    spare = startWorker();
    spare.catch(() => { spare = null; });
  }
  return spare;
}

/**
 * Runs a program off the page's own thread, so one that never finishes can be
 * stopped without freezing the game. Every run gets a fresh worker: nothing an
 * earlier program left behind, or is still doing, can affect it.
 */
async function runInWorker<T>(request: RunRequest | RouteRequest, failed: (error: string) => T): Promise<T> {
  let worker: Worker;
  try {
    const ready = prepareRunner();
    spare = null;
    worker = await ready;
  } catch (err) {
    return failed((err as Error).message);
  }
  prepareRunner().catch(() => undefined);
  return new Promise(resolve => {
    const finish = (result: T) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = window.setTimeout(() => finish(failed('This program would never finish. Look for a loop that never ends.')), TIME_LIMIT_MS);
    worker.onmessage = ({ data }: MessageEvent<T>) => finish(data);
    worker.onerror = event => finish(failed(event.message || 'Your program stopped unexpectedly.'));
    worker.postMessage(request);
  });
}

export const runProgram = (request: RunRequest): Promise<RunResult> =>
  runInWorker(request, error => ({ frames: [], seed: request.seeds[0], won: false, error }));

export const runOnRoute = (request: RouteRequest): Promise<RouteResult> =>
  runInWorker(request, error => ({ won: false, lines: [], tries: [], error }));
