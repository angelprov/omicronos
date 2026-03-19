import { fail } from "@/lib/api/response";
import { getSessionUser } from "@/lib/auth/session";

export type PermissionKey =
  | "crm.write"
  | "project.write"
  | "task.write"
  | "ticket.write"
  | "chat.write"
  | "ai.generate"
  | "ai.approve"
  | "automation.run";

const rolePermissions: Record<string, PermissionKey[]> = {
  owner: [
    "crm.write",
    "project.write",
    "task.write",
    "ticket.write",
    "chat.write",
    "ai.generate",
    "ai.approve",
    "automation.run",
  ],
  manager: ["crm.write", "project.write", "task.write", "ticket.write", "chat.write", "ai.generate", "automation.run"],
  contributor: ["task.write", "ticket.write", "chat.write"],
};

export function hasPermission(permission: PermissionKey) {
  const session = getSessionUser();
  const grants = rolePermissions[session.roleKey] ?? [];
  return grants.includes(permission);
}

export function requirePermission(permission: PermissionKey) {
  if (!hasPermission(permission)) {
    return fail(`Forbidden: missing permission ${permission}`, 403);
  }
  return null;
}
