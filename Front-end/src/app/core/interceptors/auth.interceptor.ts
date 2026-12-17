import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

/**
 * Adds the Bearer token to every request sent to our API, and logs the user out
 * when the server answers 401 for a request that carried a token.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const api = inject(ApiService);
  const auth = inject(AuthService);

  if (!request.url.startsWith(api.baseUrl)) {
    return next(request);
  }

  const token = auth.token();
  const authorizedRequest = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      if (token && error instanceof HttpErrorResponse && error.status === 401) {
        auth.handleUnauthorized();
      }
      return throwError(() => error);
    }),
  );
};
