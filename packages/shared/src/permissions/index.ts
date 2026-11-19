import type { ScreenCapability } from './matrix';
import { roleCapabilities, screenCapabilities } from './matrix';

export * from './matrix';

export const userRoles = ['admin', 'manager', 'viewer', 'system_admin'] as const;

export type UserRole = (typeof userRoles)[number];

export const grantablePermissions = ['items.export', 'items.approve', 'items.import'] as const;

export type Permission = (typeof grantablePermissions)[number];

export interface PermissionHolder {
  role: UserRole;
  permissions: readonly Permission[];
}

const screenCapabilityNames = new Set<string>(screenCapabilities);

// Screen capabilities resolve through the role matrix (matrix.ts); grantable
// permissions stay per-user grants.
export function can(user: PermissionHolder, requirement: Permission | ScreenCapability): boolean {
  if (screenCapabilityNames.has(requirement)) {
    const capabilities: readonly string[] = roleCapabilities[user.role];
    return capabilities.includes(requirement);
  }
  const granted: readonly string[] = user.permissions;
  return granted.includes(requirement);
}
