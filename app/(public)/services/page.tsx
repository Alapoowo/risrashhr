import type { Metadata } from "next";
import { Heading, Section, ServiceCard } from "@/components/ui/bits";
import { getServices } from "@/lib/content";

export const metadata: Metadata = { title: "Our Services", description: "Staffing and recruitment, HR consultancy, training, online HR, concession and general contracts, business advisory and graduate placement support." };

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <Section>
      <Heading eyebrow="Our Services" title="Eight services, one HR partner" text="Choose a service to see what it covers, then send us a request." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{services.map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
    </Section>
  );
}
