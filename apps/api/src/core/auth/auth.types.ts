export interface AuthUser {
  id: string;
  role: string;
}

export interface AccessPayload {
  sub: string;
  role: string;
}

export interface RefreshPayload {
  sub: string;
  jti: string;
}
