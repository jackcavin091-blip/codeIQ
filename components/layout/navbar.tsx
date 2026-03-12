"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
import { useState, useEffect } from "react";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 backdrop-blur-md border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center group-hover:bg-accent/20 transition-all">
            <Shield className="w-4 h-4 text-accent" />
          </div>
          <span className="font-semibold text-white text-lg tracking-tight">
            CaseIQ
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            className="text-muted hover:text-white text-sm transition-colors"
          >
            Features
          </a>
          <a
            href="#pricing"
            className="text-muted hover:text-white text-sm transition-colors"
          >
            Pricing
          </a>
          <Link
            href="/login"
            className="text-muted hover:text-white text-sm transition-colors"
          >
            Login
          </Link>
        </div>

        <Link
          href="/signup"
          className="bg-accent hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-accent/20"
        >
          Get Started
        </Link>
      </div>
    </nav>
  );
}
