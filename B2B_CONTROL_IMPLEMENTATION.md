# B2B Control Implementation for Superadmin Role

## Overview

This implementation adds a B2B Control screen specifically for users with the superadmin role. The feature includes a new menu item in the sidebar and a dedicated page for managing organizations using the B2B Tenant System API.

## Changes Made

### 1. Role Utility Functions (`src/lib/role-utils.ts`)

- Created centralized role checking functions:
  - `isLearnerRole()` - Checks for learner/student roles
  - `isSuperadminRole()` - Checks for superadmin roles (superadmin, Superadmin, super_admin, Super_Admin)
  - `isAdminRole()` - Checks for regular admin roles (non-learner, non-superadmin)

### 2. Menu System Updates (`src/constants/menues.tsx`)

- Added `Building2` icon import from lucide-react
- Created `superadminMenues` array that includes all admin menus plus the new B2B Control menu
- B2B Control menu item:
  - Name: "B2B Control"
  - Icon: Building2
  - Path: "/admin/b2b-control"

### 3. Authentication Updates (`src/hooks/use-auth.ts`)

- Updated imports to include `superadminMenues` and role utility functions
- Modified menu selection logic to use three-tier system:
  - Learners → `userMenues`
  - Superadmins → `superadminMenues`
  - Regular Admins → `adminMenues`

### 4. Signin Page Updates (`src/app/(auth)/signin/page.tsx`)

- Updated imports to include `superadminMenues` and role utility functions
- Modified menu selection and routing logic to handle superadmin role
- All users (learners, superadmins, admins) are redirected to `/admin` except learners who go to `/home`

### 5. Organizations API Integration

- **Types** (`src/types/organization.ts`): Organization interface and filters
- **API Service** (`src/services/organizations-api.ts`): Complete API integration following the B2B Tenant System documentation
- **Hooks** (`src/hooks/use-organizations.ts`): React Query hooks for data fetching

### 6. B2B Control Page Components

- **Main Page** (`src/app/(admin-dashboard)/admin/b2b-control/page.tsx`): Organizations table with API integration
- **Organizations Table** (`_components/organizations-table.tsx`): Table component following resources pattern
- **Organization Actions** (`_components/organization-actions.tsx`): Dropdown menu for view/edit/delete actions
- **Organizations Filters** (`_components/organizations-filters.tsx`): Search and filter functionality
- **Organizations Pagination** (`_components/organizations-pagination.tsx`): Pagination controls

## Features of the B2B Control Page

### Organizations Management

- **API Integration**: Fetches organizations from `/organizations` endpoint
- **Search Functionality**: Debounced search with 3-second delay
- **Pagination**: Full pagination support with page navigation
- **Table Display**: Shows organization name, email, status, and creation date
- **Status Indicators**: Color-coded status badges (active/inactive)
- **Actions Menu**: View, edit, and delete options for each organization

### UI Consistency

- Follows the exact same pattern as the Resources page
- Uses consistent styling, spacing, and component structure
- Maintains the same table layout, filters, and pagination design
- Responsive design that works across different screen sizes

### API Endpoints Used

- `GET /organizations` - Fetch all organizations with pagination and search
- `GET /organizations/{id}` - Get specific organization details
- `POST /organizations` - Create new organization
- `PATCH /organizations/{id}` - Update organization
- `DELETE /organizations/{id}` - Delete organization

## Role-Based Access Control

The implementation ensures that:

1. Only users with superadmin role see the B2B Control menu
2. Regular admins see the standard admin menu without B2B Control
3. Learners see only the learner menu
4. Role checking is centralized and consistent across the application

## API Integration Details

### Query Parameters

- `page`: Page number for pagination
- `limit`: Number of items per page (default: 10)
- `search`: Search term for filtering organizations

### Response Structure

```json
{
  "organizations": [
    {
      "organizationId": "uuid",
      "name": "Organization Name",
      "email": "contact@organization.com",
      "status": "active",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 10,
  "totalPages": 3
}
```

## Testing

To test the implementation:

1. Log in with a superadmin account
2. Verify that "B2B Control" appears in the sidebar
3. Click on "B2B Control" to access the organizations table
4. Test search functionality
5. Test pagination
6. Verify that regular admin accounts do not see the B2B Control menu

## Future Enhancements

The B2B Control page is designed to be easily extensible with:

- Organization creation and editing forms
- Organization admin management
- Advanced filtering options (by status, date range, etc.)
- Bulk operations (select multiple organizations)
- Export functionality
- Organization analytics and reporting
