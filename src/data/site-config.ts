const OFFICIAL_SOCIAL_IDS = {
  linkedin_company: "sourcerating",
  youtube_handle: "@sourcerating",
} as const;

const LINKEDIN_HOST = "www.linkedin.com";
const YOUTUBE_HOST = "www.youtube.com";

export const officialSocialLinks = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: `https://${LINKEDIN_HOST}/company/${OFFICIAL_SOCIAL_IDS.linkedin_company}/`,
  },
  {
    id: "youtube",
    label: "YouTube",
    href: `https://${YOUTUBE_HOST}/${OFFICIAL_SOCIAL_IDS.youtube_handle}`,
  },
] as const;

export const siteConfig = {
  name: "SourceRating",
  tagline: "Business conversations you can follow through",
  domain: "www.sourcerating.com",
  url: "https://www.sourcerating.com",
  description:
    "Work with customers, suppliers and partners in one place. Keep decisions, documents and confirmations tied to the conversation.",
  author: "James Cheng",
  operatorNotice:
    "SourceRating is owned and operated by AnThai Ventures LLC, a limited liability company registered in Wyoming, United States, and operates from Thailand.",
  locale: "en_US",
  contact: { email: "contact@sourcerating.com", wechat: "SourceRating" },
  social: {
    linkedin: "https://www.linkedin.com/in/hcrdi",
    linkedin_company: OFFICIAL_SOCIAL_IDS.linkedin_company,
    youtube_handle: OFFICIAL_SOCIAL_IDS.youtube_handle,
    official: officialSocialLinks,
  },
  nav: [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Buyer Guides", href: "/buyer-decisions" },
    { label: "Pricing", href: "/pricing" },
    { label: "Playbook", href: "/playbook" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  footer: {
    tagline:
      "Buyer-side supplier verification, factory audits, and engineering procurement support across China, Vietnam, and Southeast Asia.",
    quickLinks: [
      { label: "Services", href: "/services" },
      { label: "Buyer Guides", href: "/buyer-decisions" },
      { label: "Pricing", href: "/pricing" },
      { label: "Playbook", href: "/playbook" },
      { label: "Industries", href: "/industries" },
      { label: "Case Studies", href: "/case-studies" },
    ],
    company: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    legal: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
} as const;
