import React from "react";
import { LandingPremium } from "@/components/loyerclair/landing-premium";
import { readPublicPricingCatalog } from "@/lib/data/public-plans";

export const dynamic = "force-dynamic";

/** Public landing page. All displayed prices and plan limits are read server-side from public.plans. */
export default async function HomePage() {
  const catalog = await readPublicPricingCatalog();
  return (
    <LandingPremium
      plans={catalog.plans}
      catalogAvailable={catalog.source === "base"}
    />
  );
}
