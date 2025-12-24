# Users API Query Parameters Documentation

## Overview
This document describes all query parameters supported by the `/api/users` endpoint for filtering and paginating user data.

## Query Parameters

### Pagination Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `page` | `number` | No (default: 1) | Page number for pagination (1-indexed) | `1`, `2`, `3` |
| `limit` | `number` | No (default: 10) | Number of items per page | `10`, `25`, `50`, `100` |

### Search Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `search` | `string` | No | General search across multiple user fields (name, email, etc.) | `"john"`, `"john@example.com"` |
| `name` | `string` | No | Filter by user's full name (partial match supported) | `"John Doe"`, `"John"` |
| `phoneNumber` | `string` | No | Filter by phone number (partial match supported) | `"+1234567890"`, `"1234"` |

### Filter Parameters

| Parameter | Type | Required | Description | Example Values |
|-----------|------|----------|-------------|----------------|
| `role` | `string` | No | Filter by role name (exact match) | `"Student"`, `"Instructor"`, `"Admin"`, `"Superadmin"` |
| `department` | `string` | No | Filter by department (exact match) | `"Engineering"`, `"Sales"`, `"Marketing"` |
| `status` | `string` | No | Filter by user account status | `"Active"`, `"Inactive"` |
| `employmentStatus` | `string` | No | Filter by employment status | `"employed-full-time"`, `"employed-part-time"`, `"unemployed"` |
| `organizationId` | `string` | No | Filter by organization ID (UUID) | `"def311e3-c619-4876-b547-b2e376a6aaba"` |

### Date Range Parameters

| Parameter | Type | Required | Description | Format | Example |
|-----------|------|----------|-------------|--------|---------|
| `joinDateFrom` | `string` | No | Filter users who joined on or after this date | `YYYY-MM-DD` (ISO 8601 date) | `"2024-01-01"` |
| `joinDateTo` | `string` | No | Filter users who joined on or before this date | `YYYY-MM-DD` (ISO 8601 date) | `"2024-12-31"` |

## Parameter Behavior

### Optional Parameters
- All filter parameters are optional
- If a parameter is not provided or is an empty string, it should be ignored (no filtering applied)
- Multiple filters can be combined (AND logic)

### Date Range Logic
- `joinDateFrom` and `joinDateTo` can be used independently or together
- If only `joinDateFrom` is provided: filter users who joined on or after that date
- If only `joinDateTo` is provided: filter users who joined on or before that date
- If both are provided: filter users who joined within the date range (inclusive)

### Status Values
- `status`: `"Active"` or `"Inactive"` (case-sensitive)
- If not provided or empty, return users regardless of status

### Employment Status Values
- `employmentStatus`: 
  - `"employed-full-time"`
  - `"employed-part-time"`
  - `"unemployed"`
- If not provided or empty, return users regardless of employment status

### Organization Filter
- `organizationId`: UUID string of the organization
- Only superadmins can filter by organization
- Organizational admins automatically see only their organization's users (handled by backend authorization)
- If not provided or empty, return users from all organizations (for superadmins)

## Example API Requests

### Basic Pagination
```
GET /api/users?page=1&limit=10
```

### Search by Name
```
GET /api/users?page=1&limit=10&name=John
```

### Filter by Role and Status
```
GET /api/users?page=1&limit=10&role=Student&status=Active
```

### Filter by Date Range
```
GET /api/users?page=1&limit=10&joinDateFrom=2024-01-01&joinDateTo=2024-12-31
```

### Multiple Filters Combined
```
GET /api/users?page=1&limit=25&role=Instructor&status=Active&employmentStatus=employed-full-time&joinDateFrom=2024-01-01
```

### Superadmin Filtering by Organization
```
GET /api/users?page=1&limit=10&organizationId=def311e3-c619-4876-b547-b2e376a6aaba&status=Active
```

### Complex Search with Multiple Filters
```
GET /api/users?page=2&limit=50&search=john&role=Student&status=Active&joinDateFrom=2024-01-01&joinDateTo=2024-06-30&phoneNumber=123
```

## Response Format

The API should return a response in the following format:

```json
{
  "code": 200,
  "status": "success",
  "message": "Users retrieved successfully",
  "data": {
    "items": [
      {
        "userId": "string",
        "email": "string",
        "fullName": "string",
        "firstName": "string",
        "lastName": "string",
        "phoneNumber": "string",
        "department": "string",
        "joinDate": "YYYY-MM-DD",
        "status": 1, // 1 for Active, 0 for Inactive
        "roleId": "string",
        "roles": [
          {
            "id": "string",
            "name": "string"
          }
        ],
        "userOrganizations": [
          {
            "organizationId": "string",
            "organizationName": "string",
            "isAdmin": boolean,
            "role": "string",
            "status": "string"
          }
        ],
        "dateCreated": "ISO 8601 datetime",
        // ... other user fields
      }
    ],
    "total": 100, // Total number of users matching filters
    "page": 1, // Current page number
    "limit": 10, // Items per page
    "totalPages": 10 // Total number of pages
  }
}
```

## Notes for Backend Implementation

1. **Pagination**: Always required. Default to `page=1` and `limit=10` if not provided.

2. **Search vs Specific Filters**: 
   - `search` parameter should search across multiple fields (name, email, username, etc.)
   - Specific filters like `name`, `phoneNumber` should only filter their respective fields

3. **Date Format**: All dates are in `YYYY-MM-DD` format (ISO 8601 date, not datetime).

4. **Case Sensitivity**: 
   - Role names, status values should be case-sensitive
   - Search and name filters can be case-insensitive for better UX

5. **Partial Matching**: 
   - `name` and `phoneNumber` should support partial matching (LIKE/contains)
   - `search` should support partial matching across multiple fields

6. **Authorization**:
   - Superadmins can filter by `organizationId` and see all organizations
   - Organizational admins should automatically be filtered to their organization(s) - do not require `organizationId` parameter for them
   - Regular admins see users based on their permissions

7. **Empty String Handling**: 
   - If a parameter is an empty string (`""`), treat it as if the parameter was not provided
   - Only apply filters when parameters have actual values

8. **Combined Filters**: All provided filters should be combined with AND logic (user must match all specified filters).

