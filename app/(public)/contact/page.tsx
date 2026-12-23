import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Heading, Section } from "@/components/ui/bits";
import { getContact, getServices } from "@/lib/content";

export const metadata: Metadata = { title: "Contact Us", description: "Contact Risrash HR Investment Ltd by phone, WhatsApp, email or the enquiry form." };

async function FormWithService({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const services = await getServices();
  return <EnquiryForm kind="contact" defaultService={services.find((s) => s.slug === service)?.title} />;
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const c = await getContact();
  return (
    <Section>
      <Heading eyebrow="Contact Us" title="Talk to Risrash HR" text="For partnership, enquiries and bookings, reach us any of these ways or send the form." />
      <div className="grid gap-10 lg:grid-cols-12">
        <ul className="space-y-5 lg:col-span-5">
          <li className="flex gap-3"><MapPin className="mt-1 size-5 shrink-0 text-primary" aria-hidden /><span>{c.address}</span></li>
          <li className="flex gap-3"><Phone className="mt-1 size-5 shrink-0 text-primary" aria-hidden /><a href={c.phoneHref} className="font-semibold hover:underline">{c.phone}</a></li>
          <li className="flex gap-3"><MessageCircle className="mt-1 size-5 shrink-0 text-primary" aria-hidden /><a href={c.whatsappHref} className="font-semibold hover:underline" rel="noopener" target="_blank">Chat on WhatsApp</a></li>
          <li className="flex gap-3"><Mail className="mt-1 size-5 shrink-0 text-primary" aria-hidden /><a href={`mailto:${c.email}`} className="break-all font-semibold hover:underline">{c.email}</a></li>
        </ul>
        <div className="lg:col-span-7">
          <Suspense fallback={<div className="h-96 rounded-md border border-line bg-surface" aria-hidden />}>
            <FormWithService searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </Section>
  );
}
