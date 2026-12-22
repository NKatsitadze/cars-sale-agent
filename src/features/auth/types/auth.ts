import { type User } from '@/features/auth/types/user';

export type SessionData = {
  sessionId: string;
  user: User;
  createdAt: number;
};

export type AccessTokenPayload = {
  sessionId: string;
};

export type AuthErrorCode = 'LINK_NOT_CONFIRMED' | 'RATE_LIMITED' | 'UNKNOWN';

export type AuthUserResponse = {
  user: User;
};

export type TelegramSignInServiceParams = { token: string };

export type AuthState = {
  user: User | null;
  loading: boolean;
  error: AuthErrorCode | null;
};

export type AuthActions = {
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: AuthErrorCode | null) => void;
};

export type AuthStore = AuthState & AuthActions;

/** The one-time link a seller opens in Telegram to sign in. */
export type TelegramSignInLink = { token: string; url: string };

export type TelegramSignInStep = 'idle' | 'waiting' | 'signing-in' | 'expired';
