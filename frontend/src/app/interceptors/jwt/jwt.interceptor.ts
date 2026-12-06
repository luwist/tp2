import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@app/services/auth/auth.service';
import { AccountStatusService } from '@app/services/account-status/account-status.service';
import { catchError, throwError } from 'rxjs';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).getToken();
  const accountStatus = inject(AccountStatusService);

  console.log('INTERCEPTOR', req.url, 'token:', token);

  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(
    catchError((error) => {
      if (error?.status === 403 && error?.error?.code === 'ACCOUNT_DISABLED') {
        accountStatus.markDisabled();
      }

      return throwError(() => error);
    }),
  );
};
