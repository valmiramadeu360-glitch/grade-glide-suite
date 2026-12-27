export interface VibeItem {
  id: string;
  user_id: string;
  created_at: string;
}

export const VIBE_TTL_MS = 24 * 60 * 60 * 1000;

/** Expiry is also checked locally because a cached Vibe can turn 24 hours old. */
export function groupVibes<T extends VibeItem>(vibes: T[], now = Date.now()) {
  const groups = new Map<string, T[]>();
  const expiresAt = now - VIBE_TTL_MS;

  for (const vibe of vibes) {
    const created = Date.parse(vibe.created_at);
    if (!Number.isFinite(created) || created <= expiresAt || created > now) continue;

    const items = groups.get(vibe.user_id);
    if (items) items.push(vibe);
    else groups.set(vibe.user_id, [vibe]);
  }

  return [...groups.entries()]
    .map(([userId, items]) => ({
      userId,
      items: items.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)),
    }))
    .sort((a, b) =>
      Date.parse(b.items[b.items.length - 1].created_at) -
      Date.parse(a.items[a.items.length - 1].created_at)
    );
}
