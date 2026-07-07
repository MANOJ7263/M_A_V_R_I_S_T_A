/**
 * Certificate pricing tier definitions for Mavrrix.
 *
 * IMPORTANT: Pricing information on the public site is permitted as of the
 * current implementation plan revision. Pricing was previously hidden
 * post-enrollment only; the /pricing page now displays the full tier table.
 *
 * Certificate payment is processed only after a student completes the 30-day
 * program — enrollment remains free at all times.
 *
 * TODO: Wire these definitions to the Razorpay checkout integration once
 * the student dashboard backend is ready.
 */

export interface PricingTier {
  id: string;
  name: string;
  /** Price in INR */
  price: number;
  subtitle: string;
  popular: boolean;
  description: string;
  features: { label: string; included: boolean }[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "basic",
    name: "Basic",
    price: 99,
    subtitle: "Digital certificate only",
    popular: false,
    description: "Proof of completion with a download link sent to your email.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "LinkedIn-optimised image export", included: false },
      { label: "Hard-copy (physical) certificate", included: false },
      { label: "Assessment + Stipend eligibility", included: false },
    ],
  },
  {
    id: "standard",
    name: "Standard",
    price: 199,
    subtitle: "Most popular",
    popular: true,
    description:
      "Digital certificate plus a LinkedIn-ready image for your profile and posts.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "LinkedIn-optimised image export", included: true },
      { label: "Hard-copy (physical) certificate", included: false },
      { label: "Assessment + Stipend eligibility", included: false },
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: 349,
    subtitle: "Physical + digital",
    popular: false,
    description:
      "Everything in Standard, plus a printed certificate delivered to your address.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "LinkedIn-optimised image export", included: true },
      { label: "Hard-copy (physical) certificate", included: true },
      { label: "Assessment + Stipend eligibility", included: false },
    ],
  },
  {
    id: "assessment",
    name: "Assessment Track",
    price: 499,
    subtitle: "Stipend eligibility",
    popular: false,
    description:
      "After program completion, sit a proctored domain assessment. Passing makes you eligible — not guaranteed — for a stipend-based extension role.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "LinkedIn-optimised image export", included: true },
      { label: "Hard-copy (physical) certificate", included: false },
      { label: "Assessment + Stipend eligibility", included: true },
    ],
  },
];

/** Human-readable note for internal use */
export const PRICING_NOTE =
  "Pricing disclosed post-enrollment on /pricing. Enrollment itself is always free.";
