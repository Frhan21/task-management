import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { parseTaskFilters, type TaskFilters } from "@/lib/validation/task";

// Filter hidup di URL supaya bertahan saat reload dan bisa dibagikan.
export function useTaskFilters() {
  const params = useSearchParams();
  const filters = useMemo(() => parseTaskFilters(new URLSearchParams(params)), [params]);

  const setFilters = (patch: TaskFilters) => {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(patch)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    // History API langsung: tidak ada data server yang perlu dirender ulang.
    window.history.replaceState(null, "", url);
  };

  return { filters, setFilters, active: Object.values(filters).some(Boolean) };
}
