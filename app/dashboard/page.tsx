import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { Plus, FolderOpen, FileText, Users, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Case } from "@/types";

function StatusBadge({ status }: { status: Case["status"] }) {
  const styles = {
    pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    analyzing: "bg-accent/10 text-accent border-accent/20",
    complete: "bg-success/10 text-success border-success/20",
    error: "bg-red-500/10 text-red-400 border-red-500/20",
  };
  const labels = {
    pending: "Pending",
    analyzing: "Analyzing",
    complete: "Complete",
    error: "Error",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status === "analyzing" && (
        <span className="w-1.5 h-1.5 rounded-full bg-accent mr-1.5 animate-pulse" />
      )}
      {labels[status]}
    </span>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: cases } = await supabase
    .from("cases")
    .select(`
      *,
      documents(count),
      analyses(id, people, locations)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav email={user.email ?? ""} />

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Your Cases</h1>
            <p className="text-muted text-sm mt-1">
              {cases?.length ?? 0} case{cases?.length !== 1 ? "s" : ""} total
            </p>
          </div>
          <Link
            href="/dashboard/new"
            className="flex items-center gap-2 bg-accent hover:bg-blue-500 text-white font-medium px-4 py-2.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-accent/20 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Case
          </Link>
        </div>

        {/* Cases Grid */}
        {!cases || cases.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-6">
              <FolderOpen className="w-8 h-8 text-muted" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">No cases yet</h2>
            <p className="text-muted text-sm max-w-sm mb-8">
              Upload your first case documents and let CaseIQ build you a complete timeline in seconds.
            </p>
            <Link
              href="/dashboard/new"
              className="flex items-center gap-2 bg-accent hover:bg-blue-500 text-white font-medium px-6 py-3 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-accent/20"
            >
              <Plus className="w-4 h-4" />
              Create your first case
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cases.map((c: Case & { documents: { count: number }[]; analyses: { id: string; people: unknown[]; locations: unknown[] }[] }) => {
              const docCount = c.documents?.[0]?.count ?? 0;
              const entityCount =
                (c.analyses?.[0]?.people?.length ?? 0) +
                (c.analyses?.[0]?.locations?.length ?? 0);

              return (
                <Link
                  key={c.id}
                  href={`/dashboard/case/${c.id}`}
                  className="bg-card border border-border hover:border-accent/30 rounded-2xl p-5 group transition-all duration-200 hover:shadow-lg hover:shadow-accent/5 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-white text-base leading-tight group-hover:text-accent transition-colors line-clamp-2">
                      {c.name}
                    </h3>
                    <StatusBadge status={c.status} />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted px-2 py-0.5 bg-white/5 rounded-full border border-border">
                      {c.case_type}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted border-t border-border pt-4">
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>{docCount} doc{docCount !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      <span>{entityCount} entities</span>
                    </div>
                    <div className="flex items-center gap-1.5 ml-auto">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatDate(c.created_at)}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
