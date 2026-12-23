// Central, verified company facts (source: supplied company profile).
// Items marked CONFIRM need client confirmation before launch.
export const SITE = {
  name: "Risrash HR Investment Ltd",
  short: "Risrash HR",
  rc: "10021500",
  tagline: "Your Growth Is Our Business.",
  line: "People · Performance · Growth.",
  address: "Ikare-Akoko, Akoko North East LGA, Ondo State, Nigeria",
  phone: "+234 901 916 4441",
  phoneHref: "tel:+2349019164441",
  alternatePhone: "09019174441", // CONFIRM: is this a second active line?
  email: "risrashhrinvestment@gmail.com",
  whatsappHref: "https://wa.me/2349019164441",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000", // CONFIRM: final domain not chosen
} as const;

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Our Services" },
  { href: "/careers", label: "Find Jobs" },
  { href: "/employers", label: "Employers" },
  { href: "/contact", label: "Contact Us" },
] as const;
