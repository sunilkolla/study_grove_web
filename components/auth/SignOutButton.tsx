"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { clearDevGateAuthenticated } from "@/lib/auth/devGate";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isMockAuthEnabled, isSupabaseConfigured } from "@/lib/supabase/env";

type SignOutButtonProps = {
  className?: string;
  onSignOut?: () => void;
};

export function SignOutButton({ className = "", onSignOut }: SignOutButtonProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    clearDevGateAuthenticated();
    if (isSupabaseConfigured() && !isMockAuthEnabled()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    onSignOut?.();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={() => void handleSignOut()}
      className={className}
    >
      <LogOut className="h-4 w-4" aria-hidden />
      Log out
    </button>
  );
}