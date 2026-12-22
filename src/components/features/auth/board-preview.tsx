import { TaskCard } from "@/components/features/auth/task-card";

// Data contoh untuk memperlihatkan susunan papan, tanpa kontrol interaktif.
const COLUMNS = [
  {
    status: "To Do",
    tone: "bg-status-todo text-status-todo-ink",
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
    status: "In Progress",
    tone: "bg-status-progress text-status-progress-ink",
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
    status: "In Review",
    tone: "bg-status-review text-status-review-ink",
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
    status: "Done",
    tone: "bg-status-done text-status-done-ink",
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

export function BoardPreview() {
  return (
    <figure className="@container w-full min-w-0">
      <figcaption className="mb-3 text-xs font-medium text-sidebar-foreground/80">
        Contoh papan tugas
      </figcaption>
      <div className="grid grid-cols-2 items-start gap-2 @min-[36rem]:grid-cols-4">
        {COLUMNS.map((column, index) => (
          <section
            key={column.status}
            aria-labelledby={`preview-lane-${index}`}
            className={`plate-deal min-w-0 rounded-xl p-2 ${column.tone}`}
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <header className="mb-2 flex items-center gap-1.5 px-0.5">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-card text-xs font-semibold text-card-foreground tabular-nums">
                {column.cards.length}
              </span>
              <h3 id={`preview-lane-${index}`} className="text-xs leading-tight font-semibold">
                {column.status}
              </h3>
            </header>
            <ul className="flex flex-col gap-2" aria-label={column.status}>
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
