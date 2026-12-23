import { z } from "zod";

// Nigerian-friendly phone: digits with optional +, spaces, dashes. 7-20 chars after cleaning.
const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, ""))
  .refine((v) => v === "" || /^\+?\d{7,19}$/.test(v), "Enter a valid phone number");

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

export const SERVICE_OPTIONS = [
  "Staffing & Recruitment",
  "Human Capital Development",
  "Training & Capacity Building",
  "HR Consultancy & Outsourcing",
  "Online HR Solutions",
  "Concession & General Contract",
  "Business Advisory & Consultancy",
  "Graduate & NYSC Placement Support",
] as const;

export const ORG_TYPES = [
  "Company or industry",
  "Government establishment",
  "School or educational institution",
  "Hospital, clinic or pharmacy",
  "Filling station or retail business",
  "Hotel, supermarket or SME",
  "Church, mosque or NGO",
  "Other",
] as const;

const base = {
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email").optional().or(z.literal("").transform(() => undefined)),
  phone: phone.optional(),
  message: z.string().trim().min(10, "Please tell us a little more (at least 10 characters)").max(4000),
  // honeypot: real users never fill this
  website: z.string().max(0).optional(),
};

const needContact = (d: { email?: string; phone?: string }) => Boolean(d.email || d.phone);
const contactMsg = { message: "Give us an email or a phone number so we can reply", path: ["email"] };

export const contactSchema = z.object({ ...base, enquiry_type: z.enum(["general", "service"]), service_requested: z.enum(SERVICE_OPTIONS).optional().or(z.literal("").transform(() => undefined)) }).refine(needContact, contactMsg);

export const employerSchema = z
  .object({
    ...base,
    enquiry_type: z.literal("employer_request"),
    organisation_name: z.string().trim().min(2, "Enter your organisation's name").max(200),
    organisation_type: z.enum(ORG_TYPES).optional().or(z.literal("").transform(() => undefined)),
    service_requested: z.enum(SERVICE_OPTIONS).optional().or(z.literal("").transform(() => undefined)),
    roles_required: optionalText(2000),
    staff_count: z.coerce.number().int().min(0).max(100000).optional().or(z.literal("").transform(() => undefined)),
    location: optionalText(120),
  })
  .refine(needContact, contactMsg);

export const trainingSchema = z
  .object({
    ...base,
    enquiry_type: z.literal("training"),
    organisation_name: optionalText(200),
    staff_count: z.coerce.number().int().min(0).max(100000).optional().or(z.literal("").transform(() => undefined)),
    location: optionalText(120),
  })
  .refine(needContact, contactMsg);

export const enquirySchema = z.union([employerSchema, trainingSchema, contactSchema]);
export type EnquiryInput = z.infer<typeof enquirySchema>;
