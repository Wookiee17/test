// Session-scoped flag tracking whether the first post-login online fetch has completed.
// Pure in-memory — resets automatically on hard refresh (module re-initialises)
// and explicitly on login via resetFetchOnlineFlag().
let hasFetchedOnline = false;

export function shouldFetchOnline(): boolean {
  return !hasFetchedOnline;
}

export function markFetchedOnline(): void {
  hasFetchedOnline = true;
}

export function resetFetchOnlineFlag(): void {
  hasFetchedOnline = false;
}
