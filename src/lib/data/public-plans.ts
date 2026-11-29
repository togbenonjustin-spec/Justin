import { createSupabaseUserClient } from "@/lib/supabase/server";

export interface PlanFeatureView {
  code: string;
  label: string;
}

export interface PlanView {
  code: string;
  name: string;
  tagline: string;
  priceMonthlyXof: number;
  maxActiveTenants: number;
  features: PlanFeatureView[];
}

export interface PublicPricingCatalog {
  plans: PlanView[];
  source: "base" | "indisponible";
}

function toInt(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}

/** Read public plan names, prices, limits and features from Supabase on each request. */
export async function readPublicPricingCatalog(): Promise<PublicPricingCatalog> {
  const supabase = createSupabaseUserClient();
  if (!supabase) return { plans: [], source: "indisponible" };

  const { data, error } = await supabase
    .from("plans")
    .select(
      "code, name, tagline, price_monthly_xof, max_active_tenants, active, position, features:plan_feature_flags(feature_code, label)"
    )
    .eq("active", true)
    .eq("sellable", true)
    .order("position", { ascending: true });

  if (error || !Array.isArray(data)) {
    return { plans: [], source: "indisponible" };
  }

  const plans = data.map((row) => {
    const rawFeatures = row.features;
    const features: PlanFeatureView[] = Array.isArray(rawFeatures)
      ? rawFeatures
          .map((feature: Record<string, unknown>) => ({
            code: String(feature.feature_code ?? ""),
            label: String(feature.label ?? feature.feature_code ?? "").trim(),
          }))
          .filter((feature: PlanFeatureView) => feature.code)
      : [];

    return {
      code: String(row.code ?? ""),
      name: String(row.name ?? ""),
      tagline: String(row.tagline ?? ""),
      priceMonthlyXof: toInt(row.price_monthly_xof),
      maxActiveTenants: toInt(row.max_active_tenants),
      features,
    };
  });

  return { plans, source: "base" };
}
