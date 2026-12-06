import { effect, inject, Service, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

const POLL_INTERVAL_MS = 10_000;

@Service()
export class AccountStatusService {
  readonly disabledDialogVisible = signal(false);

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private pollInterval?: ReturnType<typeof setInterval>;

  constructor() {
    effect(() => {
      const token = this.authService.token();

      untracked(() => (token ? this.startPolling() : this.stopPolling()));
    });
  }

  markDisabled(): void {
    if (!this.authService.token()) return;

    this.stopPolling();
    this.disabledDialogVisible.set(true);
  }

  async logout(): Promise<void> {
    this.stopPolling();
    this.disabledDialogVisible.set(false);
    this.authService.logout();

    await this.router.navigate(['/login']);
  }

  private startPolling(): void {
    this.stopPolling();
    this.check();

    this.pollInterval = setInterval(() => this.check(), POLL_INTERVAL_MS);
  }

  private stopPolling(): void {
    if (!this.pollInterval) return;

    clearInterval(this.pollInterval);
    this.pollInterval = undefined;
  }

  private check(): void {
    if (!this.authService.token() || this.disabledDialogVisible()) return;

    this.authService.checkStatus().subscribe({
      next: (response) => {
        if (response?.user?.isActive === false) {
          this.markDisabled();
        }
      },
      error: (error) => {
        if (error?.status === 403 && error?.error?.code === 'ACCOUNT_DISABLED') {
          this.markDisabled();
        }
      },
    });
  }
}
