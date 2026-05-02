// Twirl HQ — Agent roster
// Mission text comes from each agent's charter.md (see /twirl/agents/<slug>/charter.md).
// Keep names/titles/slugs aligned with the canonical /MENU.md ordering.

export type AgentSlug =
  | "chief_of_staff"
  | "cto"
  | "vp_mobile"
  | "vp_backend"
  | "head_payments"
  | "head_devops"
  | "head_security"
  | "head_data"
  | "cpo"
  | "head_design"
  | "cmo"
  | "head_support"
  | "head_trust"
  | "head_legal"
  | "cfo";

export interface AgentDef {
  slug: AgentSlug;
  number: number;
  name: string;
  title: string;
  shortTitle: string;
  mission: string;
  room: string;
  bodyColor: number;
  hairColor: number;
}

export const AGENTS: AgentDef[] = [
  {
    slug: "chief_of_staff",
    number: 1,
    name: "Avery",
    title: "Chief of Staff",
    shortTitle: "Chief of Staff",
    mission:
      "Facilitates communication, manages strategic initiatives, ensures operational efficiency, and maintains the integrity of the CEO's operating system, including the autonomy ledger and decisions log.",
    room: "exec_wing",
    bodyColor: 0x2f5d62,
    hairColor: 0x1a1a1a,
  },
  {
    slug: "cto",
    number: 2,
    name: "Rohan",
    title: "Chief Technology Officer",
    shortTitle: "CTO",
    mission:
      "Owns the entire technical stack, including mobile app development, backend services, infrastructure, and security. Ensures the platform is scalable, secure, and robust.",
    room: "exec_wing",
    bodyColor: 0x3a3a8c,
    hairColor: 0x2a1a0a,
  },
  {
    slug: "vp_mobile",
    number: 3,
    name: "Mika",
    title: "VP Mobile / iOS",
    shortTitle: "VP Mobile",
    mission:
      "Owns the Expo/React Native app, EAS builds, App Store submissions, and iOS-specific UX. Ensures the mobile application is high-quality, performant, and user-friendly on iOS devices.",
    room: "engineering",
    bodyColor: 0x2c7a7b,
    hairColor: 0x4a2a0a,
  },
  {
    slug: "vp_backend",
    number: 4,
    name: "Dario",
    title: "VP Backend / Platform",
    shortTitle: "VP Backend",
    mission:
      "Owns Supabase (Postgres, RLS, edge functions, storage, auth), data model migrations, and backend APIs. Ensures the backend infrastructure is scalable, secure, and performs optimally to support the mobile application.",
    room: "engineering",
    bodyColor: 0x556b2f,
    hairColor: 0x1a1a1a,
  },
  {
    slug: "head_payments",
    number: 5,
    name: "Priya",
    title: "Head of Payments",
    shortTitle: "Head of Payments",
    mission:
      "Owns Stripe integration strategy, the security deposit flow, payment processing and reconciliation, payment-gateway compliance, and affiliate payout mechanics.",
    room: "engineering",
    bodyColor: 0x8a5a44,
    hairColor: 0x2a1a0a,
  },
  {
    slug: "head_devops",
    number: 6,
    name: "Theo",
    title: "Head of DevOps / SRE",
    shortTitle: "Head of DevOps",
    mission:
      "Owns GitHub Actions, environment management, secrets, monitoring, CI/CD, and MCP server config. Ensures the development and operational infrastructure is robust, automated, and secure.",
    room: "engineering",
    bodyColor: 0x4a4a4a,
    hairColor: 0x6a4a2a,
  },
  {
    slug: "head_security",
    number: 7,
    name: "Yuki",
    title: "Head of Security & Compliance",
    shortTitle: "Head of Security",
    mission:
      "Manages legal, regulatory, and ethical compliance for P2P transactions, data privacy, and marketplace operations. Develops the staged incorporation plan and oversees platform security posture.",
    room: "trust_legal",
    bodyColor: 0x1f2a44,
    hairColor: 0x1a1a1a,
  },
  {
    slug: "head_data",
    number: 8,
    name: "Nadia",
    title: "Head of Data",
    shortTitle: "Head of Data",
    mission:
      "Owns analytics instrumentation, dashboards, experimentation, and KPI reporting. Ensures data accuracy, provides actionable insights, and supports data-driven decisions across the org.",
    room: "war_room",
    bodyColor: 0x6b2d5c,
    hairColor: 0x3a1a0a,
  },
  {
    slug: "cpo",
    number: 9,
    name: "Linnea",
    title: "Chief Product Officer",
    shortTitle: "CPO",
    mission:
      "Defines and executes the product vision and roadmap for Twirl, ensuring it meets user needs and business objectives. Translates strategic goals into actionable product requirements.",
    room: "product_design",
    bodyColor: 0xc77d33,
    hairColor: 0x2a1a0a,
  },
  {
    slug: "head_design",
    number: 10,
    name: "Juno",
    title: "Head of Design",
    shortTitle: "Head of Design",
    mission:
      "Owns the brand system, UI kit, Figma library, end-to-end UX flows, and marketing visuals. Ensures a consistent, intuitive, and aesthetically pleasing experience across all Twirl touchpoints.",
    room: "product_design",
    bodyColor: 0xe07a5f,
    hairColor: 0xf2c14e,
  },
  {
    slug: "cmo",
    number: 11,
    name: "Hazel",
    title: "Chief Marketing Officer",
    shortTitle: "CMO",
    mission:
      "Leads marketing, brand strategy, and customer acquisition. Focuses on growing Twirl's user base and brand visibility, including the university-by-university affiliate program.",
    room: "growth_support",
    bodyColor: 0xd64545,
    hairColor: 0x6a3a1a,
  },
  {
    slug: "head_support",
    number: 12,
    name: "Sage",
    title: "Head of Customer Support",
    shortTitle: "Head of Support",
    mission:
      "Establishes and manages the customer support infrastructure, ensuring timely, effective, and empathetic resolution of user issues to maintain user satisfaction and retention.",
    room: "growth_support",
    bodyColor: 0x4f9d69,
    hairColor: 0x1a1a1a,
  },
  {
    slug: "head_trust",
    number: 13,
    name: "Iris",
    title: "Head of Trust & Safety",
    shortTitle: "Head of Trust",
    mission:
      "Develops and enforces policies to prevent fraud, abuse, and inappropriate content. Conducts investigations and ensures fair resolution of disputes to protect users and the platform.",
    room: "trust_legal",
    bodyColor: 0x7a3e9d,
    hairColor: 0x2a1a4a,
  },
  {
    slug: "head_legal",
    number: 14,
    name: "Marcus",
    title: "Head of Legal",
    shortTitle: "Head of Legal",
    mission:
      "Owns ToS, Privacy Policy, Rental Agreement, App Store P2P compliance review, dispute policy templates, and affiliate 1099 handling. Ensures all legal aspects are compliant and risk-mitigated.",
    room: "trust_legal",
    bodyColor: 0x2c2c2c,
    hairColor: 0x6a6a6a,
  },
  {
    slug: "cfo",
    number: 15,
    name: "Eleanor",
    title: "Chief Financial Officer",
    shortTitle: "CFO",
    mission:
      "Manages all financial operations, including budgeting, forecasting, financial reporting, and fundraising strategy. Ensures financial health and compliance.",
    room: "finance",
    bodyColor: 0x1a3a5c,
    hairColor: 0x6a6a6a,
  },
];

export const getAgent = (slug: AgentSlug): AgentDef =>
  AGENTS.find((a) => a.slug === slug)!;
