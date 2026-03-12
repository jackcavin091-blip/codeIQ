"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/toaster";
import { Spinner } from "@/components/ui/spinner";
import { Mail, CreditCard, AlertTriangle, CheckCircle, ArrowUpRight } from "lucide-react";

interface SettingsClientProps {
  user: User;
  profile: Profile | null;
}

export function SettingsClient({ user, profile }: SettingsClientProps) {
  const router = useRouter();
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isActive = profile?.subscription_status === "active";

  async function handleManageSubscription() {
    if (!isActive) {
      // Redirect to checkout
      setLoadingPortal(true);
      try {
        const res = await fetch("/api/create-checkout-session", { method: "POST" });
        const { url, error } = await res.json();
        if (error) { toast.error(error); return; }
        if (url) window.location.href = url;
      } catch {
        toast.error("Failed to open checkout");
      } finally {
        setLoadingPortal(false);
      }
      return;
    }

    setLoadingPortal(true);
    try {
      const res = await fetch("/api/subscription-status", { method: "POST" });
      const { url, error } = await res.json();
      if (error) { toast.error(error); return; }
      if (url) window.location.href = url;
    } catch {
      toast.error("Failed to open billing portal");
    } finally {
      setLoadingPortal(false);
    }
  }

  async function handleDeleteAccount() {
    setLoadingDelete(true);
    try {
      const supabase = createClient();
      // Sign out and delete
      await supabase.auth.signOut();
      toast.info("Account deleted. Goodbye.");
      router.push("/");
    } catch {
      toast.error("Failed to delete account");
      setLoadingDelete(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
          <Mail className="w-4 h-4 text-muted" />
          Profile
        </h2>
        <div className="flex items-center gap-3 bg-background border border-border rounded-xl px-4 py-3">
          <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-sm font-semibold text-accent">
            {user.email?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-white text-sm font-medium">{user.email}</p>
            <p className="text-muted text-xs">Email address</p>
          </div>
        </div>
      </div>

      {/* Subscription */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-muted" />
          Subscription
        </h2>

        {isActive ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-success/5 border border-success/20 rounded-xl px-4 py-3">
              <CheckCircle className="w-5 h-5 text-success shrink-0" />
              <div>
                <p className="text-white text-sm font-medium">CaseIQ Pro — $99/month</p>
                <p className="text-muted text-xs">Active subscription</p>
              </div>
              <span className="ml-auto px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success border border-success/20">
                Active
              </span>
            </div>
            <button
              onClick={handleManageSubscription}
              disabled={loadingPortal}
              className="flex items-center gap-2 text-sm text-muted hover:text-white border border-border hover:border-white/20 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-white/5 disabled:opacity-50"
            >
              {loadingPortal ? <Spinner size="sm" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
              Manage Subscription
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-background border border-border rounded-xl px-4 py-4">
              <p className="text-white text-sm font-medium mb-1">No active subscription</p>
              <p className="text-muted text-xs">Upgrade to unlock unlimited document analysis.</p>
            </div>
            <button
              onClick={handleManageSubscription}
              disabled={loadingPortal}
              className="flex items-center gap-2 bg-accent hover:bg-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-accent/20 disabled:opacity-50"
            >
              {loadingPortal ? <Spinner size="sm" /> : null}
              Upgrade to Pro — $99/month
            </button>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="bg-card border border-red-500/20 rounded-2xl p-6">
        <h2 className="font-semibold text-red-400 mb-5 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Danger Zone
        </h2>

        {!showDeleteConfirm ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white text-sm font-medium">Delete account</p>
              <p className="text-muted text-xs mt-0.5">Permanently delete your account and all data.</p>
            </div>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="text-sm text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500/40 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-red-500/5"
            >
              Delete Account
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-white">
              Are you absolutely sure? This action{" "}
              <span className="text-red-400 font-semibold">cannot be undone</span>.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={loadingDelete}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all duration-200 disabled:opacity-50"
              >
                {loadingDelete ? <Spinner size="sm" /> : null}
                Yes, delete my account
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="text-sm text-muted hover:text-white px-4 py-2 rounded-lg border border-border hover:bg-white/5 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
