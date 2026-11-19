export interface AuthSession {
  accessToken: string;
  refreshToken: string;
}

// TODO(baraa): implement session persistence and refresh-token rotation on 401.
export function refreshSession(_session: AuthSession): Promise<AuthSession> {
  throw new Error('TODO(baraa): refreshSession is not implemented.');
}
