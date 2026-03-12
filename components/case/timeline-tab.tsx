"use client";

import { Clock, MapPin, Users } from "lucide-react";
import type { Analysis, TimelineEvent } from "@/types";

interface TimelineTabProps {
  analysis: Analysis | null;
}

function sortEvents(events: TimelineEvent[]): TimelineEvent[] {
  return [...events].sort((a, b) => {
    const aUnknown = a.date === "Date Unknown" || !a.date;
    const bUnknown = b.date === "Date Unknown" || !b.date;
    if (aUnknown && bUnknown) return 0;
    if (aUnknown) return 1;
    if (bUnknown) return -1;
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });
}

export function TimelineTab({ analysis }: TimelineTabProps) {
  if (!analysis || !analysis.timeline || analysis.timeline.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-14 h-14 rounded-2xl bg-card border border-border flex items-center justify-center mb-4">
          <Clock className="w-7 h-7 text-muted" />
        </div>
        <h3 className="font-semibold text-white mb-1">No timeline events found</h3>
        <p className="text-muted text-sm max-w-xs">
          The AI couldn&apos;t extract timeline events from this document. Try uploading a more detailed document.
        </p>
      </div>
    );
  }

  const sorted = sortEvents(analysis.timeline);

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-accent via-border to-border" />

      <div className="space-y-4 pl-12">
        {sorted.map((event, i) => (
          <div key={i} className="relative group">
            {/* Dot */}
            <div className="absolute -left-[2.25rem] top-5 w-3 h-3 rounded-full border-2 border-accent bg-background group-hover:bg-accent transition-colors" />

            <div className="bg-card border border-border hover:border-accent/30 rounded-2xl p-5 transition-all duration-200">
              {/* Date */}
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  event.date === "Date Unknown" || !event.date
                    ? "bg-white/5 text-muted"
                    : "bg-accent/10 text-accent border border-accent/20"
                }`}>
                  {event.date || "Date Unknown"}
                </span>
              </div>

              {/* Event */}
              <p className="text-white text-sm leading-relaxed mb-3">{event.event}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {event.people?.map((person, j) => (
                  <span key={j} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                    <Users className="w-3 h-3" />
                    {person}
                  </span>
                ))}
                {event.location && (
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted border border-border">
                    <MapPin className="w-3 h-3" />
                    {event.location}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
