import { BoardPreview } from "@/components/features/auth/board-preview";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh auth-wide:h-dvh auth-wide:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] auth-wide:grid-rows-[minmax(0,1fr)]">
      <aside className="hidden min-h-0 min-w-0 grid-rows-[auto_1fr_auto] gap-[clamp(1rem,2.8dvh,1.75rem)] overflow-y-auto bg-sidebar px-10 py-[clamp(1.5rem,4.5dvh,2.5rem)] text-sidebar-foreground min-[84rem]:px-14 auth-wide:grid">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-sidebar-foreground text-sm font-semibold text-sidebar"
          >
            TM
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight">Task Management</span>
        </div>

        <div className="w-full max-w-2xl min-w-0 self-center">
          <h2 className="font-heading text-[clamp(2.6rem,3.6vw,3.8rem)] leading-[1.02] font-semibold tracking-tight text-balance">
            Semua status tim, di satu papan.
          </h2>
          <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-sidebar-foreground/70">
            Buat project, bagikan tugas, dan pindahkan kartu lewat empat status — tanpa perlu saling
            menanyakan progres.
          </p>
          <div className="mt-8">
            <BoardPreview />
          </div>
        </div>

        <p className="text-[0.72rem] font-medium tracking-[0.16em] text-sidebar-foreground/60 uppercase">
          Satu papan · Dua peran · Empat status
        </p>
      </aside>

      <main className="flex min-h-0 min-w-0 flex-col items-center overflow-x-clip px-[clamp(1rem,4.5vw,2rem)] py-[clamp(1.25rem,4dvh,2.5rem)] auth-wide:[scrollbar-gutter:stable_both-edges] auth-wide:overflow-y-auto auth-wide:px-12 auth-wide:pt-[clamp(2.5rem,12dvh,7rem)] auth-wide:pb-10">
        <div className="mb-6 flex w-full max-w-sm items-center gap-3 auth-wide:hidden">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-foreground text-sm font-semibold text-background"
          >
            TM
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight">Task Management</span>
        </div>
        {children}
      </main>
    </div>
  );
}
