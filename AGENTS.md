- Keep Vibes in the existing posts table with the Vibe tag and filter their 24-hour lifetime at query time; this reuses post ownership, moderation, storage, and university isolation without adding another security surface.
- Keep recommendation scoring in a pure library module and image processing in a client-side editor; this makes ranking testable and media edits inexpensive without changing storage providers.
- Keep rejected journal applications as historical records and create a separate pending channel for each new submission; this preserves moderation decisions without blocking future proposals.
- Define visual tokens in src/styles/tokens.css and shared layout rules in src/styles/layout.css; a single source avoids divergent spacing, typography and themes.
- AppLayout owns PageContainer and selects a semantic width variant by route; child pages must not add another outer gutter or navigation clearance.
- Load route pages lazily and keep page data in account-and-university-scoped TanStack Query caches; clear caches on account changes to avoid cross-account reuse.
- Keep unread-message state in a shared query and invalidate it after confirmed read receipts or realtime events; navigation alone must not refetch it.

- ConversationLayoutContext lets an active Messages conversation request an immersive AppLayout; keep global navigation visible on the inbox and restore it on unmount to avoid duplicate chat chrome.
- Seller favorite totals use an owner-authorized aggregate RPC; never widen row access to expose buyers.
- Resolve moderation reports through one admin-authorized transactional RPC using the existing report tables and their actual status values; never query a placeholder report table.
- Ship the same-path Workbox cleanup worker for one release before restoring offline caching; app-shell worker registration must remain disabled in previews.

- Reuse Campus resource screens inside admin tabs with lazy mounting; one editor and query path prevents student and admin workflows from diverging.
- Campus browsing uses an account-and-university-scoped validated session selection, never changes the academic profile, and filters university-wide plus selected-campus resources.
- Define the five main areas and section links in src/lib/navigation.ts; preserve legacy routes and mount only the selected screen to avoid duplicated data loads during incremental reorganization.
