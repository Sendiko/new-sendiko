export async function safeQuery<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error('[portfolio] Database query failed, using fallback:', err instanceof Error ? err.message : err);
    return fallback;
  }
}
