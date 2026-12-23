"use client";

import { useState } from "react";
import Link from "next/link";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ListTodo } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { PRIORITY_TONES } from "@/lib/task-priority";
import { cn } from "@/lib/utils";
import type { DashboardTaskDTO } from "@/server/dto/dashboard-dto";
import { Panel } from "./panel";
import { formatShortDate } from "./dates";
import { useMyTasks } from "./use-dashboard";

const PAGE_SIZE = 6;

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    className?: string;
  }
}

const column = createColumnHelper<DashboardTaskDTO>();

const columns = [
  column.accessor("title", {
    header: "Task",
    cell: ({ row }) => (
      <Link
        href={`/projects/${row.original.project.id}`}
        className="block max-w-[28ch] truncate font-medium outline-none hover:text-primary hover:underline focus-visible:underline sm:max-w-[40ch]"
      >
        {row.original.title}
      </Link>
    ),
  }),
  column.accessor((task) => task.project.name, {
    id: "project",
    header: "Project",
    meta: { className: "hidden md:table-cell" },
    cell: (info) => (
      <span className="block max-w-[22ch] truncate text-muted-foreground">{info.getValue()}</span>
    ),
  }),
  column.accessor("status", {
    header: "Status",
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  column.accessor("priority", {
    header: "Prioritas",
    meta: { className: "hidden sm:table-cell" },
    cell: (info) => (
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-xs font-semibold",
          PRIORITY_TONES[info.getValue()],
        )}
      >
        {info.getValue()}
      </span>
    ),
  }),
  column.accessor("dueDate", {
    header: "Tenggat",
    meta: { className: "hidden sm:table-cell" },
    cell: (info) => {
      const due = info.getValue();
      return (
        <span className="text-muted-foreground tabular-nums">
          {due ? formatShortDate(due) : "—"}
        </span>
      );
    },
  }),
];

export function MyTasksTable({ className }: { className?: string }) {
  // useReactTable mengembalikan fungsi yang tidak aman di-memoize oleh React Compiler.
  "use no memo";
  const [page, setPage] = useState(1);
  const query = useMyTasks(page, PAGE_SIZE);
  const data = query.data;
  // Task bisa berkurang saat halaman terakhir dibuka: kembali ke halaman yang masih ada.
  if (data && !query.isPlaceholderData && page > data.pageCount) setPage(data.pageCount);

  // Paginasi terjadi di server: tabel hanya menampilkan satu halaman yang dikirim API.
  // eslint-disable-next-line react-hooks/incompatible-library -- komponen ini sudah "use no memo".
  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.pageCount ?? -1,
    state: { pagination: { pageIndex: page - 1, pageSize: PAGE_SIZE } },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function"
          ? updater({ pageIndex: page - 1, pageSize: PAGE_SIZE })
          : updater;
      setPage(next.pageIndex + 1);
    },
  });

  return (
    <Panel
      id="my-tasks-heading"
      title="Task saya"
      className={className}
      action={
        data && data.total > 0 ? (
          <span className="text-sm text-muted-foreground tabular-nums">{data.total} task</span>
        ) : null
      }
    >
      {query.isPending ? (
        <div role="status" aria-label="Memuat task saya" className="space-y-2">
          {Array.from({ length: 4 }, (_, row) => (
            <Skeleton key={row} className="h-11 w-full rounded-xl" />
          ))}
        </div>
      ) : !data ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : data.total === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <ListTodo aria-hidden className="size-6 text-primary" strokeWidth={1.75} />
          <p className="text-sm text-muted-foreground">Belum ada task yang di-assign ke kamu.</p>
        </div>
      ) : (
        <>
          <div
            className={cn(
              "-mx-2 overflow-x-auto transition-opacity",
              query.isPlaceholderData && "opacity-60",
            )}
          >
            <Table aria-labelledby="my-tasks-heading">
              <TableHeader>
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id} className="hover:bg-transparent">
                    {group.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className={header.column.columnDef.meta?.className}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <nav
            aria-label="Halaman task saya"
            className="mt-4 flex items-center justify-between gap-3 border-t pt-4"
          >
            <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
              Halaman {page} dari {data.pageCount}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Halaman sebelumnya"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <ChevronLeft aria-hidden strokeWidth={1.75} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Halaman berikutnya"
                disabled={!table.getCanNextPage() || query.isPlaceholderData}
                onClick={() => table.nextPage()}
              >
                <ChevronRight aria-hidden strokeWidth={1.75} />
              </Button>
            </div>
          </nav>
        </>
      )}
    </Panel>
  );
}
