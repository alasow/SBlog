export const ROLES = ["admin", "teacher", "student", "blogger"] as const;
export type Role = (typeof ROLES)[number];
