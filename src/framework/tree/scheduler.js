const queue = new Set();
let queued = false;
let flushing = false;

function flush() {
  flushing = true;
  try {
    while (queue.size) {
      const pending = Array.from(queue);
      queue.clear();
      for (const fn of pending) fn();
    }
  } finally {
    flushing = false;
    queued = false;
  }
}

export function schedule(fn) {
  queue.add(fn);
  if (queued || flushing) return;
  queued = true;
  queueMicrotask(flush);
}
