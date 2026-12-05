# Design Document: Community Core

## User Stories
1. As a resident, I want to join my estate's community, so that I see what's happening there.
2. As a community admin, I want to edit the community description, so that new members know what it's for.
3. As a member, I want to list my skills on my profile, so that others can find me for work.
4. As a member, I want to search communities by name, so that I can find the one I'm looking for.
5. As a member, I want to view a single community, so that I can read what it is about before joining.
6. As a platform admin, I want to create a community, so that people can start gathering around a topic.
7. As a community moderator, I want to remove posts and handle reports, so that the community stays safe.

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
- id, email, password (hashed), displayName,platformRole,

- profile: bio, location, skills (list)

### Community
- id, name, slug, description, type (public | private), createdBy, createdAt

### Membership
- id, userId, communityId, communityRole, joinedAt

### Notification
- id, userId, message, read, createdAt

### AuditLog
- id, actorId, action, target, createdAt

## API
| Method | URL | What it does |
|--------|-----|--------------|
| GET | /api/communities?search=umoja | List communities, optionally filtered |
| GET | /api/communities/:id | Get one community |
| POST | /api/communities | Create a community (body: `name`, `creatorId`) |
| PATCH | /api/communities/:id | Edit a community (community admins only) |
| POST | /api/communities/:id/members | Add a member (body: `{ userId }`) |
| POST | /api/users | Create a user |
| GET | /api/users/:id | Get one user |
| GET | /api/users/me | Get my own user and profile |
| PATCH | /api/users/me/profile | Edit my profile |

## Relationships
- One User can have many Memberships.
- One Community can have many Memberships.
- Each Membership links one User to one Community.
- One User can receive many Notifications.
- One User can perform many actions recorded in AuditLog.
- A User has one Profile, which contains a bio, location and skills.
