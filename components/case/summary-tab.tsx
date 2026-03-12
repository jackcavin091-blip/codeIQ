"use client";

import { useState } from "react";
import { Download, CheckCircle } from "lucide-react";
import type { Analysis } from "@/types";
import { toast } from "@/components/ui/toaster";
import { Spinner } from "@/components/ui/spinner";

interface SummaryTabProps {
  analysis: Analysis | null;
  caseName: string;
}

export function SummaryTab({ analysis, caseName }: SummaryTabProps) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    if (!analysis) return;
    setExporting(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a4" });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let y = 20;

      // Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(20, 20, 20);
      doc.text("CaseIQ — Case Summary", margin, y);
      y += 10;

      // Case name
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text(caseName, margin, y);
      y += 8;

      // Date
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, y);
      y += 12;

      // Divider
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, y, pageWidth - margin, y);
      y += 10;

      // Summary
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(20, 20, 20);
      doc.text("Summary", margin, y);
      y += 7;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      const summaryLines = doc.splitTextToSize(analysis.summary ?? "", contentWidth);
      doc.text(summaryLines, margin, y);
      y += summaryLines.length * 5 + 10;

      // Key Findings
      if (analysis.key_findings?.length > 0) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(20, 20, 20);
        doc.text("Key Findings", margin, y);
        y += 7;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        analysis.key_findings.forEach((finding) => {
          const lines = doc.splitTextToSize(`• ${finding}`, contentWidth);
          if (y + lines.length * 5 > 270) {
            doc.addPage();
            y = 20;
          }
          doc.text(lines, margin, y);
          y += lines.length * 5 + 3;
        });
      }

      doc.save(`${caseName.replace(/\s+/g, "-")}-summary.pdf`);
      toast.success("Summary exported!");
    } catch (err) {
      console.error(err);
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  }

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-muted text-sm">No analysis data available yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Summary Card */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-white">AI Summary</h3>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 text-sm text-muted hover:text-white border border-border hover:border-white/20 px-3 py-1.5 rounded-lg transition-all duration-200 hover:bg-white/5 disabled:opacity-50"
          >
            {exporting ? <Spinner size="sm" /> : <Download className="w-3.5 h-3.5" />}
            Export PDF
          </button>
        </div>
        <div className="prose prose-sm max-w-none">
          {analysis.summary?.split("\n").filter(Boolean).map((paragraph, i) => (
            <p key={i} className="text-muted leading-relaxed mb-3 last:mb-0 text-sm">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {/* Key Findings */}
      {analysis.key_findings && analysis.key_findings.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-5">Key Findings</h3>
          <div className="space-y-3">
            {analysis.key_findings.map((finding, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-success/15 border border-success/30 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle className="w-3 h-3 text-success" />
                </div>
                <p className="text-sm text-white leading-relaxed">{finding}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
