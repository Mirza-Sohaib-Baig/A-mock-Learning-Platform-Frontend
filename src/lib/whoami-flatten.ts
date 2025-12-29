import type { WhoamiResponse } from "@/types/whoami";

/**
 * Convert the new whoami permission structure into the legacy flat permission strings.
 *
 * whoami shape:
 *   role.permissions["Dashboard"]["Instructor"]["View"] === true
 *
 * legacy shape:
 *   "dashboard.instructor.view"
 *
 * Special-case:
 *   System.Superadmin.Manage => "system.superadmin" (used as superadmin bypass)
 */
export function flattenWhoamiPermissionsToLegacy(
  user: WhoamiResponse | null
): string[] {
  if (!user?.roles?.length) return [];

  const out = new Set<string>();

  for (const role of user.roles) {
    const perms = role?.permissions;
    if (!perms) continue;

    for (const moduleName of Object.keys(perms)) {
      const moduleObj = perms[moduleName];
      if (!moduleObj) continue;

      for (const functionName of Object.keys(moduleObj)) {
        const funcObj = moduleObj[functionName];
        if (!funcObj) continue;

        for (const actionName of Object.keys(funcObj)) {
          const allowed = funcObj[actionName];
          if (allowed !== true) continue;

          // System.Superadmin.Manage -> system.superadmin
          if (
            moduleName.toLowerCase() === "system" &&
            functionName.toLowerCase() === "superadmin" &&
            actionName.toLowerCase() === "manage"
          ) {
            out.add("system.superadmin");
            continue;
          }

          out.add(
            `${moduleName}.${functionName}.${actionName}`.toLowerCase()
          );
        }
      }
    }
  }

  return Array.from(out);
}


