POST: /api/roles

Request (Multiple Base Roles):
{  "name": "test",  "baseRoleIds": ["uuid1", "uuid2", "uuid3"],  "permissionIds": [...]}

also
Request (Single Base Role - Backward Compatible):
{  "name": "test",  "baseRoleId": "uuid1",  "permissionIds": [...]}

Response:
{
  "id": "...",
  "name": "test",
  "baseRoleId": "uuid1",  // First base role (backward compatibility)
  "baseRoleIds": ["uuid1", "uuid2", "uuid3"],  // All base roles
  ...
}