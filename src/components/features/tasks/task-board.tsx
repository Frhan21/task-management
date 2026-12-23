"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
} from "@dnd-kit/core";
import { ArrowLeft, ArrowRight, type LucideIcon } from "lucide-react";
import { TaskCard } from "@/components/features/tasks/task-card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TaskStatus } from "@/generated/prisma/client";
import { canMoveTask, TASK_STATUSES } from "@/lib/task-status";
import { formatDateOnly } from "@/lib/utils/format-date";
import { initials } from "@/lib/utils/initials";
import type { ProjectMemberDTO } from "@/server/dto/project-dto";
import type { TaskWithAttachmentsDTO } from "@/server/dto/task-dto";

type MoveHandler = (task: TaskWithAttachmentsDTO, to: TaskStatus) => void;

// Lajur di bawah kursor; bila kursor di celah antar lajur, pakai yang terdekat.
const findLane: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length > 0 ? hits : closestCenter(args);
};

// Perpindahan diumumkan sendiri oleh halaman, dalam Bahasa Indonesia dan untuk semua cara pindah.
const silent = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

export function TaskBoard({
  tasks,
  members,
  status,
  unrestricted,
  onOpen,
  onMove,
}: {
  tasks: TaskWithAttachmentsDTO[];
  members: ProjectMemberDTO[];
  /** Filter status aktif: hanya lajur ini yang tampil. */
  status?: TaskStatus;
  unrestricted: boolean;
  onOpen: (task: TaskWithAttachmentsDTO) => void;
  onMove: MoveHandler;
}) {
  const [dragging, setDragging] = useState<TaskWithAttachmentsDTO | null>(null);
  const movedTaskId = useRef<string | null>(null);
  // Jarak dan jeda minimum membedakan drag dari klik (mouse) dan gulir (sentuh).
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );
  const nameByUserId = new Map(members.map(({ userId, user }) => [userId, user.name]));

  const move: MoveHandler = (task, to) => {
    if (!canMoveTask(task.status, to, unrestricted)) return;
    movedTaskId.current = task.id;
    onMove(task, to);
  };

  return (
    <DndContext
      id="task-board"
      sensors={sensors}
      collisionDetection={findLane}
      accessibility={{ announcements: silent, screenReaderInstructions: { draggable: "" } }}
      onDragStart={({ active }) => setDragging(tasks.find(({ id }) => id === active.id) ?? null)}
      onDragCancel={() => setDragging(null)}
      onDragEnd={({ over }) => {
        setDragging(null);
        if (dragging && over) move(dragging, over.id as TaskStatus);
      }}
    >
      {/* tabIndex: area yang bisa digulir harus terjangkau keyboard. */}
      <div
        role="region"
        aria-label="Papan task"
        tabIndex={0}
        className="overflow-x-auto rounded-2xl pb-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div
          className={`grid auto-cols-[minmax(17.5rem,1fr)] grid-flow-col items-stretch gap-4 lg:auto-cols-[minmax(15rem,1fr)] ${status ? "max-w-sm" : "min-w-full"}`}
        >
          {TASK_STATUSES.filter(({ value }) => !status || value === status).map((lane) => {
            const cards = tasks
              .filter((task) => task.status === lane.value)
              .sort((a, b) => a.sortOrder - b.sortOrder);
            return (
              <Lane
                key={lane.value}
                value={lane.value}
                label={lane.label}
                ink={lane.ink}
                icon={lane.icon}
                count={cards.length}
                dragging={dragging}
                unrestricted={unrestricted}
              >
                {cards.map((task) => (
                  <BoardCard
                    key={task.id}
                    task={task}
                    assigneeName={task.assigneeId ? nameByUserId.get(task.assigneeId) : undefined}
                    unrestricted={unrestricted}
                    movedTaskId={movedTaskId}
                    onOpen={onOpen}
                    onMove={move}
                  />
                ))}
              </Lane>
            );
          })}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {dragging ? (
          <div className="rotate-2 cursor-grabbing rounded-xl shadow-[0_18px_36px_-12px_oklch(0.2_0.03_158/30%)]">
            <TaskCard
              {...cardProps(
                dragging,
                dragging.assigneeId ? nameByUserId.get(dragging.assigneeId) : undefined,
              )}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function Lane({
  value,
  label,
  ink,
  icon: Icon,
  count,
  dragging,
  unrestricted,
  children,
}: {
  value: TaskStatus;
  label: string;
  ink: string;
  icon: LucideIcon;
  count: number;
  dragging: TaskWithAttachmentsDTO | null;
  unrestricted: boolean;
  children: React.ReactNode;
}) {
  // Lajur terlarang tetap droppable supaya kartu yang dilepas di sana tidak melompat ke lajur
  // terdekat lain; perpindahannya ditolak saat dilepas.
  const { setNodeRef, isOver } = useDroppable({ id: value });
  const allowed = dragging !== null && canMoveTask(dragging.status, value, unrestricted);
  const blocked = dragging !== null && !allowed && dragging.status !== value;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={`lane-${value}`}
      className={`rounded-2xl border bg-secondary/70 p-3 transition-[opacity,box-shadow] dark:bg-secondary/40 ${blocked ? "opacity-55" : ""} ${isOver && allowed ? "ring-2 ring-ring ring-inset" : ""}`}
    >
      <header className="mb-3 flex items-center gap-2 px-1">
        <Icon aria-hidden className={`size-4 ${ink}`} strokeWidth={2} />
        <h3 id={`lane-${value}`} className="text-sm font-semibold">
          {label}
        </h3>
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-card px-2 text-xs font-semibold text-muted-foreground tabular-nums">
          {count}
        </span>
        {blocked ? (
          <span className="ml-auto text-xs text-muted-foreground">Tidak bisa ke sini</span>
        ) : null}
      </header>
      {count === 0 ? (
        <p className="rounded-xl border border-dashed border-foreground/12 py-6 text-center text-sm text-muted-foreground">
          Belum ada task
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">{children}</ul>
      )}
    </section>
  );
}

function cardProps(task: TaskWithAttachmentsDTO, assigneeName: string | undefined) {
  return {
    title: task.title,
    due: task.dueDate ? formatDateOnly(task.dueDate) : "Tanpa tenggat",
    assignee: assigneeName ? initials(assigneeName) : null,
    assigneeName,
    priority: task.priority,
    done: task.status === "DONE",
    attachments: task.attachments.length || undefined,
  };
}

function BoardCard({
  task,
  assigneeName,
  unrestricted,
  movedTaskId,
  onOpen,
  onMove,
}: {
  task: TaskWithAttachmentsDTO;
  assigneeName: string | undefined;
  unrestricted: boolean;
  movedTaskId: RefObject<string | null>;
  onOpen: (task: TaskWithAttachmentsDTO) => void;
  onMove: MoveHandler;
}) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id });
  const openRef = useRef<HTMLButtonElement>(null);

  // Pindah lajur me-mount ulang kartu sehingga fokus keyboard hilang; kembalikan ke kartunya,
  // kecuali pengguna sudah memfokuskan hal lain.
  useEffect(() => {
    if (movedTaskId.current === task.id && document.activeElement === document.body) {
      openRef.current?.focus();
    }
  }, [movedTaskId, task.id]);

  const index = TASK_STATUSES.findIndex(({ value }) => value === task.status);
  const step = (offset: 1 | -1) => {
    const target = TASK_STATUSES[index + offset];
    if (!target) return <span className="size-10" />;
    const Icon = offset === 1 ? ArrowRight : ArrowLeft;
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Pindahkan ${task.title} ke ${target.label}`}
        onClick={() => onMove(task, target.value)}
      >
        <Icon aria-hidden strokeWidth={1.75} />
      </Button>
    );
  };

  return (
    // Drag hanya untuk mouse dan sentuh; keyboard memakai tombol dan menu di dalam kartu.
    <li
      ref={setNodeRef}
      {...listeners}
      className={`cursor-grab select-none [-webkit-touch-callout:none] ${isDragging ? "opacity-40" : ""}`}
    >
      <TaskCard
        {...cardProps(task, assigneeName)}
        openRef={openRef}
        onOpen={() => onOpen(task)}
        actions={
          <>
            {step(-1)}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="px-3 text-xs"
                  aria-label={`Pindahkan ${task.title}`}
                >
                  Pindahkan
                </Button>
              </DropdownMenuTrigger>
              {/* Event React menembus portal: tanpa ini, menekan item menu ikut memulai drag kartu. */}
              <DropdownMenuContent
                align="center"
                className="w-44"
                onMouseDown={(event) => event.stopPropagation()}
                onTouchStart={(event) => event.stopPropagation()}
              >
                {TASK_STATUSES.filter(({ value }) => value !== task.status).map(
                  ({ value, label }) => (
                    <DropdownMenuItem
                      key={value}
                      className="min-h-10"
                      disabled={!canMoveTask(task.status, value, unrestricted)}
                      onSelect={() => onMove(task, value)}
                    >
                      Ke {label}
                    </DropdownMenuItem>
                  ),
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            {step(1)}
          </>
        }
      />
    </li>
  );
}
