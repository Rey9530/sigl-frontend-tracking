import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { TokenStorageService } from '../services/token-storage.service';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorageService);
  const authService = inject(AuthService);

  const isPortalEndpoint = req.url.startsWith(`${environment.apiUrl}/portal`);
  const isPublicEndpoint =
    req.url.includes('/portal/auth/login') || req.url.includes('/portal/auth/register');

  if (isPortalEndpoint && !isPublicEndpoint) {
    const token = tokenStorage.getToken();
    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && isPortalEndpoint && !isPublicEndpoint) {
        authService.logout();
      }
      return throwError(() => error);
    }),
  );
};
