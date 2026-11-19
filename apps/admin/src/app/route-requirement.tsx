import type { Permission, ScreenCapability } from '@app/shared';
import { lazyRouteComponent } from '@tanstack/react-router';
import type * as React from 'react';

import { PermissionGate } from './permission-gate';

export interface LazyFeatureModule {
  Component: React.ComponentType;
}

/**
 * Route-level requirement: declares the capability or permission beside the
 * route in `router.tsx`, so a screen cannot forget its own gate. Denied users
 * see the inline MessageState rendered by `PermissionGate`; fragments inside a
 * screen keep using `PermissionGate` directly.
 */
export function withRequirement(
  requirement: Permission | ScreenCapability,
  load: () => Promise<LazyFeatureModule>,
) {
  return lazyRouteComponent(async () => {
    const { Component: Page } = await load();
    function RequiredPage() {
      return (
        <PermissionGate requirement={requirement}>
          <Page />
        </PermissionGate>
      );
    }
    return { default: RequiredPage };
  });
}
