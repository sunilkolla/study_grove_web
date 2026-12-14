import { MarketingShell } from "@/components/marketing/MarketingShell";
import { getMarketingAuthState } from "@/lib/auth/marketingAuth.server";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getMarketingAuthState();
  return <MarketingShell auth={auth}>{children}</MarketingShell>;
}