"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/components/UserProvider";
import type { ScanRecord } from "@/lib/types";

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

export default function HistoryPage() {
  const { user, loading: userLoading } = useUser();
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/scans?userId=${encodeURIComponent(user.id)}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load history");
        const data = await res.json();
        setScans(data.scans || []);
      } catch (e) {
        console.error(e);
        setError("Could not load your scan history. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Scan history</h1>
          <p className="mt-1 text-sm text-slate-600">
            {user ? `${user.displayName}'s previously scanned products.` : "Your previously scanned products."}
          </p>
        </div>
        <Link href="/scan" className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
          New scan
        </Link>
      </div>

      {(userLoading || loading) && (
        <div className="space-y-3">
          {[1,2,3,4].map(i => <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/70" />)}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {!userLoading && !loading && !error && scans.length === 0 && (
        <div className="rounded-3xl border border-white/60 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 2m6-2a9 9 0 11-3.2-6.9M3 4v5h5" /></svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-900">No history yet</h2>
          <p className="mt-1 text-sm text-slate-600">Products you scan will appear here so you can check them again later.</p>
          <Link href="/scan" className="mt-4 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700">Scan your first product</Link>
        </div>
      )}

      {!loading && scans.length > 0 && (
        <div className="space-y-3">
          {scans.map((s) => (
            <Link key={s.id} href={`/product/${s.barcode}`} className="flex items-center gap-4 rounded-3xl border border-white/60 bg-white p-4 shadow-sm hover:border-emerald-200">
              {s.imageUrl ? (
                <img src={s.imageUrl} alt="" className="h-16 w-16 flex-shrink-0 rounded-xl bg-slate-50 object-contain" />
              ) : (
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white" style={{ backgroundColor: gradeColor(s.safetyGrade) }}>
                  {s.safetyGrade}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{s.productName}</p>
                <p className="truncate text-sm text-slate-600">{s.brand || "Unknown brand"}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full px-2 py-0.5 font-semibold text-white" style={{ backgroundColor: gradeColor(s.safetyGrade) }}>
                    {s.safetyGrade} · {s.safetyScore}/100
                  </span>
                  <span className="text-slate-500">{s.safetyLabel}</span>
                </div>
              </div>
              <div className="flex-shrink-0 text-right text-xs text-slate-500">
                <p>{new Date(s.scannedAt).toLocaleDateString()}</p>
                <p className="mt-1 font-mono text-[10px] text-slate-400">{s.barcode}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <p className="pb-2 text-center text-xs text-slate-500">
        History is saved for your profile in this browser/app. Scanning the same product updates its last scanned time.
      </p>
    </div>
  );
}
