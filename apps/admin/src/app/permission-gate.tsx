import type { Permission, ScreenCapability } from '@app/shared';
import { ar } from '@app/shared';
import { MessageState } from '@app/ui';
import * as React from 'react';

import { useCan } from './use-can';

export function PermissionGate({
  requirement,
  children,
}: {
  requirement: Permission | ScreenCapability;
  children: React.ReactNode;
}) {
  const allowed = useCan(requirement);

  if (!allowed) {
    return (
      <MessageState
        variant="denied"
        title={ar.states.permissionDeniedTitle}
        body={ar.states.permissionDeniedBody}
      />
    );
  }

  return children;
}
