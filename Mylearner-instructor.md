API: /instructor/learners?page=1&limit=10

REsponse:
{
    "code": 200,
    "status": "success",
    "message": "Success",
    "data": {
        "learners": [
            {
                "userId": "30d0be7f-ca53-4ddf-8942-50fae96a6ce4",
                "name": "Jane Learner",
                "email": "learner@nebula.com",
                "enrolledCourses": [
                    "Nebula course (4 feb)",
                    "course 1 (5 session)",
                    "nebu"
                ],
                "lastActive": "2026-02-13T06:59:10.439Z",
                "status": "active"
            },
            {
                "userId": "efcac97c-1705-4a61-98c6-74c2620325e1",
                "name": "Shahwaiz 4",
                "email": "shahwaiz4@yopmail.com",
                "enrolledCourses": [
                    "nebu"
                ],
                "lastActive": "2026-02-03T14:51:10.373Z",
                "status": "active"
            }
        ],
        "_timezone": "UTC"
    }
}
