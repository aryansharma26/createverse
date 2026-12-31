/**
 * Picks the drafts a customer sees on the review page, out of a saved pool.
 *
 * Only a few drafts in a pool name the city (Google treats the same "X in city" line on many
 * reviews as spam), so a plain random pick often showed none. For 4 and 5 stars this shows exactly
 * one draft that names the city when the pool has one, and the rest without it. The others prefer
 * different openings so the drafts on screen don't look alike.
 *
 * `city` is the text that marks a city draft: the client's city, or "{city}" for an all-India
 * client's saved drafts before the customer's own city is filled in. Shared by the server
 * (generate.ts) and the review page, so both pick the same way.
 */
export function pickDrafts(pool: string[], count: number, rating: number, city = ""): string[] {
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const opening = (r: string) => r.split(/\s+/).slice(0, 3).join(" ").toLowerCase();
  const where = city.trim().toLowerCase();
  const named = (r: string) => !!where && r.toLowerCase().includes(where);

  const out: string[] = [];
  const seen = new Set<string>();
  const take = (r: string) => (seen.add(opening(r)), out.push(r));

  const wantCity = rating >= 4 && !!where;
  const cityDraft = wantCity ? shuffled.find(named) : undefined;
  if (cityDraft) take(cityDraft);

  // With a city draft already shown, keep the rest without the city when the pool allows it.
  const rest = cityDraft ? shuffled.filter((r) => r !== cityDraft && !named(r)) : shuffled;
  for (const r of rest) if (out.length < count && !seen.has(opening(r))) take(r);
  // A client whose every review names the city ("best ... in Karnal") has no drafts without it.
  for (const r of rest.length ? [] : shuffled) if (out.length < count && !out.includes(r) && !seen.has(opening(r))) take(r);
  for (const r of rest) if (out.length < count && !out.includes(r)) out.push(r);
  for (const r of shuffled) if (out.length < count && !out.includes(r)) out.push(r);

  // The city draft goes to a random place in the list, not always first.
  if (cityDraft && out.length > 1) {
    const at = Math.floor(Math.random() * out.length);
    [out[0], out[at]] = [out[at], out[0]];
  }
  return out;
}
