export const userRoles = ["hr_admin", "manager", "committee", "viewer"] as const;
export type UserRole = (typeof userRoles)[number];

export type Organization = {
  id: string;
  name: string;
  created_at: string;
};

export type Profile = {
  id: string;
  organization_id: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
};
