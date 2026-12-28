/** Normalises text for forgiving comparison: case, accents, spaces and punctuation are ignored ("Mercedes Benz" ~ "mercedes-benz"). */
export function comboKey(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Maps each value to the most used spelling of the same word, so "JEEP" and "Jeep" become one option. Case only: the database filters match with ilike. */
export function commonSpelling(values: readonly string[]): (value: string) => string {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const best = new Map<string, string>();
  for (const [value] of [...counts].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1))) if (!best.has(value.toLowerCase())) best.set(value.toLowerCase(), value);
  return (value) => best.get(value.toLowerCase()) ?? value;
}

/** Options that match the typed text: names that start with it first, then names that merely contain it. Empty text returns everything. */
export function filterComboOptions(options: readonly string[], query: string): string[] {
  const key = comboKey(query);
  if (!key) return [...options];
  const starts: string[] = [];
  const contains: string[] = [];
  for (const option of options) {
    const optionKey = comboKey(option);
    if (optionKey.startsWith(key)) starts.push(option);
    else if (optionKey.includes(key)) contains.push(option);
  }
  return [...starts, ...contains];
}
