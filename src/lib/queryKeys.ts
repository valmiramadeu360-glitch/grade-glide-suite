/** Every private cache entry is isolated by account and university. */
export const queryKeys = {
  scope: (userId: string | undefined, universityId: string | null | undefined) =>
    [userId ?? "signed-out", universityId ?? "no-university"] as const,
  unread: (userId: string | undefined) => ["messages", userId ?? "signed-out", "unread"] as const,
};

export const PAGE_SIZE = 15;