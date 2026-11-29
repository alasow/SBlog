import { Permission } from "@/lib/permissions";

export function hasPermission(
  permissions: Permission[],
  code: string
) {
  return permissions.some(p => p.code === code);
}
export function isPaidPermission(
  permissions: Permission[],
  code: string
) {
  return permissions.find(p => p.code === code)?.is_paid === true;
}
