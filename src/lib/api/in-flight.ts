const inFlight = new Set<Promise<unknown>>();

export function trackRequest<T>(request: Promise<T>): Promise<T> {
  inFlight.add(request);
  const done = () => inFlight.delete(request);
  request.then(done, done);
  return request;
}

// Response yang tiba setelah logout bisa membawa cookie hasil rotasi dan menghidupkan sesi
// lagi, jadi logout menunggu request berjalan (dengan batas waktu).
export async function settleRequests(timeoutMs = 3_000) {
  if (inFlight.size === 0) return;
  await Promise.race([
    Promise.allSettled(inFlight),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}
