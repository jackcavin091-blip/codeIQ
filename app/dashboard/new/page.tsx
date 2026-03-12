"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/toaster";
import { Spinner } from "@/components/ui/spinner";
import { Upload, X, FileText, CheckCircle } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

const CASE_TYPES = ["Criminal", "Civil", "Insurance", "Corporate", "Other"] as const;

const ANALYSIS_STEPS = [
  "Uploading documents...",
  "Extracting text...",
  "Running AI analysis...",
  "Building timeline...",
  "Complete!",
];

export default function NewCasePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [caseName, setCaseName] = useState("");
  const [caseType, setCaseType] = useState<string>("Criminal");
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [userEmail, setUserEmail] = useState("");

  // Fetch email for nav
  useState(() => {
    (async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) setUserEmail(user.email);
    })();
  });

  function addFiles(newFiles: FileList | null) {
    if (!newFiles) return;
    const valid = Array.from(newFiles).filter(
      (f) => f.type === "application/pdf" || f.type === "text/plain" || f.name.endsWith(".txt")
    );
    if (valid.length !== newFiles.length) {
      toast.error("Only PDF and TXT files are accepted");
    }
    setFiles((prev) => {
      const existing = new Set(prev.map((f) => f.name));
      return [...prev, ...valid.filter((f) => !existing.has(f.name))];
    });
  }

  function removeFile(name: string) {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!caseName.trim()) {
      toast.error("Please enter a case name");
      return;
    }
    if (files.length === 0) {
      toast.error("Please upload at least one document");
      return;
    }

    setLoading(true);
    setAnalysisStep(0);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // Create case
      const { data: caseData, error: caseError } = await supabase
        .from("cases")
        .insert({ name: caseName.trim(), case_type: caseType, user_id: user.id, status: "analyzing" })
        .select()
        .single();

      if (caseError || !caseData) {
        toast.error("Failed to create case");
        setLoading(false);
        return;
      }

      setAnalysisStep(1);

      // Upload files as form data
      const formData = new FormData();
      formData.append("case_id", caseData.id);
      files.forEach((f) => formData.append("files", f));

      setAnalysisStep(2);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      setAnalysisStep(3);

      if (!response.ok) {
        const err = await response.json();
        // Check if paywall
        if (response.status === 402) {
          toast.error("You've used your free analysis. Upgrade to continue.");
          const checkoutRes = await fetch("/api/create-checkout-session", { method: "POST" });
          const { url } = await checkoutRes.json();
          if (url) window.location.href = url;
          return;
        }
        toast.error(err.error || "Analysis failed");
        await supabase.from("cases").update({ status: "error" }).eq("id", caseData.id);
        setLoading(false);
        return;
      }

      setAnalysisStep(4);
      await new Promise((r) => setTimeout(r, 800));

      toast.success("Case analyzed successfully!");
      router.push(`/dashboard/case/${caseData.id}`);
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-sm w-full">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto mb-8">
            <Spinner size="lg" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Analyzing your case</h2>
          <p className="text-muted text-sm mb-10">This usually takes 15-30 seconds</p>

          <div className="space-y-3 text-left">
            {ANALYSIS_STEPS.map((step, i) => {
              const isDone = i < analysisStep;
              const isActive = i === analysisStep;
              return (
                <div key={step} className={`flex items-center gap-3 transition-all duration-300 ${isActive || isDone ? "opacity-100" : "opacity-30"}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isDone ? "bg-success/20 border border-success/40" : isActive ? "bg-accent/20 border border-accent/40" : "bg-border border border-border"}`}>
                    {isDone ? (
                      <CheckCircle className="w-3.5 h-3.5 text-success" />
                    ) : isActive ? (
                      <Spinner size="sm" />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-muted" />
                    )}
                  </div>
                  <span className={`text-sm ${isDone ? "text-success" : isActive ? "text-white" : "text-muted"}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav email={userEmail} />

      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">New Case</h1>
          <p className="text-muted text-sm mt-1">Upload your documents and let CaseIQ do the rest</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Case Name */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Case Name <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              value={caseName}
              onChange={(e) => setCaseName(e.target.value)}
              placeholder="e.g. State v. Johnson — Robbery Investigation"
              required
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-white placeholder-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
            />
          </div>

          {/* Case Type */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Case Type <span className="text-accent">*</span>
            </label>
            <select
              value={caseType}
              onChange={(e) => setCaseType(e.target.value)}
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all appearance-none cursor-pointer"
            >
              {CASE_TYPES.map((t) => (
                <option key={t} value={t} className="bg-card">{t}</option>
              ))}
            </select>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Documents <span className="text-accent">*</span>
            </label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                dragging
                  ? "border-accent bg-accent/5"
                  : "border-border hover:border-accent/50 hover:bg-white/2"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt"
                multiple
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
              <Upload className={`w-8 h-8 mx-auto mb-3 transition-colors ${dragging ? "text-accent" : "text-muted"}`} />
              <p className="text-white text-sm font-medium mb-1">
                {dragging ? "Drop files here" : "Drag & drop or click to upload"}
              </p>
              <p className="text-muted text-xs">PDF and TXT files accepted</p>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3"
                  >
                    <FileText className="w-4 h-4 text-accent shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted">{formatFileSize(file.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(file.name)}
                      className="text-muted hover:text-white transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-all duration-200 hover:shadow-xl hover:shadow-accent/25 text-base"
          >
            Analyze Case
          </button>
        </form>
      </main>
    </div>
  );
}
