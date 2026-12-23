import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Heading, Section } from "@/components/ui/bits";

export const metadata: Metadata = { title: "Training & Capacity Building", description: "Staff induction, customer service, work ethics, leadership and job-specific training for organisations." };

const TOPICS = ["Staff induction", "Customer service training", "Work ethics", "Leadership training", "Job-specific training"];

export default function TrainingPage() {
  return (
    <>
      <Section tone="white">
        <Heading eyebrow="Training & Capacity Building" title="Empowering people. Enhancing skills." text="Training that improves staff performance, available on-site or online." />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t) => <li key={t} className="flex items-center gap-3 rounded-md border border-line bg-canvas p-4 text-sm font-medium"><CheckCircle2 className="size-5 shrink-0 text-primary" aria-hidden />{t}</li>)}
        </ul>
      </Section>
      <Section>
        <div className="mx-auto max-w-3xl">
          <Heading title="Ask about training" text="Tell us who needs training and we will propose a programme." />
          <EnquiryForm kind="training" />
        </div>
      </Section>
    </>
  );
}
