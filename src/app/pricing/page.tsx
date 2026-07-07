import { redirect } from "next/navigation";

// Pricing information is only disclosed post-enrollment, inside the student dashboard
// after task completion — not on public-facing pages. Redirecting to /certification
// which explains our organisational credentials.
export default function PricingPage() {
  redirect("/certification");
}
