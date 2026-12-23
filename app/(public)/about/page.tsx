import type { Metadata } from "next";
import { Heading, Section } from "@/components/ui/bits";
import { VALUES } from "@/lib/services";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About Us", description: "Risrash HR Investment Ltd is a registered HR management, business consulting and general contract firm in Ikare-Akoko, Ondo State." };

export default function AboutPage() {
  return (
    <>
      <Section tone="white">
        <Heading eyebrow="About Us" title="Bridging organisations and qualified, disciplined manpower" />
        <div className="max-w-3xl space-y-4 text-ink-muted">
          <p>Risrash HR Investment Ltd is a duly registered Human Resource Management, Business Consulting and General Contract firm (RC No: <span className="font-mono text-sm">{SITE.rc}</span>), established to bridge the gap between organisations and qualified, disciplined and productive manpower.</p>
          <p>We are based in {SITE.address}. We serve companies, industries, government-owned establishments, private organisations, schools, hospitals, filling stations, businesses, religious organisations and NGOs within Ikare, Ondo State and beyond.</p>
          <p>We believe that every organisation succeeds or fails based on the quality of its people. That is why we are committed to helping organisations recruit right, train well and manage staff professionally, both physically and online.</p>
        </div>
      </Section>
      <Section>
        <div className="grid gap-8 md:grid-cols-2">
          {/* CONFIRM: the source profile layout is ambiguous about which statement belongs under Vision and which under Mission. */}
          <div className="rounded-md border border-line bg-surface p-8">
            <h2 className="font-display text-xl font-bold">Our Vision</h2>
            <p className="mt-3 text-ink-muted">To be the most trusted Human Resource and Business partner in Nigeria and beyond, known for providing excellent staff, excellent training and excellent HR solutions.</p>
          </div>
          <div className="rounded-md border border-line bg-surface p-8">
            <h2 className="font-display text-xl font-bold">Our Mission</h2>
            <p className="mt-3 text-ink-muted">To help organisations grow by providing qualified staff, building human capacity, and delivering professional HR, concession and general contract services that promote productivity, discipline and excellence.</p>
          </div>
        </div>
      </Section>
      <Section tone="white">
        <Heading eyebrow="Core Values" title="What guides our work" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {VALUES.map((v) => <li key={v.name} className="space-y-1 border-t-2 border-primary pt-4"><h3 className="font-semibold">{v.name}</h3><p className="text-sm text-ink-muted">{v.text}</p></li>)}
        </ul>
      </Section>
      <Section>
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl font-bold">Our promise</h2>
          <p className="text-ink-muted">We promise to deliver staff and services that will add value to your organisation. {SITE.tagline}</p>
        </div>
      </Section>
    </>
  );
}
