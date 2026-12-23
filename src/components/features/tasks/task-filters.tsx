"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { TASK_STATUSES } from "@/lib/task-status";
import { TASK_PRIORITIES, UNASSIGNED, type TaskFilters } from "@/lib/validation/task";
import type { ProjectMemberDTO } from "@/server/dto/project-dto";

const SEARCH_DELAY_MS = 300;

export function TaskFilterBar({
  filters,
  active,
  members,
  onChange,
}: {
  filters: TaskFilters;
  active: boolean;
  members: ProjectMemberDTO[];
  onChange: (patch: TaskFilters) => void;
}) {
  const [text, setText] = useState(filters.q ?? "");
  const timer = useRef<number | undefined>(undefined);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const search = (value: string) => {
    setText(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => onChange({ q: value.trim() || undefined }),
      SEARCH_DELAY_MS,
    );
  };

  const reset = () => {
    window.clearTimeout(timer.current);
    setText("");
    onChange({ q: undefined, assigneeId: undefined, priority: undefined, status: undefined });
    // Tombol reset menghilang; fokus jangan ikut hilang.
    searchRef.current?.focus();
  };

  const { assigneeId } = filters;
  const unknownAssignee =
    assigneeId && assigneeId !== UNASSIGNED && !members.some(({ userId }) => userId === assigneeId);

  return (
    <div
      role="search"
      aria-label="Filter task"
      className="mb-5 grid grid-cols-2 items-end gap-3 lg:flex"
    >
      <div className="relative col-span-2 lg:w-64">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          strokeWidth={1.75}
        />
        <Input
          ref={searchRef}
          type="search"
          aria-label="Cari task"
          placeholder="Cari judul atau deskripsi"
          maxLength={200}
          className="pl-10"
          value={text}
          onChange={(event) => search(event.target.value)}
        />
      </div>
      <NativeSelect
        aria-label="Penanggung jawab"
        className="col-span-2 lg:w-56"
        value={assigneeId ?? ""}
        onChange={(event) => onChange({ assigneeId: event.target.value || undefined })}
      >
        <option value="">Semua penanggung jawab</option>
        <option value={UNASSIGNED}>Tanpa penanggung jawab</option>
        {unknownAssignee ? <option value={assigneeId}>Bukan anggota lagi</option> : null}
        {members.map(({ userId, user }) => (
          <option key={userId} value={userId}>
            {user.name}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label="Prioritas"
        className="lg:w-36"
        value={filters.priority ?? ""}
        onChange={(event) =>
          onChange({ priority: (event.target.value as TaskFilters["priority"]) || undefined })
        }
      >
        <option value="">Semua prioritas</option>
        {TASK_PRIORITIES.map((priority) => (
          <option key={priority}>{priority}</option>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label="Status"
        className="lg:w-36"
        value={filters.status ?? ""}
        onChange={(event) =>
          onChange({ status: (event.target.value as TaskFilters["status"]) || undefined })
        }
      >
        <option value="">Semua status</option>
        {TASK_STATUSES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </NativeSelect>
      {active || text ? (
        <Button variant="ghost" className="col-span-2 justify-self-start" onClick={reset}>
          <X aria-hidden strokeWidth={1.75} />
          Reset filter
        </Button>
      ) : null}
    </div>
  );
}
