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
- id, email, displayName, role (member | admin), createdAt
- password (hashed): added later, not in the Week 2 schema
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

## API
| Method | URL | What it does |
|--------|-----|--------------|
| GET | /api/communities?search=umoja | List communities, optionally filtered |
| GET | /api/communities/:id | Get one community (404 if missing) |
| POST | /api/communities | Create a community (body: `name`, `type`, `createdBy`) |
| PATCH | /api/communities/:id | Edit a community (community admins only) |
| POST | /api/communities/:id/members | Add a member (body: `{ userId }`) |
| POST | /api/users | Create a user |
| GET | /api/users/:id | Get one user (404 if missing) |
| GET | /api/users/me | Get my own user and profile |
| PATCH | /api/users/me/profile | Edit my profile |

## Relationships
- One User can have many Memberships.
- One Community can have many Memberships.
- Each Membership links one User to one Community.
- The user who creates a community becomes its admin.
- One User can receive many Notifications.
- One User can perform many actions recorded in AuditLog.
- A User has one Profile, which contains a bio, location and skills.