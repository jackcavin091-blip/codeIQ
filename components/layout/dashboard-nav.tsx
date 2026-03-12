"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/toaster";

interface DashboardNavProps {
  email: string;
}

export function DashboardNav({ email }: DashboardNavProps) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.info("Signed out successfully");
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center group-hover:bg-accent/20 transition-all">
            <Shield className="w-3.5 h-3.5 text-accent" />
          </div>
          <span className="font-semibold text-white">CaseIQ</span>
        </Link>

        <div className="flex items-center gap-4">
          <span className="text-muted text-sm hidden sm:block">{email}</span>
          <Link
            href="/dashboard/settings"
            className="text-muted hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
          >
            <Settings className="w-4 h-4" />
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 text-muted hover:text-white text-sm transition-colors p-1.5 rounded-lg hover:bg-white/5"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
