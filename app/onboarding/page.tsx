import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getBusinessProfileAction } from "@/actions/business-profile";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { profile, error } = await getBusinessProfileAction();

  if (error) {
    redirect("/dashboard");
  }

  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  return <OnboardingWizard initialProfile={profile ?? null} />;
}
