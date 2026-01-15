import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { TokenStorageService } from './token-storage.service';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  AuthError,
  CustomerProfile,
} from '../../shared/models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly apiUrl = `${environment.apiUrl}/portal/auth`;

  private readonly _currentUser = signal<CustomerProfile | null>(null);
  private readonly _isAuthenticated = signal<boolean>(false);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = this._isAuthenticated.asReadonly();

  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const user = this.tokenStorage.getUser();
    const token = this.tokenStorage.getToken();
    if (user && token) {
      this._currentUser.set(user);
      this._isAuthenticated.set(true);
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((response) => {
        this.tokenStorage.saveToken(response.access_token);
        this.tokenStorage.saveUser(response.cliente);
        this._currentUser.set(response.cliente);
        this._isAuthenticated.set(true);
      }),
      catchError((error) => this.handleError(error)),
    );
  }

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http
      .post<RegisterResponse>(`${this.apiUrl}/register`, data)
      .pipe(catchError((error) => this.handleError(error)));
  }

  getProfile(): Observable<CustomerProfile> {
    return this.http.get<CustomerProfile>(`${this.apiUrl}/me`).pipe(
      tap((profile) => {
        this.tokenStorage.saveUser(profile);
        this._currentUser.set(profile);
      }),
      catchError((error) => this.handleError(error)),
    );
  }

  logout(): void {
    this.tokenStorage.clear();
    this._currentUser.set(null);
    this._isAuthenticated.set(false);
    this.router.navigate(['/portal/login']);
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error inesperado';

    if (error.status === 401) {
      errorMessage = 'Credenciales invalidas';
    } else if (error.status === 403) {
      errorMessage = error.error?.message || 'Cuenta no verificada o suspendida';
    } else if (error.status === 400) {
      errorMessage = error.error?.message || 'Datos invalidos';
    } else if (error.status === 409) {
      errorMessage = 'El email o telefono ya esta registrado';
    } else if (error.status === 429) {
      errorMessage = 'Demasiados intentos. Espera un momento.';
    } else if (error.status === 0) {
      errorMessage = 'No se pudo conectar con el servidor';
    }

    const authError: AuthError = {
      status: error.status,
      message: errorMessage,
    };

    return throwError(() => authError);
  }
}
