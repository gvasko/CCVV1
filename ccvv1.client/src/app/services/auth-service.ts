import { computed, Service, signal } from '@angular/core';

import {
  MsalService,
  MsalBroadcastService,
  MSAL_GUARD_CONFIG,
  MsalGuardConfiguration,
} from '@azure/msal-angular';
import {
  AuthenticationResult,
  InteractionStatus,
  PopupRequest,
  RedirectRequest,
  EventMessage,
  EventType,
} from '@azure/msal-browser';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { DestroyRef, inject } from '@angular/core';

@Service()
export class AuthService {
  private destroyRef = inject(DestroyRef);
  private msalGuardConfig = inject<MsalGuardConfiguration>(MSAL_GUARD_CONFIG);
  private msalService = inject(MsalService);
  private msalBroadcastService = inject(MsalBroadcastService);

  // 1. Tracks if MSAL is currently doing a redirect or login popup
  private isInteractionNone = signal(false);

  // 2. Tracks the actual account list count inside MSAL
  private accountCount = signal(0);

  // 3. Expose synchronous, reactive states for your app components/guards
  readonly isIframe = window !== window.parent && !window.opener;

  readonly isLoggedIn = computed(() => {
    return this.accountCount() > 0 && this.isInteractionNone();
  });

  init() {
    // Crucial: Always register the redirect handler first
    this.msalService.handleRedirectObservable().subscribe({
      next: () => this.updateAccountState(),
      error: (err) => console.error('MSAL Redirect Error:', err)
    });

    // Update account state on critical MSAL timeline events
    this.msalBroadcastService.msalSubject$
      .pipe(
        filter((msg: EventMessage) =>
          msg.eventType === EventType.LOGIN_SUCCESS ||
          msg.eventType === EventType.LOGOUT_SUCCESS ||
          msg.eventType === EventType.INITIALIZE_END
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.updateAccountState();
      });

    // Monitor interaction status to ensure we aren't mid-login loop
    this.msalBroadcastService.inProgress$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((status: InteractionStatus) => {
        this.isInteractionNone.set(status === InteractionStatus.None);
        this.updateAccountState();
      });
  }

  private updateAccountState() {
    const accounts = this.msalService.instance.getAllAccounts();
    this.accountCount.set(accounts.length);

    if (accounts.length > 0) {
      this.checkAndSetActiveAccount();
    }
  }

  private checkAndSetActiveAccount() {
    if (!this.msalService.instance.getActiveAccount() && this.accountCount() > 0) {
      this.msalService.instance.setActiveAccount(this.msalService.instance.getAllAccounts()[0]);
    }
  }

  loginRedirect() {
    if (this.msalGuardConfig.authRequest) {
      this.msalService.loginRedirect({
        ...this.msalGuardConfig.authRequest,
      } as RedirectRequest);
    } else {
      this.msalService.loginRedirect();
    }
  }

  // loginPopup() {
  //   if (this.msalGuardConfig.authRequest) {
  //     this.authService
  //       .loginPopup({ ...this.msalGuardConfig.authRequest } as PopupRequest)
  //       .subscribe((response: AuthenticationResult) => {
  //         this.authService.instance.setActiveAccount(response.account);
  //       });
  //   } else {
  //     this.authService
  //       .loginPopup()
  //       .subscribe((response: AuthenticationResult) => {
  //         this.authService.instance.setActiveAccount(response.account);
  //       });
  //   }
  // }

  logout(popup?: boolean) {
    if (popup) {
      this.msalService.logoutPopup({
        mainWindowRedirectUri: '/',
      });
    } else {
      this.msalService.logoutRedirect();
    }
  }

}
