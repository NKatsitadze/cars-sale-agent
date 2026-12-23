export const SIGN_IN_ROUTE = '/sign-in';
export const HOME_ROUTE = '/';
export const DEFAULT_AUTHENTICATED_ROUTE = '/dashboard';
export const SELL_ROUTE = '/sell';
export const PRIVACY_ROUTE = '/privacy';

/** Pages only for signed-out users; signed-in users are redirected away. */
export const AUTH_ROUTES = [SIGN_IN_ROUTE];

/** Page prefixes that require a session. Keep in sync with the `(protected)` route group. */
export const PROTECTED_ROUTES = ['/dashboard', '/sell', '/sign'];
