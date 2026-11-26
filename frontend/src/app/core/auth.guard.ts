import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.currentUser().pipe(
    map((user) => user ? true : router.createUrlTree(['/login'], {
      queryParams: { redirect: state.url }
    }))
  );
};
