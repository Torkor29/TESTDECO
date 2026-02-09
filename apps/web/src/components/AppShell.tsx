import Link from "next/link";
export function AppShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen grid grid-cols-[220px_1fr]"><aside className="bg-white border-r p-4 space-y-2"><h1 className="font-semibold">TestDeco</h1><nav className="flex flex-col gap-1 text-sm"><Link href="/catalog">Catalogue</Link><Link href="/packs">Packs</Link><Link href="/sources">Sources</Link><Link href="/jobs">Jobs</Link></nav></aside><main className="p-6">{children}</main></div>;
}
