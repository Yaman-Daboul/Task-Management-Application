import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap } from 'rxjs';

import { API_ENDPOINTS } from '../config/api-endpoints';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '../models/auth.model';
import { User } from '../models/user.model';
import { ApiService } from './api.service';

const TOKEN_STORAGE_KEY = 'tm-token';
const USER_STORAGE_KEY = 'tm-user';

/**
 * Handles login, register and logout, and keeps the session (token + user)
 * in memory and in localStorage so it survives a page refresh.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  private readonly tokenState = signal<string | null>(this.readStorage(TOKEN_STORAGE_KEY));
  private readonly userState = signal<User | null>(this.readStoredUser());

  readonly token = this.tokenState.asReadonly();
  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenState() !== null);

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.api
      .post<LoginResponse>(API_ENDPOINTS.auth.login, credentials)
      .pipe(tap((response) => this.saveSession(response.token, response.user)));
  }

  /** The backend does not return a token on register, so the user logs in afterwards. */
  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.api.post<RegisterResponse>(API_ENDPOINTS.auth.register, payload);
  }

  /** Revokes the token on the server (errors are ignored), then clears the session locally. */
  logout(): void {
    this.api
      .post<unknown>(API_ENDPOINTS.auth.logout)
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.clearSession();
        void this.router.navigate(['/login']);
      });
  }

  /** Called by the interceptor when the server rejects the token (HTTP 401). */
  handleUnauthorized(): void {
    if (!this.isAuthenticated()) {
      return;
    }
    this.clearSession();
    void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  private saveSession(token: string, user: User): void {
    this.tokenState.set(token);
    this.userState.set(user);
    this.writeStorage(TOKEN_STORAGE_KEY, token);
    this.writeStorage(USER_STORAGE_KEY, JSON.stringify(user));
  }

  private clearSession(): void {
    this.tokenState.set(null);
    this.userState.set(null);
    this.removeStorage(TOKEN_STORAGE_KEY);
    this.removeStorage(USER_STORAGE_KEY);
  }

  private readStoredUser(): User | null {
    const raw = this.readStorage(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  private readStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // التخزين المحلي غير متاح، ستبقى الجلسة في الذاكرة فقط.
    }
  }

  private removeStorage(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // نتجاهل الخطأ.
    }
  }
}
