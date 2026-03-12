import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { CaseDetailTabs } from "@/components/case/case-detail-tabs";
import { formatDate } from "@/lib/utils";
import { FileText, Calendar } from "lucide-react";

export default async function CaseDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: caseData } = await supabase
    .from("cases")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!caseData) notFound();

  const { data: documents } = await supabase
    .from("documents")
    .select("*")
    .eq("case_id", params.id);

  const { data: analysis } = await supabase
    .from("analyses")
    .select("*")
    .eq("case_id", params.id)
    .single();

  const caseTypeColors: Record<string, string> = {
    Criminal: "bg-red-500/10 text-red-400 border-red-500/20",
    Civil: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Insurance: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    Corporate: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    Other: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav email={user.email ?? ""} />

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Case Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-start gap-3 mb-3">
            <h1 className="text-2xl md:text-3xl font-bold text-white flex-1">{caseData.name}</h1>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border shrink-0 mt-1 ${caseTypeColors[caseData.case_type] ?? caseTypeColors.Other}`}>
              {caseData.case_type}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Created {formatDate(caseData.created_at)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>{documents?.length ?? 0} document{documents?.length !== 1 ? "s" : ""}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <CaseDetailTabs analysis={analysis} caseId={params.id} caseName={caseData.name} />
      </main>
    </div>
  );
}
