import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="page">
      <h1>Kitsune</h1>

      @if (auth.status() === 'unknown') {
        <p>Checking session…</p>
      } @else if (auth.isAuthenticated()) {
        <p>
          Signed in as <strong>{{ displayName() }}</strong>
          @if (auth.user()?.email) {
            <span>({{ auth.user()?.email }})</span>
          }
        </p>

        <button type="button" (click)="onLogout()">Sign out</button>
      } @else {
        <p>You are not signed in.</p>
        <button type="button" (click)="auth.beginDiscordLogin()">Sign in with Discord</button>
      }
    </main>
  `,
  styles: [
    `
      .page {
        padding: 1rem;
      }
      button {
        margin-top: 0.75rem;
      }
    `
  ]
})
export class HomePage {
  protected readonly auth = inject(AuthService);

  protected readonly displayName = computed(() => {
    const user = this.auth.user();
    return user?.globalName ?? user?.username ?? user?.id ?? 'Unknown';
  });

  async onLogout(): Promise<void> {
    await this.auth.logout();
  }
}
