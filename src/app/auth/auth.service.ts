import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import type { AuthStatus, AuthUser } from './auth-user';

const POST_LOGIN_REDIRECT_KEY = 'kitsune.postLoginRedirect';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly user = signal<AuthUser | null>(null);
  readonly status = signal<AuthStatus>('unknown');

  readonly isAuthenticated = computed(() => this.status() === 'authenticated');

  async refreshMe(): Promise<void> {
    try {
      const me = await firstValueFrom(this.http.get<AuthUser>('/api/auth/me'));
      this.user.set(me);
      this.status.set('authenticated');
    } catch (e: unknown) {
      this.user.set(null);

      if (e instanceof HttpErrorResponse && e.status === 401) {
        this.status.set('unauthenticated');
        return;
      }

      // Treat unknown/network errors as unauthenticated for now.
      this.status.set('unauthenticated');
    }
  }

  beginDiscordLogin(): void {
    sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, this.router.url);

    // This hits the API via the dev proxy (same-origin), so cookies + redirects work without CORS.
    const returnUrl = encodeURIComponent('/auth/callback');
    window.location.assign(`/api/auth/discord/login?returnUrl=${returnUrl}`);
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post('/api/auth/logout', {}));
    } finally {
      this.user.set(null);
      this.status.set('unauthenticated');
    }
  }

  consumePostLoginRedirectUrl(): string {
    const url = sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY);
    sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
    return url && url.startsWith('/') ? url : '/';
  }
}
