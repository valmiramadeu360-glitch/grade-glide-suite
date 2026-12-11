export const DIRECTORY_LABELS = { laboratory: 'Laboratórios', sport: 'Esportes e atléticas', coordination: 'Coordenações' } as const;
export type DirectoryKind = keyof typeof DIRECTORY_LABELS;
export function safeOfficialUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; }
}
/** Date-only deadlines remain open until the end of the day in Alagoas. */
export function deadlineExpired(deadline: string | null, now = new Date()): boolean {
  if (!deadline) return false;
  const end = new Date(`${deadline}T23:59:59.999-03:00`).getTime();
  return !Number.isFinite(end) || now.getTime() > end;
}
export function resourceInCampus(campusId: string | null, selectedCampus: string | null): boolean {
  return !selectedCampus || !campusId || campusId === selectedCampus;
}
