let counter = 0;

// Not cryptographically meaningful — good enough to key mock records for a
// scaffold that has no real backend generating IDs yet.
export function generateId(prefix: string): string {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}`;
}
