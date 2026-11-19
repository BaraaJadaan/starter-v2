import type { User } from '@app/shared';
import * as React from 'react';

export interface SessionContextValue {
  user: User | null;
}

const SessionContext = React.createContext<SessionContextValue>({ user: null });

export function SessionProvider({
  user,
  children,
}: {
  user: User | null;
  children: React.ReactNode;
}) {
  const value = React.useMemo(() => ({ user }), [user]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  return React.useContext(SessionContext);
}
