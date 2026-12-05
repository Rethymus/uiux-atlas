const WORD_START = /[\s\-_+./·]/;
const KIND_PRIORITY = { entry: 0, destination: 1, action: 2 };

function scoreSubsequence(query, target) {
  const t = Array.from(target.toLowerCase());
  const q = Array.from(query.toLowerCase()).filter((c) => c !== " ");
  if (q.length === 0) return 0;
  let ti = 0;
  let score = 0;
  let streak = 0;
  for (let qi = 0; qi < q.length; qi += 1) {
    const idx = t.indexOf(q[qi], ti);
    if (idx === -1) return null;
    score += 1;
    if (idx === ti && qi > 0) {
      streak += 1;
      score += streak;
    } else {
      streak = 0;
    }
    if (idx === 0 || WORD_START.test(t[idx - 1])) score += 3;
    ti = idx + 1;
  }
  score += Math.max(0, 10 - (t.length - ti)) * 0.1;
  return score;
}

function scorePrefix(query, target) {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return 0;
  if (!target.toLowerCase().startsWith(q)) return null;
  return 12 - target.length * 0.1;
}

export function fieldsOf(item, locale) {
  const zh = item.nameZh ?? "";
  const base = locale === "zh" ? [zh || item.name, item.name] : [item.name, zh];
  return [item.slug, ...base, ...(item.aliases ?? []), ...(item.keywords ?? []), item.group ?? ""].filter(Boolean);
}

export function matchItems(items, query, mode, locale, limit) {
  const q = query.trim();
  if (!q) return items.slice(0, limit);
  const scored = [];
  for (const item of items) {
    let best = null;
    for (const field of fieldsOf(item, locale)) {
      const score = mode === "prefix" ? scorePrefix(q, field) : scoreSubsequence(q, field);
      if (score !== null && (best === null || score > best)) best = score;
    }
    if (best !== null) scored.push({ item, score: best });
  }
  scored.sort((a, b) =>
    b.score - a.score ||
    (KIND_PRIORITY[a.item.kind ?? "entry"] ?? 0) - (KIND_PRIORITY[b.item.kind ?? "entry"] ?? 0) ||
    (b.item.star ?? 0) - (a.item.star ?? 0) ||
    a.item.slug.localeCompare(b.item.slug),
  );
  return scored.slice(0, limit).map(({ item }) => item);
}

export function paletteItemsFromIndex(index) {
  return [...(index.entries ?? []), ...(index.destinations ?? []), ...(index.actions ?? [])];
}

export function normalizePaletteIndex(index) {
  if (!index || index.version !== 1 || !Array.isArray(index.entries) || !Array.isArray(index.destinations) || !Array.isArray(index.actions)) {
    throw new Error("Invalid palette index");
  }
  return index;
}
