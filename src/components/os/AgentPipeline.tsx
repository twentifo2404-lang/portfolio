"use client";

import { useState } from "react";
import {
  CalendarDays,
  Check,
  Clapperboard,
  MessageSquareText,
  Palette,
  PenLine,
  ScanEye,
  Send,
  ShieldCheck,
  Telescope,
  X,
} from "lucide-react";
import type { Pipeline, PipelineAgent } from "@/content/portfolio";

const agentIcons = {
  scout: Telescope,
  manager: CalendarDays,
  writer: PenLine,
  designer: Palette,
  filmmaker: Clapperboard,
  director: ScanEye,
  captions: MessageSquareText,
  guard: ShieldCheck,
} satisfies Record<PipelineAgent["icon"], unknown>;

/** How a project's work flows, stage by stage. Click an agent to see what it does and when it runs. */
export function AgentPipeline({ pipeline }: { pipeline: Pipeline }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section aria-labelledby="pipeline-title" className="pipeline @container">
      <p className="section-label !text-amber-700">How it works</p>
      <h3 id="pipeline-title" className="pipeline-title">
        {pipeline.title}
      </h3>
      <p className="mb-4 max-w-md text-[13px] leading-snug text-stone-600">{pipeline.intro}</p>

      <ol className="space-y-0">
        {pipeline.stages.map((stage, i) => {
          const openAgent = stage.agents?.find((a) => a.name === open);
          return (
            <li key={stage.step}>
              <div className="grid gap-1.5 @md:grid-cols-[96px_1fr] @md:gap-3">
                <div className="@md:pt-3 @md:text-right">
                  <p className="text-[11px] font-bold tracking-[0.12em] text-amber-700 uppercase">
                    {i + 1} · {stage.step}
                  </p>
                  <p className="text-[11px] leading-tight text-stone-500">{stage.hint}</p>
                </div>

                {stage.agents && (
                  <div className="pipeline-card">
                    <div className="flex flex-wrap gap-1.5">
                      {stage.agents.map((a) => {
                        const Icon = agentIcons[a.icon];
                        const isOpen = open === a.name;
                        return (
                          <button
                            key={a.name}
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={`agent-${stage.step}`}
                            onClick={() => setOpen(isOpen ? null : a.name)}
                            className={`pipeline-agent ${isOpen ? "pipeline-agent-open" : ""}`}
                          >
                            <span className="pipeline-avatar" style={{ background: a.color }}>
                              <Icon size={16} strokeWidth={2.2} />
                            </span>
                            <span className="min-w-0 text-left">
                              <span className="block text-[13px] leading-tight font-bold text-stone-900">{a.name}</span>
                              <span className="block text-[11px] leading-tight text-stone-500">{a.role}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div id={`agent-${stage.step}`} aria-live="polite">
                      {openAgent && (
                        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-amber-100 pt-2 text-[13px] text-stone-700">
                          <span>
                            <b className="text-stone-900">{openAgent.name}</b> {openAgent.job}
                          </span>
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            {openAgent.when}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {stage.human && (
                  <div className="pipeline-card pipeline-human">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-[14px] font-bold text-white">
                        <Send size={14} /> {stage.human.title}
                      </p>
                      <p className="text-[12px] leading-snug text-stone-300">{stage.human.detail}</p>
                    </div>
                    <div className="flex shrink-0 gap-1.5" aria-hidden>
                      <span className="pipeline-pill bg-emerald-600 text-white">
                        <Check size={12} strokeWidth={3} /> Approve
                      </span>
                      <span className="pipeline-pill bg-white text-red-600">
                        <X size={12} strokeWidth={3} /> Reject
                      </span>
                    </div>
                  </div>
                )}

                {stage.outputs && (
                  <div className="pipeline-card grid grid-cols-2 gap-1.5 @sm:grid-cols-4">
                    {stage.outputs.map((o) => (
                      <span key={o} className="rounded-md bg-amber-100 py-2 text-center text-[13px] font-bold text-stone-800">
                        {o}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {i < pipeline.stages.length - 1 && (
                <div className="grid @md:grid-cols-[96px_1fr] @md:gap-3" aria-hidden>
                  <span className="hidden @md:block" />
                  <span className="pipeline-link" style={{ animationDelay: `${i * 0.35}s` }} />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <dl className="mt-4 grid grid-cols-2 gap-2 @lg:grid-cols-4">
        {pipeline.stats.map((s) => (
          <div key={s.value} className="rounded-lg bg-white/80 px-3 py-2 ring-1 ring-amber-200/70">
            <dt className="pipeline-stat">{s.value}</dt>
            <dd className="text-[11px] leading-snug text-stone-500">{s.label}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-[12px] text-stone-500">
        <span className="font-semibold text-stone-700">Runs on</span> {pipeline.tools.join(" · ")}
      </p>
      {pipeline.footnote && <p className="mt-1 text-[11px] text-stone-400 italic">{pipeline.footnote}</p>}
    </section>
  );
}
