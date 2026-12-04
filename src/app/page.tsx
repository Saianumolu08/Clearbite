"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/components/UserProvider";
import type { ScanRecord } from "@/lib/types";

type SearchResult = {
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  nutriScore: string | null;
  novaGroup: number | null;
};

export default function HomePage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [recent, setRecent] = useState<ScanRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    async function loadHistory() {
      if (!user) return;
      try {
        setHistoryLoading(true);
        const res = await fetch(`/api/scans?userId=${encodeURIComponent(user.id)}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setRecent((data.scans || []).slice(0, 5));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setHistoryLoading(false);
      }
    }
    loadHistory();
  }, [user]);

  const onSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    // If it looks like a barcode, go directly to product page
    if (/^\d{8,14}$/.test(q)) {
      router.push(`/product/${q}`);
      return;
    }
    try {
      setSearching(true);
      const res = await fetch(`/api/products/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      console.error(e);
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-emerald-300/20 blur-2xl" />
        <div className="relative">
          <p className="mb-1 text-sm font-medium text-emerald-100">
            {loading ? "Welcome..." : user ? `Welcome back, ${user.displayName}` : "Welcome to ClearBite"}
          </p>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Know what&apos;s inside your food & drinks</h1>
          <p className="mt-2 max-w-xl text-sm text-emerald-50 sm:text-base">
            Scan barcodes to get safety ratings, additive insights, and nutrition highlights powered by open product data.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href="/scan" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-emerald-700 shadow hover:bg-emerald-50">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7V5a1 1 0 011-1h2M4 17v2a1 1 0 001 1h2M20 7V5a1 1 0 00-1-1h-2M20 17v2a1 1 0 01-1 1h-2M7 12h10" /></svg>
              Scan a product
            </Link>
            <a href="#search" className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 font-semibold text-white hover:bg-white/20">
              Search by name
            </a>
          </div>
        </div>
      </section>

      <section id="search" className="rounded-3xl border border-white/60 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Search or enter barcode</h2>
        <p className="mt-1 text-sm text-slate-600">Type a product name, brand, or barcode number.</p>
        <form onSubmit={onSearch} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. oat milk, cola, 3017620422003"
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-emerald-500 focus:border-emerald-500 focus:ring-2"
          />
          <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60" disabled={searching}>
            {searching ? "Searching..." : "Search"}
          </button>
        </form>
        {results.length > 0 && (
          <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-100">
            {results.map((r) => (
              <Link key={r.barcode} href={`/product/${r.barcode}`} className="flex items-center gap-3 p-3 hover:bg-slate-50">
                {r.imageUrl ? (
                  <img src={r.imageUrl} alt="" className="h-12 w-12 rounded-lg bg-slate-50 object-contain" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{r.name}</p>
                  <p className="truncate text-xs text-slate-500">{[r.brand, r.barcode].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="flex flex-col items-end gap-1 text-xs">
                  {r.nutriScore && <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">NS {r.nutriScore}</span>}
                  {r.novaGroup && <span className="text-slate-500">NOVA {r.novaGroup}</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-white/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Your recent scans</h2>
          <Link href="/history" className="text-sm font-medium text-emerald-700 hover:underline">View all</Link>
        </div>
        {historyLoading ? (
          <div className="space-y-2">
            {[1,2,3].map(i => <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100" />)}
          </div>
        ) : recent.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-5 text-center">
            <p className="text-sm text-slate-600">No scans yet. Scan your first product to start building your history.</p>
            <Link href="/scan" className="mt-3 inline-block rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Start scanning</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recent.map((s) => (
              <Link key={s.id} href={`/product/${s.barcode}`} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 hover:bg-slate-50">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ backgroundColor: gradeColor(s.safetyGrade) }}>
                  {s.safetyGrade}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{s.productName}</p>
                  <p className="truncate text-xs text-slate-500">{s.brand || "Unknown brand"} · Score {s.safetyScore}</p>
                </div>
                <span className="text-xs text-slate-400">{new Date(s.scannedAt).toLocaleDateString()}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { title: "Scan anything", desc: "Works for packaged foods and drinks using barcodes." },
          { title: "Understand ingredients", desc: "See additives, nutrition flags, and a clear safety score." },
          { title: "History saved", desc: "Your scans are linked to your profile for next time." },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm">
            <h3 className="font-semibold text-slate-900">{f.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{f.desc}</p>
          </div>
        ))}
      </section>

      <p className="pb-2 text-center text-xs text-slate-500">
        Ratings are informational estimates from Open Food Facts and ingredient heuristics, not medical advice.
      </p>
    </div>
  );
}

function gradeColor(grade: string) {
  switch (grade) {
    case "A": return "#16a34a";
    case "B": return "#65a30d";
    case "C": return "#d97706";
    case "D": return "#ea580c";
    case "E": return "#dc2626";
    default: return "#64748b";
  }
}
