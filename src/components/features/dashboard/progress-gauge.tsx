import type { TaskStatus } from "@/generated/prisma/client";
import { Panel } from "./panel";

// Setengah donat: selesai (hijau), sedang berjalan (amber, rona berbeda) (In Progress + In Review), dan belum dikerjakan
// (diarsir). Busur memakai pathLength 100 sehingga panjang ruas = persentase.
const ARC = "M 16 106 A 90 90 0 0 1 196 106";
const GAP = 1.2;

export function ProgressGauge({
  byStatus,
  total,
  className,
}: {
  byStatus: Record<TaskStatus, number>;
  total: number;
  className?: string;
}) {
  const running = byStatus.IN_PROGRESS + byStatus.IN_REVIEW;
  const share = (count: number) => (total ? (count / total) * 100 : 0);
  const segments = [
    { key: "done", value: share(byStatus.DONE), stroke: "var(--primary)" },
    { key: "running", value: share(running), stroke: "var(--status-progress-ink)" },
    { key: "todo", value: share(byStatus.TODO), stroke: "url(#gauge-hatch)" },
  ];
  const percent = Math.round(share(byStatus.DONE));
  let start = 0;

  return (
    <Panel id="progress-heading" title="Progress" className={className}>
      <figure className="flex flex-1 flex-col items-center justify-between gap-4">
        <div className="relative w-full max-w-64">
          <svg viewBox="0 0 212 118" className="w-full" aria-hidden>
            <defs>
              <pattern
                id="gauge-hatch"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="6" height="6" fill="var(--secondary)" />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="6"
                  stroke="var(--muted-foreground)"
                  strokeWidth="2"
                />
              </pattern>
            </defs>
            <path d={ARC} pathLength={100} fill="none" stroke="var(--secondary)" strokeWidth="26" />
            {segments.map(({ key, value, stroke }) => {
              const from = start;
              start += value;
              if (value <= 0) return null;
              const length = Math.max(0, value - (value < 100 ? GAP : 0));
              return (
                <path
                  key={key}
                  d={ARC}
                  pathLength={100}
                  fill="none"
                  stroke={stroke}
                  strokeWidth="26"
                  strokeDasharray={`${length} 100`}
                  strokeDashoffset={-from}
                />
              );
            })}
          </svg>
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
            <span className="text-4xl leading-none font-semibold tracking-[-0.04em] tabular-nums">
              {percent}%
            </span>
            <span className="mt-1 text-xs text-muted-foreground">task selesai</span>
          </div>
        </div>
        <figcaption className="sr-only">
          {byStatus.DONE} selesai, {running} sedang berjalan, {byStatus.TODO} belum dikerjakan dari{" "}
          {total} task.
        </figcaption>
        <ul aria-hidden className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
          <Legend swatch="bg-primary" label="Selesai" value={byStatus.DONE} />
          <Legend swatch="bg-status-progress-ink" label="Berjalan" value={running} />
          <Legend swatch="hatch bg-secondary" label="Belum" value={byStatus.TODO} />
        </ul>
      </figure>
    </Panel>
  );
}

function Legend({ swatch, label, value }: { swatch: string; label: string; value: number }) {
  return (
    <li className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span className={`size-3 rounded-full ring-1 ring-foreground/10 ${swatch}`} />
      {label}
      <span className="font-medium text-foreground tabular-nums">{value}</span>
    </li>
  );
}
