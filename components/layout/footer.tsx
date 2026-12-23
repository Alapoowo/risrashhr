import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { NAV, SITE } from "@/lib/site";
import { getContact, getServices } from "@/lib/content";
import { Logo } from "./logo";

export async function SiteFooter() {
  const [c, services] = await Promise.all([getContact(), getServices()]);
  return (
    <footer className="bg-navy text-secondary-container">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm">{c.tagline} {SITE.line}</p>
          <p className="font-mono text-xs">RC No: {c.rc}</p>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold text-white">Company</h2>
          <ul className="space-y-2 text-sm">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>)}
            <li><Link href="/training" className="hover:text-white">Training</Link></li>
            <li><Link href="/insights" className="hover:text-white">Insights</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold text-white">Services</h2>
          <ul className="space-y-2 text-sm">
            {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-white">{s.title}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold text-white">Contact</h2>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />{c.address}</li>
            <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0" aria-hidden /><a href={c.phoneHref} className="hover:text-white">{c.phone}</a></li>
            <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0" aria-hidden /><a href={`mailto:${c.email}`} className="break-all hover:text-white">{c.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs sm:flex-row sm:justify-between">
          <p>© {c.name}. All rights reserved.</p>
          <p className="flex gap-4"><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link></p>
        </div>
      </div>
    </footer>
  );
}
