"use client";

import { Users, MapPin } from "lucide-react";
import type { Analysis } from "@/types";

interface EntitiesTabProps {
  analysis: Analysis | null;
}

export function EntitiesTab({ analysis }: EntitiesTabProps) {
  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-muted text-sm">No analysis data available yet.</p>
      </div>
    );
  }

  const people = [...(analysis.people ?? [])].sort((a, b) => b.mentions - a.mentions);
  const locations = [...(analysis.locations ?? [])].sort((a, b) => b.mentions - a.mentions);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* People */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Users className="w-4 h-4 text-accent" />
          </div>
          <h3 className="font-semibold text-white">People</h3>
          <span className="text-xs text-muted bg-white/5 border border-border px-2 py-0.5 rounded-full ml-auto">
            {people.length}
          </span>
        </div>

        {people.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <p className="text-muted text-sm">No people identified</p>
          </div>
        ) : (
          <div className="space-y-2">
            {people.map((person, i) => (
              <div
                key={i}
                className="bg-card border border-border hover:border-accent/20 rounded-xl p-4 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm">{person.name}</p>
                    <p className="text-muted text-xs mt-0.5 line-clamp-2">{person.role}</p>
                    {person.significance && (
                      <p className="text-muted/70 text-xs mt-1 line-clamp-1 italic">{person.significance}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                    {person.mentions}×
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Locations */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-white/5 border border-border flex items-center justify-center">
            <MapPin className="w-4 h-4 text-muted" />
          </div>
          <h3 className="font-semibold text-white">Locations</h3>
          <span className="text-xs text-muted bg-white/5 border border-border px-2 py-0.5 rounded-full ml-auto">
            {locations.length}
          </span>
        </div>

        {locations.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <p className="text-muted text-sm">No locations identified</p>
          </div>
        ) : (
          <div className="space-y-2">
            {locations.map((loc, i) => (
              <div
                key={i}
                className="bg-card border border-border hover:border-white/10 rounded-xl p-4 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm">{loc.name}</p>
                    {loc.type && (
                      <p className="text-muted text-xs mt-0.5 capitalize">{loc.type}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full bg-white/5 text-muted border border-border">
                    {loc.mentions}×
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
