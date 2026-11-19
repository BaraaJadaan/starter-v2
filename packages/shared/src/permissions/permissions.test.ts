import { describe, expect, it } from 'vitest';

import type { UserRole } from './index';
import { can } from './index';

describe('can() for grantable permissions', () => {
  it('grants a permission the user holds', () => {
    expect(can({ role: 'admin', permissions: ['items.export'] }, 'items.export')).toBe(true);
  });

  it('denies a permission the user does not hold', () => {
    expect(can({ role: 'admin', permissions: [] }, 'items.approve')).toBe(false);
  });
});

describe('can() for screen capabilities (sample matrix in matrix.ts)', () => {
  const itemsViewByRole: Array<[UserRole, boolean]> = [
    ['admin', true],
    ['manager', true],
    ['viewer', false],
    ['system_admin', true],
  ];

  it.each(itemsViewByRole)('%s can view the items screen: %s', (role, expected) => {
    expect(can({ role, permissions: [] }, 'items.view')).toBe(expected);
  });
});
