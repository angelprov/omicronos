export type SessionUser = {
  id: string;
  email: string;
  name: string;
  workspaceId: string;
  roleKey: string;
};

/**
 * Temporary auth shim for MVP bootstrap.
 * Replace with real auth provider (Clerk/Auth.js) in Milestone 2.
 */
export function getSessionUser(): SessionUser {
  return {
    id: process.env.MVP_USER_ID ?? "owner_seed",
    email: process.env.MVP_USER_EMAIL ?? "owner@agencyos.local",
    name: process.env.MVP_USER_NAME ?? "Owner",
    workspaceId: process.env.MVP_WORKSPACE_ID ?? "ws_seed",
    roleKey: process.env.MVP_ROLE_KEY ?? "owner",
  };
}
