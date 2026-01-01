API: roles?system_roles=true

{
    "code": 200,
    "status": "success",
    "message": "Success",
    "data": {
        "items": [
            {
                "id": "1822875d-042d-43cd-a6c0-f8e2505dae46",
                "persona": "admin",
                "allowedPermissions": {
                    "User": {
                        "Account": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true,
                            "List": true
                        },
                        "Roles": {
                            "Create": true,
                            "Edit": true,
                            "Delete": true,
                            "View": true,
                            "List": true
                        },
                        "Profile": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "Course": {
                        "Courses": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true,
                            "List": true,
                            "Publish": true
                        },
                        "Content": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Resources": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Assessment": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Grading": {
                            "View": true,
                            "Edit": true
                        },
                        "Pricing": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "Resource": {
                        "Resources": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true,
                            "List": true
                        }
                    },
                    "Assessment": {
                        "Assessments": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true,
                            "List": true
                        }
                    },
                    "Report": {
                        "Reports": {
                            "View": true,
                            "Create": true,
                            "Delete": true
                        }
                    },
                    "Event": {
                        "Events": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true,
                            "List": true
                        }
                    },
                    "Case": {
                        "Case": {
                            "View": true,
                            "Create": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Learners": {
                            "View": true
                        },
                        "Coaches": {
                            "View": true
                        }
                    },
                    "Dashboard": {
                        "Admin": {
                            "View": true
                        }
                    }
                }
            },
            {
                "id": "dd97b28f-f61f-4d09-a92d-82db0e8a865d",
                "persona": "instructor",
                "allowedPermissions": {
                    "Course": {
                        "Courses": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "List": true
                        },
                        "Content": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Assessment": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true,
                            "Grade": true
                        },
                        "Resources": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Grading": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "Assessment": {
                        "Quizzes": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Assignments": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true,
                            "Grade": true
                        },
                        "Practicum": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Assessments": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "List": true,
                            "Grade": true
                        }
                    },
                    "User": {
                        "Profile": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "Event": {
                        "Events": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "List": true
                        }
                    },
                    "Case": {
                        "Case": {
                            "View": true,
                            "Create": true,
                            "Edit": true,
                            "Delete": true
                        },
                        "Learners": {
                            "View": true
                        },
                        "Coaches": {
                            "View": true
                        }
                    },
                    "Dashboard": {
                        "Instructor": {
                            "View": true
                        }
                    }
                }
            },
            {
                "id": "ee32e6f9-97a0-456f-b7fa-ee2cf88c8f5e",
                "persona": "coach",
                "allowedPermissions": {
                    "Learner": {
                        "Information": {
                            "View": true
                        },
                        "Progress": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "Course": {
                        "Courses": {
                            "View": true,
                            "List": true
                        },
                        "Content": {
                            "View": true
                        },
                        "Assessment": {
                            "View": true,
                            "Grade": true
                        },
                        "Grading": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "Coaching": {
                        "Coaching": {
                            "View": true,
                            "Create": true,
                            "Edit": true,
                            "Delete": true
                        }
                    },
                    "Assessment": {
                        "Quizzes": {
                            "View": true
                        },
                        "Assignments": {
                            "View": true,
                            "Grade": true
                        },
                        "Practicum": {
                            "View": true
                        },
                        "Assessments": {
                            "View": true,
                            "List": true,
                            "Grade": true
                        }
                    },
                    "User": {
                        "Profile": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "Event": {
                        "Events": {
                            "Create": true,
                            "View": true,
                            "Edit": true,
                            "List": true
                        }
                    },
                    "Dashboard": {
                        "Coach": {
                            "View": true
                        }
                    }
                }
            },
            {
                "id": "4c0212a8-fae5-4dd5-ad67-ecf5d88a1f8a",
                "persona": "learner",
                "allowedPermissions": {
                    "Course": {
                        "Courses": {
                            "View": true,
                            "Enroll": true,
                            "List": true
                        },
                        "Content": {
                            "View": true
                        },
                        "Resources": {
                            "View": true
                        },
                        "Assessment": {
                            "View": true,
                            "Take": true
                        }
                    },
                    "Resource": {
                        "Resources": {
                            "View": true,
                            "List": true
                        }
                    },
                    "Assessment": {
                        "Quizzes": {
                            "View": true,
                            "Take": true
                        },
                        "Assignments": {
                            "View": true,
                            "Submit": true
                        },
                        "Practicum": {
                            "View": true
                        },
                        "Assessments": {
                            "View": true,
                            "List": true,
                            "Take": true
                        }
                    },
                    "User": {
                        "Profile": {
                            "View": true,
                            "Edit": true
                        }
                    },
                    "RRI": {
                        "RRI": {
                            "Take": true,
                            "View": true
                        }
                    },
                    "Event": {
                        "Events": {
                            "View": true,
                            "List": true,
                            "Register": true
                        }
                    },
                    "Dashboard": {
                        "Learner": {
                            "View": true
                        }
                    }
                }
            }
        ],
        "total": 4,
        "_timezone": "UTC"
    }
}