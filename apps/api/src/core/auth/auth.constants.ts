export const ACCESS_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
export const REFRESH_COOKIE = 'refreshToken';

export const accessSecret = () => process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-me';
export const refreshSecret = () => process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-me';
