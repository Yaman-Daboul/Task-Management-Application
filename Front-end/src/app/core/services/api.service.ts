import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

/**
 * Thin wrapper around HttpClient. Every feature service goes through it so the
 * base URL (generated from the backend .env) and default headers live in one place.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  /** Full API root, e.g. http://localhost/api */
  readonly baseUrl = `${environment.apiBaseUrl}${environment.apiPrefix}`;

  /** Root without the /api prefix; used to build public storage URLs (profile images). */
  readonly serverUrl = environment.apiBaseUrl;

  get<T>(path: string, params?: QueryParams): Observable<T> {
    return this.http.get<T>(this.buildUrl(path), {
      headers: this.defaultHeaders(),
      params: this.buildParams(params),
    });
  }

  post<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.post<T>(this.buildUrl(path), body, { headers: this.defaultHeaders() });
  }

  put<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.put<T>(this.buildUrl(path), body, { headers: this.defaultHeaders() });
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.buildUrl(path), { headers: this.defaultHeaders() });
  }

  private buildUrl(path: string): string {
    return `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  }

  /** Accept: application/json makes Laravel return JSON validation errors instead of redirects. */
  private defaultHeaders(): HttpHeaders {
    return new HttpHeaders({ Accept: 'application/json' });
  }

  private buildParams(params?: QueryParams): HttpParams {
    let httpParams = new HttpParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    }
    return httpParams;
  }
}
