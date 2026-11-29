export const PERMISSIONS = [
  "lesson.view.free",
  "lesson.view.paid",
  "lesson.create",
  "lesson.edit",
  "dashboard.admin",
  "dashboard.teacher",
] as const;

export type Permission = (typeof PERMISSIONS)[number];
