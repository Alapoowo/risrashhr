import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Briefcase, ClipboardList, FileText, Inbox, LayoutDashboard, LogOut, ScrollText, Settings, UserRound, Users, Wrench, Image as ImageIcon, Newspaper } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { can, ROLE_LABEL, type Permission } from "@/lib/permissions";
import { signOut } from "@/app/actions/auth";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

const NAV: { href: string; label: string; icon: typeof Briefcase; perm?: Permission }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/jobs", label: "Jobs", icon: Briefcase, perm: "jobs:view" },
  { href: "/admin/applications", label: "Applications", icon: ClipboardList, perm: "applications:view" },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, perm: "enquiries:view" },
  { href: "/admin/services", label: "Services", icon: Wrench, perm: "content:manage" },
  { href: "/admin/posts", label: "Insights", icon: Newspaper, perm: "content:manage" },
  { href: "/admin/media", label: "Media", icon: ImageIcon, perm: "content:manage" },
  { href: "/admin/users", label: "Users", icon: Users, perm: "users:manage" },
  { href: "/admin/settings", label: "Settings", icon: Settings, perm: "settings:manage" },
  { href: "/admin/audit-logs", label: "Audit log", icon: ScrollText, perm: "audit:view" },
  { href: "/admin/account", label: "My account", icon: UserRound },
];

async function Shell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex min-h-screen flex-1 flex-col lg:flex-row">
      <aside className="border-b border-line bg-surface lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-4 lg:block"><Logo /><div className="lg:hidden"><ThemeToggle /></div></div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-6">
          {NAV.filter((n) => !n.perm || can(admin.role, n.perm)).map((n) => (
            <Link key={n.href} href={n.href} className="flex shrink-0 items-center gap-2 rounded px-3 py-2 text-sm font-medium text-ink-muted hover:bg-tint hover:text-ink"><n.icon className="size-4" aria-hidden />{n.label}</Link>
          ))}
        </nav>
        <div className="hidden border-t border-line p-4 text-sm lg:block">
          <p className="truncate font-semibold">{admin.name}</p>
          <p className="mb-3 text-xs text-ink-muted">{ROLE_LABEL[admin.role]}</p>
          <div className="flex items-center gap-2">
            <form action={signOut}><button type="submit" className="inline-flex items-center gap-2 rounded border border-line px-3 py-2 text-sm font-medium hover:bg-tint"><LogOut className="size-4" aria-hidden />Sign out</button></form>
            <ThemeToggle />
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1 bg-canvas p-5 lg:p-8">{children}</div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="flex-1 bg-canvas" aria-busy />}><Shell>{children}</Shell></Suspense>;
}
