import type { PlanId } from "./types";

export interface PlanDetails {
  id: PlanId;
  name: string;
  price: string;
  priceNote: string;
  description: string;
  features: string[];
  sessionsPerMonth: number | "unlimited";
  cta: string;
  highlighted?: boolean;
}

export const PLANS: PlanDetails[] = [
  {
    id: "free",
    name: "Free",
    price: "0 zł",
    priceNote: "forever",
    description: "Try AI interview practice with no commitment.",
    features: [
      "2 mock interviews per month",
      "CV & job-tailored questions",
      "Basic session summary",
      "Voice or text answers",
    ],
    sessionsPerMonth: 2,
    cta: "Start free",
  },
  {
    id: "premium",
    name: "Premium",
    price: "49 zł",
    priceNote: "/ month",
    description: "Unlimited practice for active job seekers.",
    features: [
      "Unlimited mock interviews",
      "Adaptive follow-up questions",
      "Detailed performance reports",
      "Real-time coaching hints",
    ],
    sessionsPerMonth: "unlimited",
    cta: "Go Premium",
    highlighted: true,
  },
  {
    id: "professional",
    name: "Professional",
    price: "89 zł",
    priceNote: "/ month",
    description: "Advanced analytics and industry modules.",
    features: [
      "Everything in Premium",
      "Industry-specific modules",
      "Advanced analytics dashboard",
      "Personalized career recommendations",
    ],
    sessionsPerMonth: "unlimited",
    cta: "Go Professional",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    priceNote: "pricing",
    description: "For universities, career centers, and companies.",
    features: [
      "Institutional dashboards",
      "Bulk student licenses",
      "Custom branding options",
      "Dedicated support",
    ],
    sessionsPerMonth: "unlimited",
    cta: "Contact sales",
  },
];

export function getSessionLimit(plan: PlanId): number {
  if (plan === "free") return 2;
  return Infinity;
}

export function canStartSession(
  plan: PlanId,
  sessionsUsedThisMonth: number
): boolean {
  const limit = getSessionLimit(plan);
  if (limit === Infinity) return true;
  return sessionsUsedThisMonth < limit;
}
