import { setupWorker } from 'msw/browser';
import { handlers } from './handlers.js';

let worker;
let started = false;

export async function startMocking() {
  if (started) return worker;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;

  worker = setupWorker(...handlers);
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
    quiet: true,
  });
  started = true;
  return worker;
}
