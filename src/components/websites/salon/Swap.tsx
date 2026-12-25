/** One of several lines shown in the same place. All of them hold the space, so nothing moves when it changes. */
export function Swap({ lines, on, className }: { lines: string[]; on: number; className?: string }) {
  return (
    <span className={`hl-swap${className ? ` ${className}` : ""}`}>
      {lines.map((line, i) => (
        <span key={line} data-on={i === on || undefined} aria-hidden={i !== on || undefined}>
          {line}
        </span>
      ))}
    </span>
  );
}
