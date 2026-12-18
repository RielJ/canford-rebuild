import beachfront from "@/assets/canford/beachfront-tower.jpg";
import coastAerial from "@/assets/canford/coast-aerial.jpg";
import coastDawn from "@/assets/canford/coast-dawn.jpg";

/**
 * P6 · Book an appraisal. Copy and placeholder data from the frames (IV9 / IYZ / J2R and the
 * Address search frame). The booking itself is invented: slot, reference, address and the
 * suggestion list are placeholders; Roland Evans is the real principal, his direct line and
 * "Principal" title are placeholders, and 07 5538 8835 is the real office line.
 */

export const STEP_COUNT = 3;

/** Photo, copy and crumbs per step. Step 3 is the confirmation. */
export const HERO = [
  {
    step: 1,
    photo: coastAerial,
    position: "center 40%",
    eyebrow: "Book an appraisal · Free and confidential",
    title: "Tell us about the site.",
    lede: "Three short steps: the site, you, and a time to talk. A written appraisal follows within five working days.",
    checks: [
      "Free, with no obligation to list",
      "Comparable sales and buyer depth in writing",
      "Your address is shared with nobody",
    ],
  },
  {
    step: 2,
    photo: beachfront,
    position: "center 40%",
    eyebrow: "Book an appraisal · Free and confidential",
    title: "Now, tell us about you.",
    lede: "Body corporates and committees are welcome. Tell us who owns the site, and we will send the right person.",
    checks: ["Your details go to Canford only", "We call before we visit"],
  },
  {
    step: 3,
    photo: coastDawn,
    position: "center 55%",
    eyebrow: "Book an appraisal · Booked",
    title: "You are booked in.",
    lede: "Thank you, {firstName}. Roland Evans will meet you at the site. Nothing to prepare: bring the title if you have it.",
    checks: [],
  },
] as const;

export const CRUMBS = [
  { label: "Home", href: "/" },
  { label: "Sell with us", href: "/sell-with-us" },
];

export const SITE_TYPES = [
  { value: "development", label: "Development site" },
  { value: "body-corporate", label: "Body corporate block" },
  { value: "vacant", label: "Vacant land" },
  { value: "beachfront", label: "Beachfront" },
  { value: "other", label: "Other" },
];

export const UNITS = [
  { value: "m2", label: "m²" },
  { value: "ha", label: "ha" },
];

export const OWNERS = [
  { value: "sole", label: "Sole owner" },
  { value: "body-corporate", label: "Body corporate" },
  { value: "company", label: "Company" },
];

export const TIMING = [
  { value: "3-months", label: "Within 3 months" },
  { value: "year", label: "Within a year" },
  { value: "exploring", label: "Just exploring" },
];

export const CONTACT = [
  { value: "phone", label: "Phone" },
  { value: "email", label: "Email" },
  { value: "either", label: "Either" },
];

/** Placeholder address suggestions for the search field. */
export const ADDRESSES = [
  { street: "14 Hamilton Avenue", place: "Surfers Paradise QLD 4217" },
  { street: "14 Hamilton Street", place: "Coolangatta QLD 4225" },
  { street: "14 Hamlet Court", place: "Broadbeach Waters QLD 4218" },
  { street: "22 Thomas Drive", place: "Chevron Island QLD 4217" },
  { street: "3 Hedges Avenue", place: "Mermaid Beach QLD 4218" },
  { street: "118 Old Burleigh Road", place: "Broadbeach QLD 4218" },
  { street: "9 The Esplanade", place: "Surfers Paradise QLD 4217" },
  { street: "41 Gold Coast Highway", place: "Main Beach QLD 4217" },
];

export const PREFILL = {
  address: "14 Hamilton Avenue, Surfers Paradise QLD 4217",
  landSize: "2,480",
  fullName: "Maria Kovacs",
  email: "maria.kovacs@harbourview.com.au",
  phone: "0412 345 678",
};

export const BOOKING = {
  reference: "CF-2026-0417",
  month: "Jan",
  day: "21",
  when: "Thursday, 10:30 am",
  length: "45 minutes",
  appraiser: { name: "Roland Evans", initials: "RE", title: "Principal", phone: "07 5538 8835" },
};

/** "What happens next" (placeholder timings). */
export const NEXT_STEPS = [
  {
    n: "01",
    title: "Confirmation by email",
    body: "You will get a short confirmation now, with a calendar invite.",
    when: "Today",
  },
  {
    n: "02",
    title: "A call before the visit",
    body: "Roland calls the day before to confirm access and the title details.",
    when: "Wed 20 Jan",
  },
  {
    n: "03",
    title: "Site walk-through",
    body: "We walk the site for 45 minutes, then start the written appraisal.",
    when: "Thu 21 Jan, 10:30 am",
  },
  {
    n: "04",
    title: "Your written appraisal",
    body: "Value range, comparable sales and buyer depth, in writing.",
    when: "By Thu 28 Jan",
  },
];

export const CALENDARS = ["Google", "Apple", "Outlook"];

export const LINKS = [
  { label: "Back to home", href: "/" },
  { label: "See the track record", href: "/track-record" },
  { label: "Read market notes", href: "/insights" },
];

/** Same pattern as the email field: something@something.tld. */
export const EMAIL_PATTERN = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+";
