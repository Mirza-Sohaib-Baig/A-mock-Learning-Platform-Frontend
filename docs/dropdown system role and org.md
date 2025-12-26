Endpoint: GET /api/roles/system-roles?organizationId=XXXXX


[
  {
    "id": "45de93d3-3250-4891-813c-74047582b610",
    "name": "admin",
    "description": "Administrator role with full system access",
    "status": true,
    "permissions": {
      "User": {
        "Account": {
          "Create": true,
          "View": true,
          "Edit": true,
          "Delete": false
        },
        "Roles": {
          "Create": true,
          "View": true,
          "Edit": true,
          "Delete": false
        }
      },
      "Course": {
        "Management": {
          "Create": true,
          "View": true,
          "Edit": true,
          "Delete": false
        }
      }
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "baseRoleId": null,
    "organizationId": null,
    "organizationName": null,
    "isSystemRole": true
  },
  {
    "id": "67ef94e4-4361-5902-924d-85158693c721",
    "name": "instructor",
    "description": "Instructor role for course management",
    "status": true,
    "permissions": {
      "Course": {
        "Management": {
          "Create": true,
          "View": true,
          "Edit": true,
          "Delete": false
        }
      }
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "baseRoleId": null,
    "organizationId": null,
    "organizationName": null,
    "isSystemRole": true
  },
  {
    "id": "89ab12c5-6789-1234-5678-901234567890",
    "name": "Custom Manager Role",
    "description": "Custom role for organization",
    "status": true,
    "permissions": {
      "User": {
        "Account": {
          "Create": false,
          "View": true,
          "Edit": true,
          "Delete": false
        }
      }
    },
    "createdAt": "2024-01-20T14:25:00.000Z",
    "updatedAt": "2024-01-20T14:25:00.000Z",
    "baseRoleId": "45de93d3-3250-4891-813c-74047582b610",
    "organizationId": "1b6fcfea-af5c-4daa-8c71-e6e3194763d7",
    "organizationName": "Acme Corporation",
    "isSystemRole": false
  }
]