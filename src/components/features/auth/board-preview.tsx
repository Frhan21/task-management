import { TaskCard } from "@/components/features/tasks/task-card";
import { TASK_STATUSES } from "@/lib/task-status";

// Data contoh untuk memperlihatkan susunan papan, tanpa kontrol interaktif.
const EXAMPLES = [
  {
    status: "TODO",
    cards: [
      {
        title: "Rancang layout board",
        due: "Besok 16:00",
        assignee: "AN",
        priority: "HIGH" as const,
        comments: 8,
        attachments: 1,
      },
    ],
  },
  {
    status: "IN_PROGRESS",
    cards: [
      {
        title: "Bangun form task",
        due: "Hari ini 11:00",
        assignee: "RI",
        priority: "MEDIUM" as const,
        comments: 5,
        attachments: 2,
      },
      {
        title: "Integrasi filter status",
        due: "Rabu 13:00",
        assignee: "DS",
        priority: "LOW" as const,
        comments: 3,
      },
    ],
  },
  {
    status: "IN_REVIEW",
    cards: [
      {
        title: "Ringkasan dashboard",
        due: "Kamis 09:00",
        assignee: "AI",
        priority: "MEDIUM" as const,
        comments: 12,
        attachments: 1,
      },
    ],
  },
  {
    status: "DONE",
    cards: [
      {
        title: "Setup database & migrasi",
        due: "Selesai",
        assignee: "AI",
        priority: "LOW" as const,
        done: true,
        comments: 8,
        attachments: 1,
      },
    ],
  },
];

const COLUMNS = TASK_STATUSES.map((status) => ({
  ...status,
  cards: EXAMPLES.find((example) => example.status === status.value)?.cards ?? [],
}));

export function BoardPreview() {
  return (
    <figure className="@container w-full min-w-0">
      <figcaption className="mb-3 text-xs font-medium text-hero-foreground/85">
        Contoh papan tugas
      </figcaption>
      <div className="grid grid-cols-2 items-start gap-2 @min-[33rem]:grid-cols-4">
        {COLUMNS.map((column, index) => (
          <section
            key={column.value}
            aria-labelledby={`preview-lane-${index}`}
            className="plate-deal min-w-0 rounded-2xl bg-hero-foreground/10 p-2 text-hero-foreground ring-1 ring-hero-foreground/10"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <header className="mb-2 flex items-center gap-1.5 px-0.5">
              <span
                aria-hidden
                className={`grid size-5 shrink-0 place-items-center rounded-full ${column.tone}`}
              >
                <column.icon className="size-3" strokeWidth={2.25} />
              </span>
              <h3 id={`preview-lane-${index}`} className="text-xs leading-tight font-semibold">
                {column.label}
              </h3>
              <span className="ml-auto text-xs text-hero-foreground/85 tabular-nums">
                {column.cards.length}
              </span>
            </header>
            <ul className="flex flex-col gap-2" aria-label={column.label}>
              {column.cards.map((card) => (
                <li key={card.title} className="min-w-0">
                  <TaskCard {...card} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </figure>
  );
}
