"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Header } from "../../_components/header";
import { useRouter } from "next/navigation";

interface PermissionState {
  create: boolean;
  view: boolean;
  edit: boolean;
}

interface Permissions {
  account: PermissionState;
  roles: PermissionState;
  profile: PermissionState;
  courses: PermissionState;
  content: PermissionState;
  resources: PermissionState;
  assessment: PermissionState;
  grading: PermissionState;
  pricing: PermissionState;
  quizzes: PermissionState;
  assignments: PermissionState;
  practicum: PermissionState;
  passingCriteria: PermissionState;
  rules: PermissionState;
}

export default function NewRole() {
  const router = useRouter();
  const [roleName, setRoleName] = useState("");
  const [permissions, setPermissions] = useState<Permissions>({
    account: { create: false, view: false, edit: false },
    roles: { create: false, view: false, edit: false },
    profile: { create: false, view: false, edit: false },
    courses: { create: false, view: false, edit: false },
    content: { create: false, view: false, edit: false },
    resources: { create: false, view: false, edit: false },
    assessment: { create: false, view: false, edit: false },
    grading: { create: false, view: false, edit: false },
    pricing: { create: false, view: false, edit: false },
    quizzes: { create: false, view: false, edit: false },
    assignments: { create: false, view: false, edit: false },
    practicum: { create: false, view: false, edit: false },
    passingCriteria: { create: false, view: false, edit: false },
    rules: { create: false, view: false, edit: false },
  });

  const updatePermission = (
    section: keyof Permissions,
    permission: keyof PermissionState,
    value: boolean,
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [permission]: value,
      },
    }));
  };

  const handleSubmit = () => {
    console.log("Submitting role:", { roleName, permissions });
    // TODO: Implement API call to create role
    router.push("/users/roles-permissions");
  };

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">
            Role & Permissions
          </h5>
        </div>
      </Header>

      <div className="flex flex-col gap-5 p-6 bg-gray-50 min-h-screen">
        {/* Role Name Input */}
        <div className="w-[338px]">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Role Name
          </label>
          <Input
            placeholder="Enter Role Name"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            className="w-full h-9 border border-gray-300 rounded-md px-4 text-sm placeholder:text-gray-400"
          />
        </div>

        {/* User Permissions Section */}
        <div className="w-full">
          <h3 className="text-sm font-semibold text-black mb-4">User</h3>
          <div className="bg-white rounded-lg border border-gray-300">
            {/* Header */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <h4 className="text-sm font-semibold text-black">Functions</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">Create</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">View</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">Edit</h4>
              </div>
            </div>

            {/* Account Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Account</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.account.create}
                  onCheckedChange={(checked) =>
                    updatePermission("account", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.account.view}
                  onCheckedChange={(checked) =>
                    updatePermission("account", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.account.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("account", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Roles Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Roles</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.roles.create}
                  onCheckedChange={(checked) =>
                    updatePermission("roles", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.roles.view}
                  onCheckedChange={(checked) =>
                    updatePermission("roles", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.roles.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("roles", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Profile Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Profile</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.profile.create}
                  onCheckedChange={(checked) =>
                    updatePermission("profile", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.profile.view}
                  onCheckedChange={(checked) =>
                    updatePermission("profile", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.profile.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("profile", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Courses Row */}
            <div className="grid grid-cols-4">
              <div className="p-4">
                <span className="text-sm text-gray-700">Courses</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.courses.create}
                  onCheckedChange={(checked) =>
                    updatePermission("courses", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.courses.view}
                  onCheckedChange={(checked) =>
                    updatePermission("courses", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.courses.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("courses", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Course Permissions Section */}
        <div className="w-full">
          <h3 className="text-sm font-semibold text-black mb-4">Course</h3>
          <div className="bg-white rounded-lg border border-gray-300">
            {/* Header */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <h4 className="text-sm font-semibold text-black">Functions</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">Create</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">View</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">Edit</h4>
              </div>
            </div>

            {/* Content Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Content</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.content.create}
                  onCheckedChange={(checked) =>
                    updatePermission("content", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.content.view}
                  onCheckedChange={(checked) =>
                    updatePermission("content", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.content.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("content", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Resources Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Resources</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.resources.create}
                  onCheckedChange={(checked) =>
                    updatePermission("resources", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.resources.view}
                  onCheckedChange={(checked) =>
                    updatePermission("resources", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.resources.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("resources", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Assessment Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Assessment</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.assessment.create}
                  onCheckedChange={(checked) =>
                    updatePermission("assessment", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.assessment.view}
                  onCheckedChange={(checked) =>
                    updatePermission("assessment", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.assessment.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("assessment", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Grading Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Grading</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.grading.create}
                  onCheckedChange={(checked) =>
                    updatePermission("grading", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.grading.view}
                  onCheckedChange={(checked) =>
                    updatePermission("grading", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.grading.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("grading", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Pricing Row */}
            <div className="grid grid-cols-4">
              <div className="p-4">
                <span className="text-sm text-gray-700">Pricing</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.pricing.create}
                  onCheckedChange={(checked) =>
                    updatePermission("pricing", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.pricing.view}
                  onCheckedChange={(checked) =>
                    updatePermission("pricing", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.pricing.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("pricing", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Assessments Permissions Section */}
        <div className="w-full">
          <h3 className="text-sm font-semibold text-black mb-4">Assessments</h3>
          <div className="bg-white rounded-lg border border-gray-300">
            {/* Header */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <h4 className="text-sm font-semibold text-black">Functions</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">Create</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">View</h4>
              </div>
              <div className="p-4 border-l border-gray-300 text-center">
                <h4 className="text-sm font-semibold text-black">Edit</h4>
              </div>
            </div>

            {/* Quizzes Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Quizzes</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.quizzes.create}
                  onCheckedChange={(checked) =>
                    updatePermission("quizzes", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.quizzes.view}
                  onCheckedChange={(checked) =>
                    updatePermission("quizzes", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.quizzes.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("quizzes", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Assignments Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Assignments</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.assignments.create}
                  onCheckedChange={(checked) =>
                    updatePermission(
                      "assignments",
                      "create",
                      checked as boolean,
                    )
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.assignments.view}
                  onCheckedChange={(checked) =>
                    updatePermission("assignments", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.assignments.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("assignments", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Practicum Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Practicum</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.practicum.create}
                  onCheckedChange={(checked) =>
                    updatePermission("practicum", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.practicum.view}
                  onCheckedChange={(checked) =>
                    updatePermission("practicum", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.practicum.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("practicum", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Passing criteria Row */}
            <div className="grid grid-cols-4 border-b border-gray-300">
              <div className="p-4">
                <span className="text-sm text-gray-700">Passing criteria</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.passingCriteria.create}
                  onCheckedChange={(checked) =>
                    updatePermission(
                      "passingCriteria",
                      "create",
                      checked as boolean,
                    )
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.passingCriteria.view}
                  onCheckedChange={(checked) =>
                    updatePermission(
                      "passingCriteria",
                      "view",
                      checked as boolean,
                    )
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.passingCriteria.edit}
                  onCheckedChange={(checked) =>
                    updatePermission(
                      "passingCriteria",
                      "edit",
                      checked as boolean,
                    )
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Rules Row */}
            <div className="grid grid-cols-4">
              <div className="p-4">
                <span className="text-sm text-gray-700">Rules</span>
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.rules.create}
                  onCheckedChange={(checked) =>
                    updatePermission("rules", "create", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.rules.view}
                  onCheckedChange={(checked) =>
                    updatePermission("rules", "view", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
              <div className="p-4 border-l border-gray-300 flex justify-center">
                <Checkbox
                  checked={permissions.rules.edit}
                  onCheckedChange={(checked) =>
                    updatePermission("rules", "edit", checked as boolean)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end mt-6">
          <Button
            onClick={handleSubmit}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white px-6 py-2 text-sm font-medium"
          >
            Submit
          </Button>
        </div>
      </div>
    </>
  );
}
