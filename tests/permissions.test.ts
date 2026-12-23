import { describe, expect, it } from "vitest";
import { can, PERMISSIONS, type Permission, type Role } from "@/lib/permissions";
import { csvCell, safeTerm } from "@/lib/search";
import { JOB_TRANSITIONS, slugify } from "@/lib/validation/job";

const ROLES: Role[] = ["super_admin", "recruitment_admin", "content_admin", "enquiry_admin", "reviewer"];
const matrix: Record<Permission, Role[]> = {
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
};

describe("role permissions (least privilege)", () => {
  it("matches the approved role matrix exactly", () => {
    for (const p of Object.keys(PERMISSIONS) as Permission[])
      for (const r of ROLES) expect(can(r, p), `${r} / ${p}`).toBe(matrix[p].includes(r));
  });
  it("denies anonymous and unknown roles", () => {
    for (const p of Object.keys(PERMISSIONS) as Permission[]) { expect(can(null, p)).toBe(false); expect(can(undefined, p)).toBe(false); expect(can("hacker" as Role, p)).toBe(false); }
  });
  it("keeps CVs and applicant data away from content and enquiry staff", () => {
    for (const r of ["content_admin", "enquiry_admin", "reviewer"] as Role[]) { expect(can(r, "applications:cv")).toBe(false); expect(can(r, "applications:view")).toBe(false); expect(can(r, "applications:export")).toBe(false); }
  });
  it("only the Super Admin manages users, settings and the audit log", () => {
    for (const r of ROLES.filter((x) => x !== "super_admin")) for (const p of ["users:manage", "settings:manage", "audit:view"] as Permission[]) expect(can(r, p)).toBe(false);
  });
});

describe("job status transitions", () => {
  it("cannot reopen or publish from invalid states", () => {
    expect(JOB_TRANSITIONS.archived).not.toContain("published");
    expect(JOB_TRANSITIONS.draft).not.toContain("closed");
    expect(JOB_TRANSITIONS.published).toContain("closed");
  });
});

describe("helpers", () => {
  it("slugify is URL safe", () => { expect(slugify("  HR Officer — Akure (2027)! ")).toBe("hr-officer-akure-2027"); expect(slugify("Ìṣẹ́ Ọ̀dẹ̀")).toMatch(/^[a-z0-9-]*$/); });
  it("safeTerm strips filter-injection characters", () => { expect(safeTerm("a,b),status.eq.admin")).not.toMatch(/[,()]/); expect(safeTerm("ada@example.com")).toBe("ada@example.com"); });
  it("csvCell neutralises spreadsheet formulas and quotes", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell("+234 901")).toBe(`"'+234 901"`);
    expect(csvCell(null)).toBe('""');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  });
});
