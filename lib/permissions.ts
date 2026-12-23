// Single source of truth for who may do what. Every admin page and server action checks it server-side.
export type Role = "super_admin" | "recruitment_admin" | "content_admin" | "enquiry_admin" | "reviewer";

export const ROLE_LABEL: Record<Role, string> = {
  super_admin: "Super Admin",
  recruitment_admin: "Recruitment Admin",
  content_admin: "Content Admin",
  enquiry_admin: "Enquiry Admin",
  reviewer: "Reviewer",
};

export const PERMISSIONS = {
  "users:manage": ["super_admin"],
  "jobs:view": ["super_admin", "recruitment_admin", "reviewer"],
  "jobs:manage": ["super_admin", "recruitment_admin"],
  "applications:view": ["super_admin", "recruitment_admin"],
  "applications:cv": ["super_admin", "recruitment_admin"],
  "applications:status": ["super_admin", "recruitment_admin"],
  "applications:notes": ["super_admin", "recruitment_admin"],
  "applications:export": ["super_admin", "recruitment_admin"],
  "enquiries:view": ["super_admin", "enquiry_admin", "recruitment_admin"],
  "enquiries:manage": ["super_admin", "enquiry_admin"],
  "content:manage": ["super_admin", "content_admin"],
  "settings:manage": ["super_admin"],
  "audit:view": ["super_admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const can = (role: Role | null | undefined, p: Permission): boolean => !!role && (PERMISSIONS[p] as readonly Role[]).includes(role);

export const APPLICATION_STATUSES = ["received", "under_review", "shortlisted", "interview", "assessment", "offer", "hired", "not_selected", "withdrawn"] as const;
export const STATUS_LABEL: Record<string, string> = {
  received: "Received", under_review: "Under review", shortlisted: "Shortlisted", interview: "Interview", assessment: "Assessment",
  offer: "Offer", hired: "Hired", not_selected: "Not selected", withdrawn: "Withdrawn",
};
