# Support Tickets Role-Based Access Control - Backend Requirements

## Overview

The frontend has been updated to ensure only **superadmins** can view support tickets. The backend's current implementation is correct - only superadmins should have access to the tickets endpoint.

## Access Control

- **Superadmins**: Can view all support tickets (platform admins)
- **Company Admins**: Cannot view tickets (they are customers, not platform admins)
- **Regular Users**: Cannot view tickets (they can only create tickets)

## Current Backend Behavior (CORRECT)

**Current Backend Implementation:**
- `GET /support/tickets` returns `403 Forbidden` for non-superadmin users ✅
- Only superadmins can access the endpoint ✅

**This is the correct behavior and should remain unchanged.**

## Current Frontend Implementation

The frontend now:
- Checks if the user is a **superadmin** using `isSuperadminRole()`
- Only shows the "View All Tickets" button to superadmins
- Only allows access to `/support/tickets` page for superadmins
- Shows "Access Denied" message for non-superadmins who try to access the tickets page
- All users can still create tickets via the support modal (but cannot view the list)

## Backend Requirements

### 1. API Endpoint: `GET /support/tickets`

**Current Implementation (CORRECT - No Changes Needed):**
- Endpoint returns `403 Forbidden` for non-superadmins ✅
- Only superadmins can access the endpoint ✅
- This behavior should remain unchanged

**Query Parameters:**
- `status` (optional): Filter by ticket status
- `priority` (optional): Filter by ticket priority  
- `search` (optional): Search in subject/description
- `limit` (optional): Number of tickets per page
- `offset` (optional): Pagination offset

**No changes needed to the backend endpoint** - it's working correctly as superadmin-only.

### 2. Implementation Details

```typescript
// Pseudo-code for backend implementation

async function getSupportTickets(req, res) {
  const user = req.user; // From JWT token
  const { all, status, priority, search, limit, offset } = req.query;
  
  let query = SupportTicket.query();
  
  // Role-based filtering
  if (isSuperadmin(user.roles)) {
    // Superadmin can see all tickets when all=true
    if (all === 'true') {
      // No organization filter - return all tickets
    } else {
      // Optionally still return all, or filter by their org
      // This depends on your business logic
    }
  } else if (isCompanyAdmin(user.roles)) {
    // Company admin - only their organization's tickets
    query = query.where('organizationId', user.organizationId);
    // Ignore 'all' parameter for security
  } else {
    // Regular user - only their own tickets
    query = query.where('userId', user.userId);
    // Ignore 'all' parameter for security
  }
  
  // Apply additional filters
  if (status) query = query.where('status', status);
  if (priority) query = query.where('priority', priority);
  if (search) {
    query = query.where(function() {
      this.where('subject', 'like', `%${search}%`)
          .orWhere('description', 'like', `%${search}%`);
    });
  }
  
  // Pagination
  const tickets = await query
    .limit(limit || 10)
    .offset(offset || 0)
    .orderBy('createdAt', 'desc');
    
  const total = await query.count();
  
  return {
    tickets,
    total,
    page: Math.floor(offset / limit) + 1,
    totalPages: Math.ceil(total / limit)
  };
}
```

### 3. Security Considerations

1. **Superadmin Only Access**: The endpoint should continue to return `403 Forbidden` for non-superadmin users. This is the correct security behavior.

2. **JWT Token Validation**: Always validate the user's role from the JWT token, not from client-provided data.

3. **No Role Bypassing**: Company admins and regular users should never be able to access the tickets list, even if they try to manipulate the API.

### 4. Database Schema Considerations

The `support_tickets` table should have:
- `userId` (foreign key to users table) - tracks who created the ticket
- `organizationId` (optional, foreign key to organizations table) - tracks which organization the ticket belongs to
- `status`, `priority`, `subject`, `description`, etc.

### 5. Expected API Response Format

The frontend expects the response in one of these formats:

```json
// Option 1: Direct array
[
  {
    "supportTicketId": "uuid",
    "userId": "uuid",
    "subject": "Ticket subject",
    "description": "Ticket description",
    "status": "open",
    "priority": "normal",
    "assignedTo": null,
    "createdAt": "2025-01-15T10:00:00Z",
    "updatedAt": "2025-01-15T10:00:00Z",
    "attachmentsCount": 0
  }
]

// Option 2: Wrapped in tickets property (PREFERRED)
{
  "tickets": [...],
  "total": 100,
  "page": 1,
  "totalPages": 10
}

// Option 3: Wrapped in data property
{
  "data": {
    "tickets": [...],
    "total": 100
  }
}
```

**Recommended format:**
```json
{
  "tickets": [...],
  "total": 100,
  "page": 1,
  "totalPages": 10
}
```

### 6. Testing Scenarios

Please test the following scenarios:

1. **Superadmin:**
   - Should be able to access `GET /support/tickets`
   - Should see all tickets from all organizations
   - Should receive 200 OK response

2. **Company Admin:**
   - Should receive `403 Forbidden` when accessing `GET /support/tickets`
   - Should NOT be able to view any tickets

3. **Regular User:**
   - Should receive `403 Forbidden` when accessing `GET /support/tickets`
   - Should NOT be able to view any tickets

### 7. Migration Notes

No migration needed - the current backend implementation is correct.

## Questions for Backend Team

1. What is the exact response format you're using? (We handle multiple formats, but prefer the `{ tickets, total }` format)
2. Are there any additional query parameters we should be aware of?

## Summary

**Key Points:**
- ✅ **Backend implementation is CORRECT** - only superadmins can access the endpoint
- ✅ Frontend now restricts access to superadmins only
- ✅ Company admins and regular users cannot view tickets (they can only create them)
- ✅ Backend should continue returning `403 Forbidden` for non-superadmins
- ✅ No backend changes needed - current implementation is correct

