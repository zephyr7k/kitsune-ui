import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-auth-callback-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="page" aria-busy="true">
      <h1>Signing you in…</h1>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }
    </main>
  `,
  styles: [
    `
      .page {
        padding: 1rem;
      }
      .error {
        margin-top: 0.75rem;
      }
    `
  ]
})
export class AuthCallbackPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly error = signal<string | null>(null);

  constructor() {
    void this.finishLogin();
  }

  private async finishLogin(): Promise<void> {
    await this.auth.refreshMe();

    if (!this.auth.isAuthenticated()) {
      this.error.set('Login failed. Please try again.');
      await this.router.navigateByUrl('/', { replaceUrl: true });
      return;
    }

    const redirectTo = this.auth.consumePostLoginRedirectUrl();
    await this.router.navigateByUrl(redirectTo, { replaceUrl: true });
  }
}
