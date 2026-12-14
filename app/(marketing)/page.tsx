import { LandingFeatures } from "@/components/marketing/LandingFeatures";
import { LandingHero } from "@/components/marketing/LandingHero";
import { LandingPlansTeaser } from "@/components/marketing/LandingPlansTeaser";
import { getMarketingAuthState } from "@/lib/auth/marketingAuth.server";

export default async function LandingPage() {
  const auth = await getMarketingAuthState();
  return (
    <>
      <LandingHero isSignedIn={auth.isSignedIn} />
      <LandingFeatures />
      <LandingPlansTeaser />
    </>
  );
}