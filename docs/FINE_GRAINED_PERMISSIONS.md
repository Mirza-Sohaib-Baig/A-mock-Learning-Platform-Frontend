# Fine-Grained Permission Control System

This document explains how to implement fine-grained permission control where users can view menu items but have restricted actions within those sections.

## Overview

The system allows administrators to grant users specific permissions like:
- **View Only**: User can see courses but cannot edit, create, or delete
- **Limited Edit**: User can view and edit but cannot create or delete  
- **Full Access**: User has complete CRUD access

## Key Components

### 1. Dynamic Menu System (`src/lib/dynamic-menu.ts`)

The dynamic menu system now includes fine-grained permission control:

```typescript
interface MenuItem {
  name: string;
  icon: React.ReactNode;
  path: string;
  children?: { name: string; path: string }[];
  requiredPermissions?: Permission[];
  requiredRoles?: string[];
  // Fine-grained control properties
  viewPermission?: Permission;
  editPermission?: Permission;
  deletePermission?: Permission;
  createPermission?: Permission;
}
```

### 2. Permission Gate Components (`src/components/auth/permission-gate.tsx`)

#### `PermissionGate` Component
Renders children only if user has the required permission:

```tsx
<PermissionGate permission={Permission.COURSE_COURSES_VIEW}>
  <Button>View Courses</Button>
</PermissionGate>
```

#### `MultiplePermissionGate` Component
Renders children based on multiple permissions:

```tsx
<MultiplePermissionGate 
  permissions={[Permission.COURSE_CONTENT_EDIT, Permission.COURSE_CONTENT_DELETE]}
  requireAll={false} // true = requires ALL, false = requires ANY
>
  <Button>Advanced Actions</Button>
</MultiplePermissionGate>
```

#### `usePermissions` Hook
Provides permission checking utilities:

```tsx
const { hasPermission, canView, canEdit, canDelete, canCreate } = usePermissions();
```

## Usage Examples

### Example 1: Course Management with Different Permission Levels

```tsx
function CourseCard({ course }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{course.title}</span>
          <div className="flex gap-2">
            {/* Always show view button if user can view courses */}
            <PermissionGate permission={Permission.COURSE_COURSES_VIEW}>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                View
              </Button>
            </PermissionGate>

            {/* Only show edit button if user can edit */}
            <PermissionGate permission={Permission.COURSE_CONTENT_EDIT}>
              <Button variant="default" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </PermissionGate>

            {/* Only show delete button if user can delete */}
            <PermissionGate permission={Permission.COURSE_CONTENT_DELETE}>
              <Button variant="destructive" size="sm">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </PermissionGate>
          </div>
        </CardTitle>
      </CardHeader>
    </Card>
  );
}
```

### Example 2: Conditional Page Features

```tsx
function CoursesPage() {
  const { hasPermission } = usePermissions();

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Courses</h1>
        
        {/* Only show create button if user can create courses */}
        <PermissionGate permission={Permission.COURSE_CONTENT_CREATE}>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Course
          </Button>
        </PermissionGate>
      </div>

      {/* Show courses list only if user can view courses */}
      <PermissionGate 
        permission={Permission.COURSE_COURSES_VIEW}
        fallback={
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              You don't have permission to view courses.
            </p>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </PermissionGate>
    </div>
  );
}
```

### Example 3: Complex Permission Logic

