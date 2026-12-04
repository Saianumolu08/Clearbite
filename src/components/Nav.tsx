"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "./UserProvider";

function IconHome({ active }: { active: boolean }) {
  return (
    <svg className={`h-6 w-6 ${active ? "text-emerald-600" : "text-slate-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-5a3 3 0 00-6 0v5H4a1 1 0 01-1-1v-9.5z" />
    </svg>
  );
}
function IconScan({ active }: { active: boolean }) {
  return (
    <svg className={`h-6 w-6 ${active ? "text-emerald-600" : "text-slate-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7V5a1 1 0 011-1h2M4 17v2a1 1 0 001 1h2M20 7V5a1 1 0 00-1-1h-2M20 17v2a1 1 0 01-1 1h-2M7 12h10" />
    </svg>
  );
}
function IconHistory({ active }: { active: boolean }) {
  return (
    <svg className={`h-6 w-6 ${active ? "text-emerald-600" : "text-slate-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 2m6-2a9 9 0 11-3.2-6.9M3 4v5h5" />
    </svg>
  );
}

export function Nav() {
  const pathname = usePathname();
  const { user } = useUser();

  const links = [
    { href: "/", label: "Home", icon: IconHome },
    { href: "/scan", label: "Scan", icon: IconScan },
    { href: "/history", label: "History", icon: IconHistory },
  ];

  return (
    <>
      {/* Top bar (desktop) */}
      <header className="fixed left-0 right-0 top-0 z-40 hidden border-b border-emerald-100/70 bg-white/80 backdrop-blur sm:block">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M7 7h10l-1 12a2 2 0 01-2 2H10a2 2 0 01-2-2L7 7zm2 4h6" /></svg>
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">ClearBite</span>
          </Link>
          <nav className="flex items-center gap-1">
            {links.map((l) => {
              const active = pathname === l.href;
              const Icon = l.icon;
              return (
                <Link key={l.href} href={l.href} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${active ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-50"}`}>
                  <Icon active={active} />
                  {l.label}
                </Link>
              );
            })}
          </nav>
          {user && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: `hsl(${user.avatarHue} 70% 45%)` }}>
                {user.displayName.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[120px] truncate font-medium">{user.displayName}</span>
            </div>
          )}
        </div>
      </header>

      {/* Bottom nav (mobile) */}
      <nav className="safe-area-pb fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2">
          {links.map((l) => {
            const active = pathname === l.href;
            const Icon = l.icon;
            return (
              <Link key={l.href} href={l.href} className="flex min-w-[72px] flex-col items-center gap-1 rounded-xl px-3 py-1.5">
                <Icon active={active} />
                <span className={`text-xs font-medium ${active ? "text-emerald-700" : "text-slate-500"}`}>{l.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
