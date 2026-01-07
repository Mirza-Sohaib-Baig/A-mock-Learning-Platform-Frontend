login API
/auth/login
response:
{
    "code": 201,
    "status": "success",
    "message": "Success",
    "data": {
        "userId": "04730ad9-972d-487a-a840-b8da2522b9d5",
        "username": "adminperm_",
        "email": "adminperm@test.com",
        "image": null,
        "roles": [
            "multi roles"
        ],
        "permissions": [
            "assessment.assignment.create",
            "assessment.assignment.delete",
            "assessment.assignment.edit",
            "assessment.assignment.grade",
            "assessment.assignment.view",
            "assessment.create",
            "assessment.delete",
            "assessment.edit",
            "assessment.grade",
            "assessment.list",
            "assessment.practicum.create",
            "assessment.practicum.delete",
            "assessment.practicum.edit",
            "assessment.practicum.view",
            "assessment.quiz.create",
            "assessment.quiz.delete",
            "assessment.quiz.edit",
            "assessment.quiz.view",
            "assessment.view",
            "course.assessment.create",
            "course.assessment.delete",
            "course.assessment.edit",
            "course.assessment.view",
            "course.content.create",
            "course.content.delete",
            "course.content.edit",
            "course.content.view",
            "course.create",
            "course.delete",
            "course.edit",
            "course.grading.edit",
            "course.grading.view",
            "course.list",
            "course.pricing.edit",
            "course.pricing.view",
            "course.publish",
            "course.resource.create",
            "course.resource.delete",
            "course.resource.edit",
            "course.resource.view",
            "course.view",
            "dashboard.admin.view",
            "dashboard.instructor.view",
            "event.create",
            "event.delete",
            "event.edit",
            "event.list",
            "event.view",
            "report.create",
            "report.delete",
            "report.view",
            "resource.create",
            "resource.delete",
            "resource.edit",
            "resource.list",
            "resource.view",
            "user.account.create",
            "user.account.delete",
            "user.account.edit",
            "user.account.list",
            "user.account.view",
            "user.profile.edit",
            "user.profile.view",
            "user.role.create",
            "user.role.edit",
            "user.role.list",
            "user.role.view",
            "case.coaches.view",
            "case.learners.view",
            "case.view",
            "case.create",
            "case.edit",
            "case.delete"
        ],
        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFkbWlucGVybUB0ZXN0LmNvbSIsInN1YiI6IjA0NzMwYWQ5LTk3MmQtNDg3YS1hODQwLWI4ZGEyNTIyYjlkNSIsInVzZXJuYW1lIjoiYWRtaW5wZXJtXyIsInJvbGVzIjpbIm11bHRpIHJvbGVzIl0sImlhdCI6MTc2Nzc2NDc5NSwiZXhwIjoxNzY3NzcxOTk1fQ.MC-3h_xUqDYbxgGkStsggf2TKi9KNlIUcugNGHMcQsQ",
        "_timezone": "UTC"
    }
}


--------------------------------------------------------------------------------------------------------------------

whoami APi 

API: /auth/whoami


REsponse:
{
    "code": 200,
    "status": "success",
    "message": "Success",
    "data": {
        "userId": "04730ad9-972d-487a-a840-b8da2522b9d5",
        "email": "adminperm@test.com",
        "username": "adminperm_",
        "roles": [
            {
                "id": "0b3c3301-3b5f-4bda-9884-ba3fb08d0510",
                "name": "multi roles",
                "description": null,
                "status": true,
                "permissions": {
                    "Assessment": {
                        "Assignments": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "Grade": true,
                            "View": true
                        },
                        "Assessments": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "Grade": true,
                            "List": true,
                            "View": true
                        },
                        "Practicum": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "View": true
                        },
                        "Quizzes": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "View": true
                        }
                    },
                    "Course": {
                        "Assessment": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "View": true
                        },
                        "Content": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "View": true
                        },
                        "Courses": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "List": true,
                            "Publish": true,
                            "View": true
                        },
                        "Grading": {
                            "Edit": true,
                            "View": true
                        },
                        "Pricing": {
                            "Edit": true,
                            "View": true
                        },
                        "Resources": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "View": true
                        }
                    },
                    "Dashboard": {
                        "Admin": {
                            "View": true
                        },
                        "Instructor": {
                            "View": true
                        }
                    },
                    "Event": {
                        "Events": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "List": true,
                            "View": true
                        }
                    },
                    "Report": {
                        "Reports": {
                            "Create": true,
                            "Delete": true,
                            "View": true
                        }
                    },
                    "Resource": {
                        "Resources": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "List": true,
                            "View": true
                        }
                    },
                    "User": {
                        "Account": {
                            "Create": true,
                            "Delete": true,
                            "Edit": true,
                            "List": true,
                            "View": true
                        },
                        "Profile": {
                            "Edit": true,
                            "View": true
                        },
                        "Roles": {
                            "Create": true,
                            "Edit": true,
                            "List": true,
                            "View": true
                        }
                    },
                    "Case": {
                        "Coaches": {
                            "View": true
                        },
                        "Learners": {
                            "View": true
                        },
                        "CaseManagement": {
                            "View": true,
                            "Create": true,
                            "Edit": true,
                            "Delete": true
                        }
                    }
                },
                "createdAt": "2026-01-06T10:28:18.834Z",
                "updatedAt": "2026-01-06T10:28:18.834Z",
                "baseRoleId": "1822875d-042d-43cd-a6c0-f8e2505dae46",
                "organizationId": "1b6fcfea-af5c-4daa-8c71-e6e3194763d7",
                "organizationName": "Nebula Learning",
                "isSystemRole": false
            }
        ],
        "userOrganizations": [
            {
                "organizationId": "1b6fcfea-af5c-4daa-8c71-e6e3194763d7",
                "organizationName": "Nebula Learning",
                "isAdmin": false,
                "role": "multi roles",
                "status": "active"
            }
        ],
        "timestamp": "2026-01-07T05:46:35.948Z",
        "_timezone": "UTC"
    }
}
