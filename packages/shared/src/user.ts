import type { PermissionHolder } from './permissions';

export interface User extends PermissionHolder {
  id: string;
  fullName: string;
}
