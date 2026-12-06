# Design Document: Community Core

## User Stories
1. As a resident, I want to join my estate's community, so that I see what's happening there.
2. As a community admin, I want to edit the community description, so that new members know what it's for.
3. As a member, I want to list my skills on my profile, so that others can find me for work.
4. As a member, I want to search communities by name, so that I can find the one I'm looking for.
5. As a member, I want to view a single community, so that I can read what it is about before joining.
6. As a platform admin, I want to create a community, so that people can start gathering around a topic.
7. As a community moderator, I want to remove posts and handle reports, so that the community stays safe.
8. As a member, I want to sign in securely and stay signed in, so that I do not have to log in every few minutes.

## Roles
| Level | Role | Can do |
|-------|------|--------|
| Platform | member | Use the platform, join communities, edit their own profile |
| Platform | admin | Everything, including managing any community or user |
| Community | member | See and take part in that community |
| Community | moderator | Remove posts and handle reports in that community |
| Community | admin | Edit that community and manage its members |

## Entities
### User
- id, email, displayName, role (member | admin), createdAt
- passwordHash (hidden, bcrypt) and refreshTokenHash (hidden, SHA-256 of the current refresh token)
- profile (embedded): bio, location, skills (list of name, verified, source)

### Community
- id, name, slug, description, type (estate | school | cooperative | other), createdBy, createdAt
- slug is unique and made from the name; name and description have a text index

### Membership
- id, user, community, role (member | moderator | admin), joinedAt
- unique together: user + community

### Notification
- id, userId, message, read, createdAt

### AuditLog
- id, actorId, action, target, createdAt

## Authentication
- Access token: JWT, 15 minutes, sent as `Authorization: Bearer <token>`.
- Refresh token: JWT, 7 days, stored in an httpOnly cookie (path `/api/auth`), rotated on every refresh.
  Only its SHA-256 hash is stored. Reusing an old token revokes the session.
- Every route needs a valid access token unless marked `@Public()`.
- `@CurrentUser()` gives the signed-in user. `@CommunityRoles()` with `CommunityRolesGuard` checks the user's role in the community.

## API
| Method | URL | Access | What it does |
|--------|-----|--------|--------------|
| POST | /api/auth/register | public | Create an account and sign in |
| POST | /api/auth/login | public | Sign in |
| POST | /api/auth/refresh | cookie | Get a new access token and rotate the refresh token |
| POST | /api/auth/logout | cookie | Revoke the refresh token |
| GET | /api/users/me | signed in | Get my own user and profile |
| GET | /api/users/:id | signed in | Get one user (404 if missing) |
| GET | /api/communities?search=umoja | public | List communities, optionally filtered |
| GET | /api/communities/:id | public | Get one community (404 if missing) |
| POST | /api/communities | signed in | Create a community; I become its admin |
| PATCH | /api/communities/:id | community admin | Edit a community |
| POST | /api/communities/:id/members | signed in | Join a community as me |

## Relationships
- One User can have many Memberships.
- One Community can have many Memberships.
- Each Membership links one User to one Community.
- The user who creates a community becomes its admin.
- One User can receive many Notifications.
- One User can perform many actions recorded in AuditLog.
- A User has one Profile, which contains a bio, location and skills.

## Where things are (Week 3)
- Auth module: apps/api/src/core/auth/ (auth.service.ts, auth.controller.ts, jwt.strategy.ts, jwt-auth.guard.ts)
- Decorators: apps/api/src/core/auth/decorators/ (public.decorator.ts, current-user.decorator.ts)
- Hidden fields passwordHash and refreshTokenHash: apps/api/src/core/users/user.schema.ts
- CommunityRolesGuard and @CommunityRoles(): apps/api/src/core/communities/guards/
- Protected route: PATCH /api/communities/:id in communities.controller.ts
- Tests: apps/api/test/auth.e2e-spec.ts
- Hidden fields passwordHash and refreshTokenHash (select: false): apps/api/src/core/users/user.schema.ts
- Hidden-field reads and writes: apps/api/src/core/users/users.service.ts