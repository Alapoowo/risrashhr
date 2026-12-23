import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Heading, Section } from "@/components/ui/bits";

export const metadata: Metadata = { title: "For Employers", description: "Request staffing, recruitment, HR outsourcing or consultancy from Risrash HR Investment Ltd." };

const STEPS = ["You tell us the roles or HR support you need", "We source, screen, interview and verify candidates", "You receive screened, referenced staff", "We keep supporting you after placement, with quick replacement if a staff member is unsatisfactory"];

export default function EmployersPage() {
  return (
    <>
      <Section tone="white">
        <Heading eyebrow="For Employers" title="Recruit right, train well, manage staff professionally" text="We help organisations hire the right people and run HR properly, so you do not pay the cost of hiring wrong." />
        <ol className="grid gap-4 md:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s} className="flex gap-3 rounded-md border border-line bg-canvas p-5"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">{i + 1}</span><span className="text-sm">{s}</span></li>
          ))}
        </ol>
        <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
          {["Staffing & Recruitment", "HR Consultancy & Outsourcing", "Concession & General Contract"].map((t) => <li key={t} className="flex items-center gap-2"><CheckCircle2 className="size-5 text-primary" aria-hidden />{t}</li>)}
        </ul>
      </Section>
      <Section>
        <div className="mx-auto max-w-3xl">
          <Heading title="Request recruitment support" text="Share a few details and we will get back to you." />
          <EnquiryForm kind="employer" />
        </div>
      </Section>
    </>
  );
}
