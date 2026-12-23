import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex justify-center"><Logo /></div>
        <div className="space-y-1 text-center"><h1 className="font-display text-2xl font-bold">Staff sign in</h1><p className="text-sm text-ink-muted">Authorised staff only.</p></div>
        <LoginForm />
      </div>
    </main>
  );
}
