import type { User } from '@app/shared';

export const users: User[] = [
  {
    id: 'user-admin',
    fullName: 'عمر الحربي',
    role: 'system_admin',
    permissions: [],
  },
  {
    id: 'user-manager',
    fullName: 'خالد المالكي',
    role: 'manager',
    permissions: ['items.approve'],
  },
  {
    id: 'user-editor',
    fullName: 'فيصل القحطاني',
    role: 'admin',
    permissions: ['items.export', 'items.import'],
  },
  {
    id: 'user-viewer',
    fullName: 'ليث العنزي',
    role: 'viewer',
    permissions: [],
  },
];
