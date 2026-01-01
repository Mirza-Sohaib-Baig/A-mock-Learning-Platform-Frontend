GET /api/roles/{roleId}/permissions


response:
{
    "code": 200,
    "status": "success",
    "message": "Success",
    "data": {
        "roleId": "cd759399-0c3a-4377-87ad-42c6c4968c31",
        "roleName": "asd",
        "permissions": [
            {
                "id": "2597eadc-6ac9-4c16-ba81-316033dd1835",
                "name": "assessment.assignment.create",
                "module": "Assessment",
                "function": "Assignments",
                "action": "Create"
            },
            {
                "id": "6ea24393-6049-41d3-9c4c-4f2b6a2980db",
                "name": "assessment.assignment.delete",
                "module": "Assessment",
                "function": "Assignments",
                "action": "Delete"
            },
            {
                "id": "7a972011-edc7-4c28-b2d1-e22b013d1a09",
                "name": "assessment.assignment.edit",
                "module": "Assessment",
                "function": "Assignments",
                "action": "Edit"
            },
            {
                "id": "18541b89-9d74-4bdf-a582-d727522c19ea",
                "name": "assessment.assignment.grade",
                "module": "Assessment",
                "function": "Assignments",
                "action": "Grade"
            },
            {
                "id": "53977041-0456-4deb-8a71-b00e9085989a",
                "name": "assessment.assignment.view",
                "module": "Assessment",
                "function": "Assignments",
                "action": "View"
            },
            {
                "id": "cd951dc6-d055-47c7-93c4-55cfc944012b",
                "name": "assessment.practicum.create",
                "module": "Assessment",
                "function": "Practicum",
                "action": "Create"
            },
            {
                "id": "b0a0a059-8e33-4596-b578-eeeb84592f32",
                "name": "assessment.practicum.delete",
                "module": "Assessment",
                "function": "Practicum",
                "action": "Delete"
            },
            {
                "id": "ab869bad-c22b-4d84-806a-a33cb4830844",
                "name": "assessment.practicum.edit",
                "module": "Assessment",
                "function": "Practicum",
                "action": "Edit"
            },
            {
                "id": "8956aec0-7a38-43ea-a3c1-dfa97a2945a4",
                "name": "assessment.practicum.view",
                "module": "Assessment",
                "function": "Practicum",
                "action": "View"
            },
            {
                "id": "48411474-4da6-4eb7-a5d9-1720a8683571",
                "name": "assessment.quiz.create",
                "module": "Assessment",
                "function": "Quizzes",
                "action": "Create"
            },
            {
                "id": "0238c538-d32f-4db7-8174-901613d273c9",
                "name": "assessment.quiz.delete",
                "module": "Assessment",
                "function": "Quizzes",
                "action": "Delete"
            },
            {
                "id": "16989545-5ccb-4b60-ac23-f6dbef3194ea",
                "name": "assessment.quiz.edit",
                "module": "Assessment",
                "function": "Quizzes",
                "action": "Edit"
            },
            {
                "id": "051e1ab4-603e-44bc-b56c-ce1d168c7502",
                "name": "assessment.quiz.view",
                "module": "Assessment",
                "function": "Quizzes",
                "action": "View"
            },
            {
                "id": "9a1c7921-0b1c-411d-be6f-8abeb4a1575f",
                "name": "course.assessment.create",
                "module": "Course",
                "function": "Assessment",
                "action": "Create"
            },
            {
                "id": "683a3d53-ad2d-4a7b-b743-5143c176e583",
                "name": "course.assessment.delete",
                "module": "Course",
                "function": "Assessment",
                "action": "Delete"
            },
            {
                "id": "47ff6301-b8b0-4652-9f37-3c099590c6bc",
                "name": "course.assessment.edit",
                "module": "Course",
                "function": "Assessment",
                "action": "Edit"
            },
            {
                "id": "64a48597-2fc9-49fe-9114-54a81fed92b5",
                "name": "course.assessment.grade",
                "module": "Course",
                "function": "Assessment",
                "action": "Grade"
            },
            {
                "id": "4d80a7c9-c986-49d7-a21c-26c5831ff0ea",
                "name": "course.assessment.view",
                "module": "Course",
                "function": "Assessment",
                "action": "View"
            },
            {
                "id": "1cbcb5af-4c03-4682-bb06-7525cfe0ca62",
                "name": "course.content.create",
                "module": "Course",
                "function": "Content",
                "action": "Create"
            },
            {
                "id": "f2e8cc35-49c7-43ce-bf0e-12c55ece4be1",
                "name": "course.content.delete",
                "module": "Course",
                "function": "Content",
                "action": "Delete"
            },
            {
                "id": "7eab544c-d74a-4065-9f82-b0734615a04a",
                "name": "course.content.edit",
                "module": "Course",
                "function": "Content",
                "action": "Edit"
            },
            {
                "id": "5c3784c4-cf44-4420-8afc-a2b54eed5ee7",
                "name": "course.content.view",
                "module": "Course",
                "function": "Content",
                "action": "View"
            },
            {
                "id": "80bad484-9d41-43c3-ab6b-2865b136384f",
                "name": "course.create",
                "module": "Course",
                "function": "Courses",
                "action": "Create"
            },
            {
                "id": "40666eeb-b8a0-41f0-872a-a5a14410ab2e",
                "name": "course.edit",
                "module": "Course",
                "function": "Courses",
                "action": "Edit"
            },
            {
                "id": "54770834-b208-475d-abc0-558f05476c78",
                "name": "course.grading.edit",
                "module": "Course",
                "function": "Grading",
                "action": "Edit"
            },
            {
                "id": "2b910cd3-06f3-4f5e-9b34-f7ee40752b8a",
                "name": "course.grading.view",
                "module": "Course",
                "function": "Grading",
                "action": "View"
            },
            {
                "id": "14d2671d-2aaf-4a68-8a2d-f1d6ae2f5263",
                "name": "course.list",
                "module": "Course",
                "function": "Courses",
                "action": "List"
            },
            {
                "id": "559c18ba-f067-4d7d-8bb7-4bed1eea41f8",
                "name": "course.resource.create",
                "module": "Course",
                "function": "Resources",
                "action": "Create"
            },
            {
                "id": "64f4d99d-b30a-4492-b6a7-e577c9d3a9f3",
                "name": "course.resource.delete",
                "module": "Course",
                "function": "Resources",
                "action": "Delete"
            },
            {
                "id": "556115c6-42fd-4b23-bfa1-94f0d4674fe2",
                "name": "course.resource.edit",
                "module": "Course",
                "function": "Resources",
                "action": "Edit"
            },
            {
                "id": "bef5b61b-d899-495d-8fe7-922dfaf3b71f",
                "name": "course.resource.view",
                "module": "Course",
                "function": "Resources",
                "action": "View"
            },
            {
                "id": "ef3a661e-d1bc-44db-a1e4-2d482c219cf9",
                "name": "course.view",
                "module": "Course",
                "function": "Courses",
                "action": "View"
            },
            {
                "id": "716e79be-e793-48c7-84af-51b6ce5b6435",
                "name": "dashboard.instructor.view",
                "module": "Dashboard",
                "function": "Instructor",
                "action": "View"
            },
            {
                "id": "b62c78ba-8eae-4777-a9c0-78169f0b5c17",
                "name": "user.profile.edit",
                "module": "User",
                "function": "Profile",
                "action": "Edit"
            },
            {
                "id": "39759bbe-15b0-4c09-83a6-6840f810aeba",
                "name": "user.profile.view",
                "module": "User",
                "function": "Profile",
                "action": "View"
            },
            {
                "id": "fc0a98bc-31a8-4342-a56a-fafe602a5c5a",
                "name": "user.role.list",
                "module": "User",
                "function": "Roles",
                "action": "List"
            }
        ],
        "_timezone": "UTC"
    }
}

//comit testing