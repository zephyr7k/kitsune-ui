export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated';

export interface AuthUser {
  readonly id: string;
  readonly username: string | null;
  readonly email: string | null;
  readonly globalName: string | null;
  readonly avatar: string | null;
}
