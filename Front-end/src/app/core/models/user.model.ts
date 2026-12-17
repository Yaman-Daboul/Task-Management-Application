export interface Profile {
  id?: number;
  user_id?: number;
  phone: string;
  address: string | null;
  bio: string | null;
  /** Relative storage path, e.g. "Profiles/abc.jpg". */
  image: string | null;
  date_of_birth?: string | null;
}

/** Raw user returned by login/register. */
export interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
  created_at?: string;
  updated_at?: string;
}

/** User as returned by UserResource (GET /user, GET /allusers). */
export interface UserWithProfile {
  id: number;
  name: string;
  email: string;
  /** Creation date formatted as Y-m-d by the backend. */
  Date: string;
  profile: Profile | null;
}

/** Fields accepted by PUT /profile/{userId}. Send null to clear address, date_of_birth or bio (phone cannot be cleared). */
export interface UpdateProfilePayload {
  phone?: string;
  address?: string | null;
  date_of_birth?: string | null;
  bio?: string | null;
}