```tsx
function AssessmentPage() {
  return (
    <div className="p-6">
      {/* Show different sections based on permissions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Assignments Section */}
        <Card>
          <CardHeader>
            <CardTitle>Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <PermissionGate permission={Permission.ASSESSMENT_ASSIGNMENTS_VIEW}>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  View Assignments
                </Button>
                
                <PermissionGate permission={Permission.ASSESSMENT_ASSIGNMENTS_CREATE}>
                  <Button variant="default" className="w-full justify-start">
                    Create Assignment
                  </Button>
                </PermissionGate>
                
                <PermissionGate permission={Permission.ASSESSMENT_GRADING_VIEW}>
                  <Button variant="default" className="w-full justify-start">
                    Grade Assignments
                  </Button>
                </PermissionGate>
              </div>
            </PermissionGate>
          </CardContent>
        </Card>

        {/* Quizzes Section */}
        <Card>
          <CardHeader>
            <CardTitle>Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            <PermissionGate permission={Permission.ASSESSMENT_QUIZZES_VIEW}>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  View Quizzes
                </Button>
                
                <PermissionGate permission={Permission.ASSESSMENT_QUIZZES_CREATE}>
                  <Button variant="default" className="w-full justify-start">
                    Create Quiz
                  </Button>
                </PermissionGate>
              </div>
            </PermissionGate>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

## Permission Scenarios

### Scenario 1: View-Only Instructor
**Permissions**: `course.courses.view`
**Result**: 
- ✅ Can see "Courses" in sidebar
- ✅ Can view course list
- ❌ Cannot see "Create Course" button
- ❌ Cannot see "Edit" or "Delete" buttons on course cards

### Scenario 2: Content Manager Instructor
**Permissions**: `course.courses.view`, `course.content.edit`
**Result**:
- ✅ Can see "Courses" in sidebar
- ✅ Can view course list
- ❌ Cannot see "Create Course" button
- ✅ Can see "Edit" buttons on course cards
- ❌ Cannot see "Delete" buttons

### Scenario 3: Full Access Instructor
**Permissions**: `course.courses.view`, `course.content.create`, `course.content.edit`, `course.content.delete`
**Result**:
- ✅ Can see "Courses" in sidebar
- ✅ Can view course list
- ✅ Can see "Create Course" button
- ✅ Can see "Edit" buttons on course cards
- ✅ Can see "Delete" buttons

## Backend Integration

The system works with the existing `/auth/whoami` API response:

```json
{
  "data": {
    "userId": "1bda0dfa-48d0-447c-8d85-1523d107d18d",
    "roles": ["instructor"],
    "permissions": [
      "course.courses.view",        // Can view courses
      "course.content.edit",       // Can edit course content
      "assessment.assignments.view", // Can view assignments
      "assessment.grading.view"     // Can grade assignments
    ]
  }
}
```

## Menu Generation Logic

The dynamic menu system checks permissions for each menu item:

```typescript
// Courses menu item
if (canAccessMenuItem({
  requiredPermissions: [
    Permission.COURSE_CONTENT_VIEW,
    Permission.COURSE_COURSES_VIEW
  ]
})) {
  const courseChildren = [];
  
  // Add "View Courses" if user can view courses
  if (hasPermission(user, Permission.COURSE_COURSES_VIEW)) {
    courseChildren.push({
      name: "View Courses",
      path: "/instructor/courses",
    });
  }
  
  // Add "Create Course" if user can create courses
  if (hasPermission(user, Permission.COURSE_CONTENT_CREATE)) {
    courseChildren.push({
      name: "Create Course",
      path: "/instructor/courses/create",
    });
  }
  
  // Add "Manage Courses" if user can edit courses
  if (hasPermission(user, Permission.COURSE_CONTENT_EDIT)) {
    courseChildren.push({
      name: "Manage Courses",
      path: "/instructor/courses/manage",
    });
  }

  menuItems.push({
    name: "Courses",
    icon: <Book className="size-4" />,
    path: courseChildren.length > 0 ? "" : "/instructor/courses",
    children: courseChildren.length > 0 ? courseChildren : undefined,
    viewPermission: Permission.COURSE_COURSES_VIEW,
    editPermission: Permission.COURSE_CONTENT_EDIT,
    deletePermission: Permission.COURSE_CONTENT_DELETE,
    createPermission: Permission.COURSE_CONTENT_CREATE,
  });
}
```

## Best Practices

### 1. Always Provide Fallbacks
```tsx
<PermissionGate 
  permission={Permission.COURSE_COURSES_VIEW}
  fallback={
    <div className="text-center py-8">
      <p>You don't have permission to view courses.</p>
    </div>
  }
>
  <CourseList />
</PermissionGate>
```

### 2. Use Multiple Permission Gates for Complex Logic
```tsx
<MultiplePermissionGate 
  permissions={[Permission.COURSE_CONTENT_EDIT, Permission.COURSE_CONTENT_DELETE]}
  requireAll={false}
>
  <AdvancedCourseActions />
</MultiplePermissionGate>
```

### 3. Check Permissions in Components
```tsx
function CourseCard({ course }) {
  const { hasPermission } = usePermissions();
  
  const canEdit = hasPermission(Permission.COURSE_CONTENT_EDIT);
  const canDelete = hasPermission(Permission.COURSE_CONTENT_DELETE);
  
  return (
    <Card>
      {/* Render based on permissions */}
    </Card>
  );
}
```

### 4. Use Permission Utilities
```tsx
import { getUserPermissionsForMenu } from "@/lib/dynamic-menu";

const permissions = getUserPermissionsForMenu(user, menuItem);
// Returns: { canView: boolean, canEdit: boolean, canDelete: boolean, canCreate: boolean }
```

## Testing Different Scenarios

Use the `PermissionScenariosExample` component to test different permission combinations:

```tsx
import { PermissionScenariosExample } from "@/components/examples/permission-scenarios-example";

// Add this to your instructor dashboard for testing
<PermissionScenariosExample />
```

This component shows:
- Current user permissions
- Different permission scenarios
- Real-time permission testing
- Visual indicators of what actions are available

## Security Considerations

1. **Frontend Only**: This system provides UI-level permission control. Always validate permissions on the backend.

2. **Permission Validation**: The system checks permissions against the user's actual permissions from the API.

3. **SuperAdmin Override**: SuperAdmin users automatically have all permissions.

4. **Fallback Handling**: Always provide appropriate fallbacks when users don't have permissions.

This fine-grained permission system allows administrators to create highly customized access levels for different users while maintaining a clean and intuitive user interface.
