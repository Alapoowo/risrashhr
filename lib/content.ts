import { cacheLife, cacheTag } from "next/cache";
import { supabasePublic } from "@/lib/supabase/public";
import { SERVICES as FALLBACK_SERVICES, type Service } from "@/lib/services";
import { SITE } from "@/lib/site";

export type PublicService = Service & { seoTitle?: string; seoDescription?: string };

/** Published services from the database, cached and refreshed when an admin saves. Falls back to the built-in copy if the database is unavailable or empty. */
export async function getServices(): Promise<PublicService[]> {
  "use cache";
  cacheTag("services");
  cacheLife("hours");
  const db = supabasePublic();
  if (!db) return FALLBACK_SERVICES;
  const { data, error } = await db.from("services").select("slug,title,short_description,icon_key,body,seo_title,seo_description,sort_order").eq("is_published", true).order("sort_order");
  if (error || !data?.length) return FALLBACK_SERVICES;
  const iconOf = new Map(FALLBACK_SERVICES.map((s) => [s.slug, s.icon]));
  return data.map((r) => ({
    slug: r.slug,
    title: r.title,
    summary: r.short_description,
    icon: (r.icon_key as Service["icon"]) || iconOf.get(r.slug) || "UserSearch",
    points: Array.isArray((r.body as { points?: unknown })?.points) ? ((r.body as { points: string[] }).points) : (FALLBACK_SERVICES.find((s) => s.slug === r.slug)?.points ?? []),
    seoTitle: r.seo_title ?? undefined,
    seoDescription: r.seo_description ?? undefined,
  }));
}

export type SiteContact = { name: string; tagline: string; rc: string; phone: string; phoneHref: string; email: string; address: string; whatsappHref: string };

/** Contact facts: database settings override the built-in verified values. */
export async function getContact(): Promise<SiteContact> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  const base: SiteContact = { name: SITE.name, tagline: SITE.tagline, rc: SITE.rc, phone: SITE.phone, phoneHref: SITE.phoneHref, email: SITE.email, address: SITE.address, whatsappHref: SITE.whatsappHref };
  const db = supabasePublic();
  if (!db) return base;
  const { data } = await db.from("site_settings").select("company_name,tagline,rc_number,phone,email,address,whatsapp_number").eq("id", 1).maybeSingle();
  if (!data) return base;
  const digits = (s: string) => s.replace(/[^\d+]/g, "");
  const phone = data.phone || base.phone;
  const wa = data.whatsapp_number ? digits(data.whatsapp_number).replace(/^\+/, "") : null;
  return {
    name: data.company_name || base.name, tagline: data.tagline || base.tagline, rc: data.rc_number || base.rc,
    phone, phoneHref: `tel:${digits(phone)}`, email: data.email || base.email, address: data.address || base.address,
    whatsappHref: wa ? `https://wa.me/${wa}` : base.whatsappHref,
  };
}
