import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import {
  Shield,
  FileSearch,
  Clock,
  Users,
  GitMerge,
  FileText,
  Lock,
  Check,
  ArrowRight,
  Upload,
  Cpu,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: FileSearch,
    title: "Document Scanning",
    description:
      "Upload PDFs and text files. Our AI reads every word, parsing dense legal language with expert precision.",
  },
  {
    icon: Clock,
    title: "Timeline Builder",
    description:
      "Events automatically sorted chronologically. See the full story of any case at a glance.",
  },
  {
    icon: Users,
    title: "Entity Extraction",
    description:
      "Every person, organization, and location identified and cross-referenced across all documents.",
  },
  {
    icon: GitMerge,
    title: "Cross-Document Analysis",
    description:
      "Upload multiple documents and watch CaseIQ connect the dots across all of them simultaneously.",
  },
  {
    icon: FileText,
    title: "Case Summary",
    description:
      "Get a plain-English executive summary with key findings — ready to share with your team.",
  },
  {
    icon: Lock,
    title: "Secure & Private",
    description:
      "Your documents never leave our encrypted infrastructure. Built for attorney-client confidentiality.",
  },
];

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Document",
    description:
      "Drag and drop any PDF or text document. We handle the rest.",
  },
  {
    icon: Cpu,
    step: "02",
    title: "AI Analyzes",
    description:
      "Claude AI extracts every person, date, location, and event with forensic precision.",
  },
  {
    icon: Zap,
    step: "03",
    title: "Get Instant Insights",
    description:
      "A visual timeline, entity map, and executive summary — ready in seconds.",
  },
];

const pricingFeatures = [
  "Unlimited case creation",
  "AI document analysis with Claude",
  "Visual timeline generation",
  "Entity extraction (people & locations)",
  "Cross-document analysis",
  "Exportable PDF summaries",
  "Secure encrypted storage",
  "Priority email support",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-accent/8 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span className="text-xs text-accent font-medium">
              AI-Powered Legal Analysis
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.05]">
            Every case.
            <br />
            <span className="gradient-text">Instantly understood.</span>
          </h1>

          <p className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload your case documents. CaseIQ extracts every person, date,
            location, and event — turning hundreds of pages into a clean visual
            timeline in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/signup"
              className="flex items-center gap-2 bg-accent hover:bg-blue-500 text-white font-medium px-8 py-3.5 rounded-xl transition-all duration-200 hover:shadow-xl hover:shadow-accent/25 w-full sm:w-auto justify-center"
            >
              Start Free Trial
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-border hover:border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-all duration-200 w-full sm:w-auto justify-center"
            >
              See How It Works
            </a>
          </div>

          {/* Dashboard Mockup */}
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute inset-0 bg-accent/5 rounded-2xl blur-2xl" />
            <div className="relative bg-card border border-border rounded-2xl overflow-hidden shadow-2xl">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-background/50">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-success/60" />
                <div className="flex-1 mx-4">
                  <div className="bg-border/50 rounded-md h-5 w-48 mx-auto" />
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="h-5 w-32 bg-white/10 rounded mb-2" />
                    <div className="h-3 w-48 bg-white/5 rounded" />
                  </div>
                  <div className="h-9 w-28 bg-accent/20 border border-accent/30 rounded-lg" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="bg-background border border-border rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="h-4 w-24 bg-white/10 rounded" />
                        <div
                          className="h-5 w-16 rounded-full"
                          style={{
                            background:
                              i === 1
                                ? "rgba(34,221,136,0.15)"
                                : "rgba(79,142,247,0.15)",
                          }}
                        />
                      </div>
                      <div className="h-3 w-full bg-white/5 rounded mb-2" />
                      <div className="h-3 w-3/4 bg-white/5 rounded mb-4" />
                      <div className="flex gap-2">
                        <div className="h-3 w-12 bg-white/5 rounded" />
                        <div className="h-3 w-12 bg-white/5 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 border-t border-border pt-6">
                  <div className="h-4 w-24 bg-white/10 rounded mb-4" />
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-accent" />
                      <div className="w-px h-12 bg-border mt-1" />
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="h-3 w-20 bg-accent/30 rounded mb-2" />
                      <div className="h-4 w-full bg-white/8 rounded mb-1" />
                      <div className="h-4 w-2/3 bg-white/5 rounded" />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-accent/50" />
                    </div>
                    <div className="flex-1">
                      <div className="h-3 w-28 bg-accent/20 rounded mb-2" />
                      <div className="h-4 w-full bg-white/5 rounded mb-1" />
                      <div className="h-4 w-1/2 bg-white/5 rounded" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-10 border-y border-border">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-muted text-sm font-medium tracking-wider uppercase mb-6">
            Trusted by investigators, lawyers, and law firms
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
            {["Criminal Defense", "Civil Litigation", "Insurance Fraud", "Corporate Law", "Private Investigation"].map((firm) => (
              <span key={firm} className="text-white/30 font-medium text-sm">
                {firm}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Everything you need to crack any case
            </h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">
              CaseIQ gives you investigative superpowers. From document upload to courtroom-ready insights.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="bg-card border border-border hover:border-accent/30 rounded-2xl p-6 group transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-all">
                    <Icon className="w-5 h-5 text-accent" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 px-6 border-t border-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              From upload to insight in seconds
            </h2>
            <p className="text-muted text-lg">Three steps. That&apos;s all it takes.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="text-center relative">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-card border border-border mb-6 relative">
                    <Icon className="w-8 h-8 text-accent" />
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center">
                      {step.step.replace("0", "")}
                    </div>
                  </div>
                  <h3 className="font-semibold text-white text-lg mb-2">{step.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6 border-t border-border">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-muted text-lg mb-12">One plan. Everything included.</p>

          <div className="bg-card border border-border rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-accent/8 rounded-full blur-2xl" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 bg-success/10 border border-success/20 rounded-full px-3 py-1 mb-6">
                <div className="w-1.5 h-1.5 rounded-full bg-success" />
                <span className="text-xs text-success font-medium">First analysis free</span>
              </div>
              <div className="mb-8">
                <div className="flex items-end justify-center gap-1 mb-2">
                  <span className="text-5xl font-bold text-white">$99</span>
                  <span className="text-muted mb-2">/month</span>
                </div>
                <p className="text-muted text-sm">Cancel anytime. No contracts.</p>
              </div>
              <ul className="space-y-3 mb-8 text-left">
                {pricingFeatures.map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-success/15 border border-success/30 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-success" />
                    </div>
                    <span className="text-white text-sm">{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="flex items-center justify-center gap-2 w-full bg-accent hover:bg-blue-500 text-white font-medium py-3.5 rounded-xl transition-all duration-200 hover:shadow-xl hover:shadow-accent/25"
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
                <Shield className="w-3.5 h-3.5 text-accent" />
              </div>
              <span className="font-semibold text-white">CaseIQ</span>
            </Link>
            <div className="flex items-center gap-8">
              <a href="#features" className="text-muted hover:text-white text-sm transition-colors">Features</a>
              <a href="#pricing" className="text-muted hover:text-white text-sm transition-colors">Pricing</a>
              <Link href="/login" className="text-muted hover:text-white text-sm transition-colors">Login</Link>
              <Link href="/signup" className="text-muted hover:text-white text-sm transition-colors">Sign Up</Link>
            </div>
            <p className="text-muted text-sm">© {new Date().getFullYear()} CaseIQ. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
