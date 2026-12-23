// The eight services, worded from the company profile. Copy awaits client approval.
export type Service = {
  slug: string;
  title: string;
  icon: "UserSearch" | "TrendingUp" | "GraduationCap" | "ClipboardList" | "Laptop" | "Handshake" | "Lightbulb" | "Compass";
  summary: string;
  points: string[];
};

export const SERVICES: Service[] = [
  {
    slug: "staffing-recruitment",
    title: "Staffing & Recruitment",
    icon: "UserSearch",
    summary: "We source, screen, interview, verify and place qualified staff for organisations.",
    points: ["Teachers and nurses", "Cashiers and pump attendants", "Drivers, secretaries and admin officers", "Cleaners, security staff and more"],
  },
  {
    slug: "human-capital-development",
    title: "Human Capital Development",
    icon: "TrendingUp",
    summary: "We help organisations develop their staff and plan for the future.",
    points: ["Performance appraisal", "Career guidance", "Staff motivation", "Succession planning"],
  },
  {
    slug: "training-capacity-building",
    title: "Training & Capacity Building",
    icon: "GraduationCap",
    summary: "Training that improves staff performance, delivered to fit your organisation.",
    points: ["Staff induction", "Customer service training", "Work ethics", "Leadership and job-specific training"],
  },
  {
    slug: "hr-consultancy-outsourcing",
    title: "HR Consultancy & Outsourcing",
    icon: "ClipboardList",
    summary: "We set up your HR function and can manage staff on your behalf.",
    points: ["HR department set-up and staff files", "Employment contracts and staff handbooks", "HR policies and payroll structure", "Disciplinary procedures and staff management"],
  },
  {
    slug: "online-hr-solutions",
    title: "Online HR Solutions",
    icon: "Laptop",
    summary: "HR support for organisations and individuals anywhere in Nigeria and beyond, without distance as a barrier.",
    points: ["Online recruitment and virtual interviews", "Online staff training", "Online HR consultancy and audits", "CV review and remote HR support"],
  },
  {
    slug: "concession-general-contract",
    title: "Concession & General Contract",
    icon: "Handshake",
    summary: "Concession services and general contracts for government-owned and private establishments, companies and industries.",
    points: ["Supply of manpower", "Facility support services", "Procurement of office materials and equipment", "General service contracts"],
  },
  {
    slug: "business-advisory-consultancy",
    title: "Business Advisory & Consultancy",
    icon: "Lightbulb",
    summary: "Advice for business owners on how to structure, manage and grow for long-term success.",
    points: ["Business structure", "Management", "Long-term growth"],
  },
  {
    slug: "graduate-nysc-placement-support",
    title: "Graduate & NYSC Placement Support",
    icon: "Compass",
    summary: "Support for fresh graduates and Corps Members to get job-ready and placed.",
    points: ["Job readiness", "CV writing", "Interview preparation", "Placement opportunities"],
  },
];

export const WHO_WE_SERVE = [
  "Companies and industries, government-owned and private",
  "Government establishments, ministries, departments and agencies",
  "Schools and educational institutions",
  "Hospitals, clinics and pharmacies",
  "Filling stations and retail businesses",
  "Hotels, supermarkets and SMEs",
  "Churches, mosques and NGOs",
  "Corporate organisations and individuals",
];

export const WHY_US = [
  "We save you the time and cost of hiring the wrong staff",
  "All our staff are properly screened and referenced",
  "Quick replacement if a staff member is unsatisfactory",
  "We serve both government and private organisations",
  "Physical and online HR services; distance is not a barrier",
  "Trusted for concession and general contracts",
  "We understand the local environment and can deliver fast",
  "Flexible and affordable partnership packages",
  "Continuous support even after placement",
];

export const VALUES = [
  { name: "Integrity", text: "We do honest and transparent business." },
  { name: "Excellence", text: "We deliver quality in every assignment." },
  { name: "Discipline", text: "We believe in order, punctuality and professionalism." },
  { name: "Confidentiality", text: "We protect our clients' information." },
  { name: "Customer Satisfaction", text: "Our clients' growth is our priority." },
];
