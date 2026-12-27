import { RunRequest, RunResult } from './types';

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
export async function runProgram(request: RunRequest): Promise<RunResult> {
  const failed = (error: string): RunResult => ({ frames: [], seed: request.seeds[0], won: false, error });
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
    const finish = (result: RunResult) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = window.setTimeout(() => finish(failed('This program would never finish. Look for a loop that never ends.')), TIME_LIMIT_MS);
    worker.onmessage = ({ data }: MessageEvent<RunResult>) => finish(data);
    worker.onerror = event => finish(failed(event.message || 'Your program stopped unexpectedly.'));
    worker.postMessage(request);
  });
}
