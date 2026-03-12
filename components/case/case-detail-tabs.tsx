"use client";

import { useState } from "react";
import type { Analysis } from "@/types";
import { TimelineTab } from "./timeline-tab";
import { EntitiesTab } from "./entities-tab";
import { SummaryTab } from "./summary-tab";

interface CaseDetailTabsProps {
  analysis: Analysis | null;
  caseId: string;
  caseName: string;
}

const TABS = ["Timeline", "Entities", "Summary"] as const;
type Tab = typeof TABS[number];

export function CaseDetailTabs({ analysis, caseId, caseName }: CaseDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Timeline");

  return (
    <div>
      {/* Tab Bar */}
      <div className="flex gap-1 bg-card border border-border rounded-xl p-1 w-fit mb-8">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab
                ? "bg-accent text-white shadow-sm"
                : "text-muted hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "Timeline" && <TimelineTab analysis={analysis} />}
      {activeTab === "Entities" && <EntitiesTab analysis={analysis} />}
      {activeTab === "Summary" && <SummaryTab analysis={analysis} caseName={caseName} />}
    </div>
  );
}
