# Roles and Permissions API Integration with React Query

This document describes the integration of roles and permissions APIs with the frontend using React Query for efficient data fetching and caching.

## Overview

The roles and permissions system has been integrated with the following components:

1. **API Service Layer** (`src/services/roles-api.ts`)
2. **Type Definitions** (`src/types/permission.ts`)
3. **Permission Mapping Utilities** (`src/lib/permission-mapper.ts`)
4. **React Query Hooks** (`src/hooks/use-roles.ts`)
5. **React Query Provider** (`src/providers/query-provider.tsx`)
6. **Updated Components** for creating and managing roles

## API Endpoints

### Create Role
- **Endpoint**: `POST /roles`
- **Request Body**:
```json
{
  "name": "teacherr",
  "permissionIds": ["9010a887-4715-42ff-9396-157a76464de6"]
}
```

### Get Roles
- **Endpoint**: `GET /roles`
- **Query Parameters**:
  - `page`: Page number
  - `limit`: Items per page
  - `search`: Search term
  - `status`: Filter by status

### Get Role by ID
- **Endpoint**: `GET /roles/{id}`
- **Response**: Single role with permissions

### Update Role (PUT)
- **Endpoint**: `PUT /roles/{id}`
- **Request Body**: Full role data (same as create)

### Update Role (PATCH)
- **Endpoint**: `PATCH /roles/{id}`
- **Request Body**: Partial role data
```json
{
  "name": "updated-role-name",
  "permissionIds": ["9010a887-4715-42ff-9396-157a76464de6"]
}
```

### Delete Role
- **Endpoint**: `DELETE /roles/{id}`

### Get Permissions
- **Endpoint**: `GET /permissions`
- **Response**: List of available permissions

## React Query Implementation

### Query Provider Setup
- **Provider**: `src/providers/query-provider.tsx`
- **Configuration**: Query client with 5-minute stale time and retry logic
- **DevTools**: React Query DevTools for debugging

### Custom Hooks

#### `useRoles(options)`
- Fetches roles with pagination and filters
- Provides mutations for create, update (PUT), update (PATCH), and delete
- Automatic cache invalidation on mutations
- Loading states for all operations

#### `useRoleById(id)`
- Fetches single role by ID
- Provides update (PUT) and update (PATCH) mutations
- Optimistic updates with cache invalidation

#### `usePermissions()`
- Fetches available permissions
- 10-minute stale time for permissions data

## Components Updated

### 1. New Role Page (`src/app/(dashboard)/users/new-role/page.tsx`)
- Uses React Query for creating roles
- Fetches available permissions with caching
- Maps frontend permission structure to backend format
- Handles loading and error states

### 2. Roles Permissions Page (`src/app/(dashboard)/users/roles-permissions/page.tsx`)
- Uses React Query for fetching roles
- Supports pagination and filtering
- Shows role name, permissions count, and timestamps
- Automatic cache updates

### 3. Edit Role Page (`src/app/(dashboard)/users/edit-role/[id]/page.tsx`)
- **NEW**: Edit role functionality
- Demonstrates both PUT and PATCH methods
- Pre-populates form with existing role data
- Real-time updates with React Query

### 4. Roles Table (`src/app/(dashboard)/users/_components/roles-table.tsx`)
- Updated to display role information from API
- Shows role name, permissions count, creation and update dates

### 5. Table Row Actions (`src/app/(dashboard)/users/_components/table-row-actions.tsx`)
- Integrated delete functionality with React Query
- Edit role link for role management
- Loading states for delete operations

## Permission Mapping

The system includes a mapping utility that converts between:
- **Frontend Structure**: Organized by resource (account, roles, courses, etc.) and action (create, view, edit)
- **Backend Structure**: Permission IDs and names

### Frontend Permission Structure
```typescript
interface Permissions {
  account: { create: boolean; view: boolean; edit: boolean };
  roles: { create: boolean; view: boolean; edit: boolean };
  courses: { create: boolean; view: boolean; edit: boolean };
  // ... more resources
}
```

### Backend Permission Format
```typescript
interface Permission {
  id: string;
  name: string; // e.g., "account:create", "roles:view"
  description?: string;
  resource: string;
  action: string;
}
```

## Usage

### Creating a New Role
1. Navigate to `/users/new-role`
2. Enter role name
3. Select permissions using checkboxes
4. Submit to create role

### Viewing Roles
1. Navigate to `/users/roles-permissions`
2. View list of roles with their permissions
3. Use filters and pagination as needed

## Current Status

The integration is fully implemented with React Query and ready for production use. All hardcoded values have been removed and the system uses real API calls.

## Features Implemented

✅ **React Query Integration**
- Efficient data fetching with caching
- Automatic background refetching
- Optimistic updates
- Error handling and retry logic

✅ **Complete CRUD Operations**
- **CREATE**: POST /roles
- **READ**: GET /roles, GET /roles/{id}, GET /permissions
- **UPDATE**: PUT /roles/{id}, PATCH /roles/{id}
- **DELETE**: DELETE /roles/{id}

✅ **No Hardcoded Values**
- All data comes from API endpoints
- Dynamic permission mapping
- Real-time updates

✅ **Advanced Features**
- Pagination and filtering
- Loading states for all operations
- Toast notifications for success/error
- Edit role page with PUT/PATCH options

## Files Created/Modified

### New Files
- `src/types/permission.ts` - Permission-related type definitions
- `src/services/roles-api.ts` - API service for roles and permissions
- `src/lib/permission-mapper.ts` - Utility for mapping permissions
- `src/hooks/use-roles.ts` - React Query hooks for roles and permissions
- `src/providers/query-provider.tsx` - React Query provider setup
- `src/app/(dashboard)/users/edit-role/[id]/page.tsx` - Edit role page
- `ROLES_API_INTEGRATION.md` - This documentation

### Modified Files
- `src/app/layout.tsx` - Added React Query provider
- `src/app/(dashboard)/users/new-role/page.tsx` - Integrated with React Query
- `src/app/(dashboard)/users/roles-permissions/page.tsx` - Integrated with React Query
- `src/app/(dashboard)/users/_components/roles-table.tsx` - Updated for new data structure
- `src/app/(dashboard)/users/_components/table-row-actions.tsx` - Added edit/delete functionality 