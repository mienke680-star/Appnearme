// Nearby ID (@username) generation — see brief section 15. Slugifies a
// display name and appends a numeric suffix only if needed for uniqueness
// against a caller-supplied set of existing usernames.
export function slugifyUsername(source: string): string {
  const base = source
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 20);
  return base || 'nearby';
}

export function generateUniqueUsername(source: string, taken: Set<string>): string {
  const base = slugifyUsername(source);
  if (!taken.has(base)) return base;
  for (let suffix = 2; suffix < 1000; suffix++) {
    const candidate = `${base}${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}${Date.now().toString(36)}`;
}
