import { describe, expect, it } from 'vitest';
import { deadlineExpired, safeOfficialUrl, resourceInCampus } from './campusResources';
describe('Campus resource rules', () => {
  it('rejects executable links', () => { expect(safeOfficialUrl('javascript:alert(1)')).toBeNull(); expect(safeOfficialUrl('https://ufal.br')).toBe('https://ufal.br/'); });
  it('keeps a date-only deadline open throughout the local day', () => { expect(deadlineExpired('2026-12-11', new Date('2026-12-12T02:59:00Z'))).toBe(false); expect(deadlineExpired('2026-12-11', new Date('2026-12-12T03:00:00Z'))).toBe(true); });
  it('shows university-wide resources but excludes another campus', () => { expect(resourceInCampus(null,'campus-a')).toBe(true); expect(resourceInCampus('campus-b','campus-a')).toBe(false); });
});
