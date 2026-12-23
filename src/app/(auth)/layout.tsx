import { BoardPreview } from "@/components/features/auth/board-preview";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh auth-wide:h-dvh auth-wide:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] auth-wide:grid-rows-[minmax(0,1fr)]">
      <aside className="hero-surface hidden min-h-0 min-w-0 grid-rows-[auto_1fr_auto] gap-[clamp(0.75rem,2.2dvh,1.75rem)] overflow-y-auto px-8 py-[clamp(1.25rem,3.4dvh,2.5rem)] min-[84rem]:px-14 auth-wide:m-3 auth-wide:grid auth-wide:rounded-[1.75rem]">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-hero-foreground text-[0.8rem] font-semibold tracking-tight text-hero-deep ring-4 ring-hero-foreground/15"
          >
            TM
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight">Task Management</span>
        </div>

        <div className="w-full max-w-2xl min-w-0 self-center">
          <h2 className="font-heading text-[clamp(2.4rem,3.2vw,3.6rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
            Semua status tim, di satu papan.
          </h2>
          <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-hero-foreground/85">
            Buat project, bagikan tugas, dan pindahkan kartu lewat empat status — tanpa perlu saling
            menanyakan progres.
          </p>
          <div className="mt-6">
            <BoardPreview />
          </div>
        </div>

        <p className="text-sm text-hero-foreground/85">Satu papan · Dua peran · Empat status</p>
      </aside>

      <main className="flex min-h-0 min-w-0 flex-col items-center overflow-x-clip px-[clamp(1rem,4.5vw,2rem)] py-[clamp(1.25rem,4dvh,2.5rem)] auth-wide:[scrollbar-gutter:stable_both-edges] auth-wide:overflow-y-auto auth-wide:px-12 auth-wide:pt-[clamp(2.5rem,12dvh,7rem)] auth-wide:pb-10">
        <div className="mb-6 flex w-full max-w-sm items-center gap-3 auth-wide:hidden">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-primary text-[0.8rem] font-semibold tracking-tight text-primary-foreground ring-4 ring-primary/15"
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
