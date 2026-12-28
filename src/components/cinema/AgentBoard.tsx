import { CalendarDays, Clapperboard, MessageSquareText, Palette, PenLine, ScanEye, ShieldCheck, Telescope } from "lucide-react";
import type { PipelineAgent } from "@/content/portfolio";
import { agents, agentStages } from "@/components/cinema/content";
import "./agent-board.css";

const icons = {
  scout: Telescope,
  manager: CalendarDays,
  writer: PenLine,
  designer: Palette,
  filmmaker: Clapperboard,
  director: ScanEye,
  captions: MessageSquareText,
  guard: ShieldCheck,
} satisfies Record<PipelineAgent["icon"], unknown>;

/**
 * The agent team as a picture the size of a screenshot: who is in it, and the steps their work goes through. The
 * step a person does is marked. See agent-board.css; a page sets --ab-bg, --ab-ink and --ab-human on it.
 */
export function AgentBoard({ className }: { className?: string }) {
  return (
    <div className={`agent-board${className ? ` ${className}` : ""}`} role="img" aria-label={`The agent team: ${agents.map((a) => `${a.name}, ${a.role.toLowerCase()}`).join("; ")}`}>
      <div className="agent-board-in" aria-hidden="true">
        <p className="agent-board-head">Eight agents, named the Malay way</p>
        <ul>
          {agents.map((agent) => {
            const Icon = icons[agent.icon];
            return (
              <li key={agent.name}>
                <i style={{ background: agent.color }}>
                  <Icon strokeWidth={2} />
                </i>
                <span>
                  <b>{agent.name}</b>
                  <small>{agent.role}</small>
                </span>
              </li>
            );
          })}
        </ul>
        <ol>
          {agentStages.map((stage) => (
            <li key={stage.step} data-human={stage.human ? "" : undefined}>
              {stage.step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
