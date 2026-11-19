import type { Permission, ScreenCapability } from '@app/shared';
import { can } from '@app/shared';

import { useSession } from './session';

export function useCan(requirement: Permission | ScreenCapability): boolean {
  const { user } = useSession();
  if (user === null) return false;
  return can(user, requirement);
}
