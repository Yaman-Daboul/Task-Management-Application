import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';

import { API_ENDPOINTS } from '../config/api-endpoints';
import { Profile, UpdateProfilePayload } from '../models/user.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly api = inject(ApiService);

  /** Resolves with null when the user has no profile yet (HTTP 404). */
  getProfile(userId: number): Observable<Profile | null> {
    return this.api.get<Profile>(API_ENDPOINTS.profile.detail(userId)).pipe(
      catchError((error: unknown) =>
        error instanceof HttpErrorResponse && error.status === 404 ? of(null) : throwError(() => error),
      ),
    );
  }

  /** Sent as multipart/form-data because the profile image is required. */
  createProfile(formData: FormData): Observable<Profile> {
    return this.api
      .post<{ profile: Profile }>(API_ENDPOINTS.profile.create, formData)
      .pipe(map((response) => response.profile));
  }

  /** Owner is taken from the token by the backend, so no user_id is sent. Send null to clear optional fields. */
  updateProfile(userId: number, payload: UpdateProfilePayload): Observable<Profile> {
    return this.api.put<Profile>(API_ENDPOINTS.profile.update(userId), payload);
  }

  /** Replaces the profile image of the current user (multipart field: image). */
  updateProfileImage(image: File): Observable<Profile> {
    const formData = new FormData();
    formData.append('image', image);
    return this.api
      .post<{ profile: Profile }>(API_ENDPOINTS.profile.image, formData)
      .pipe(map((response) => response.profile));
  }

  /** Public URL of a stored image (requires `php artisan storage:link` on the backend). */
  imageUrl(imagePath: string | null | undefined): string | null {
    return imagePath ? `${this.api.serverUrl}/storage/${imagePath}` : null;
  }
}
