# Roles API Structure Update

## Overview

The roles API (`GET /api/roles`) has been updated to return a new structure with `persona` and `allowedPermissions` fields. This document describes the changes made to adapt the frontend to this new structure.

## New API Structure

The roles API now returns:

```typescript
{
  code: number;
  status: string;
  message: string;
  data: {
    items: RoleWithPermissions[];
    total: number;
    _timezone: string;
  };
}
```

Each role item has:
- `persona`: string (role name/identifier)
- `allowedPermissions`: Detailed nested permission structure

### Permission Structure

The `allowedPermissions` structure uses PascalCase and nested objects:

```typescript
{
  User: {
    Account?: { Create, View, Edit, Delete, List },
    Roles?: { Create, Edit, Delete, View, List },
    Profile: { View, Edit }
  },
  Course: {
    Courses: { Create?, View, Edit?, Delete?, List?, Publish?, Enroll? },
    Content?: { View, Create?, Edit?, Delete? },
    Assessment?: { View, Take?, Grade?, Create?, Edit?, Delete? }
  },
  Dashboard: {
    Admin?: { View },
    Instructor?: { View },
    Coach?: { View },
    Learner?: { View }
  },
  // ... other modules
}
```

## Frontend Changes

### 1. Type Definitions Updated (`src/types/permission.ts`)

- Added detailed type definitions for all permission structures:
  - `UserAccountPermissions`
  - `UserProfilePermissions`
  - `CoursePermissions`
  - `DashboardPermissions`
  - `LearnerPermissions`
  - `CoachingPermissions`
  - `AllowedPermissions` (main structure)

- Updated `RoleWithPermissions` to include:
  - `persona: string` (required)
  - `allowedPermissions: AllowedPermissions` (required)
  - Legacy fields for backward compatibility

- Updated `GetRolesApiResponse` to include `_timezone` field

### 2. Roles API Service Updated (`src/services/roles-api.ts`)

- Added support for `system_roles` parameter (normalized to `system_role`)
- Added automatic conversion from `allowedPermissions` to `permissions` for backward compatibility
- Maps `persona` to `name` if `name` is not available

### 3. Permission Helpers Updated (`src/lib/whoami-permissions.ts`)

- Added `canViewOwnProfile()`: Checks `User.Profile.View` permission
- Added `canEditOwnProfile()`: Checks `User.Profile.Edit` permission

## Important: Profile Permission Issue

**The backend `/api/profile` endpoint currently checks for `user.account.view` permission, but it should check `User.Profile.View` instead.**

### Current Problem

When a learner tries to view their profile:
```http
GET /api/profile
```

They receive:
```json
{
  "code": 403,
  "status": "error",
  "message": "Missing required permissions: user.account.view"
}
```

### Expected Behavior

The `/api/profile` endpoint should:
1. Check for `User.Profile.View` permission (PascalCase format matching the new structure)
2. OR allow any authenticated user to view their own profile without special permissions

### Permission Distinction

- `User.Profile.View` - View own profile (should be default for all authenticated users)
- `User.Account.View` - View other users' accounts (admin functionality)
- `User.Profile.View.Others` - View other users' profiles (if needed)

## Backend Action Required

The backend needs to update the `/api/profile` endpoint permission check from:
- ❌ `user.account.view` (lowercase, wrong permission)
- ✅ `User.Profile.View` (PascalCase, correct permission for own profile)

Or implement logic to allow users to view their own profile without requiring `User.Account.View` permission.

## Frontend Status

✅ **Frontend is ready** - All types and services have been updated to work with the new structure. The frontend will work correctly once the backend permission check is fixed.

## Testing

After backend fix, verify:
1. Learner can access `/api/profile` endpoint
2. Profile page loads correctly
3. `canViewOwnProfile()` returns `true` for learners with `User.Profile.View` permission
4. Roles API returns data in the new structure with `persona` and `allowedPermissions`


