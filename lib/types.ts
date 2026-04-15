/**
 * Shared TypeScript types cho QLK-Support.
 */

export type UserRole = 'user' | 'admin';

export type RequestType = 'bug' | 'feature' | 'update' | 'improvement';

export type RequestPriority = 'critical' | 'urgent' | 'improvement';

export type RequestStatus =
  | 'new'
  | 'received'
  | 'in_progress'
  | 'done'
  | 'rejected'
  | 'archived';

export interface User {
  id: string;
  discord_id: string;
  username: string;
  display_name: string | null;
  avatar: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface AdminAccount {
  id: string;
  username: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export interface RequestImage {
  id: string;
  request_id: string;
  image_url: string;
  file_name: string;
  file_size: number;
  created_at: string;
}

export interface FeatureRequest {
  id: string;
  request_number: number;
  user_id: string;
  type: RequestType;
  title: string;
  description: string;
  priority: RequestPriority;
  status: RequestStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

export interface StatusHistory {
  id: string;
  request_id: string;
  old_status: RequestStatus | null;
  new_status: RequestStatus;
  changed_by: string | null;
  note: string | null;
  created_at: string;
}

/**
 * JWT session payload stored in HTTP-only cookie.
 */
export interface SessionPayload {
  sub: string; // user id
  discord_id?: string;
  username: string;
  avatar?: string | null;
  role: UserRole;
  auth_method: 'discord' | 'admin_credentials';
  iat?: number;
  exp?: number;
}

// Discord OAuth2 types
export interface DiscordTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
}

export interface DiscordUser {
  id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
  discriminator: string;
}
