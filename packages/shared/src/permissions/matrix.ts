import type { UserRole } from './index';

// Sample role-capability matrix for the neutral `items` example. Replace these
// capabilities with your domain's screens; this file is the only place where
// role capabilities are declared so the matrix can change without touching
// can() logic.
export const screenCapabilities = [
  'items.view',
  'items.manage',
  'reports.view',
  'users.manage',
  'settings.manage',
  'audit.view',
] as const;

export type ScreenCapability = (typeof screenCapabilities)[number];

export const roleCapabilities = {
  admin: ['items.view', 'items.manage', 'reports.view', 'audit.view'],
  manager: ['items.view', 'reports.view'],
  viewer: ['reports.view'],
  system_admin: [
    'items.view',
    'items.manage',
    'reports.view',
    'users.manage',
    'settings.manage',
    'audit.view',
  ],
} satisfies Record<UserRole, readonly ScreenCapability[]>;
