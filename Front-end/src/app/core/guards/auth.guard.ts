import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/** Allows only logged-in users; everyone else is sent to /login (and returned afterwards). */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Allows only guests (login/register pages); logged-in users are sent to the app. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // نوجّه مباشرة إلى /tasks (وليس "/") لتفادي أي إعادة توجيه إضافية.
  return auth.isAuthenticated() ? router.createUrlTree(['/tasks']) : true;
};
