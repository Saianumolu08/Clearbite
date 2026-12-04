"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";

const BarcodeScanner = dynamic(() => import("@/components/BarcodeScanner"), { ssr: false });

export default function ScanPage() {
  const router = useRouter();
  const [manual, setManual] = useState("");
  const [lastCode, setLastCode] = useState<string | null>(null);

  const handleScan = useCallback((code: string) => {
    const cleaned = code.replace(/\D/g, "") || code.trim();
    if (!cleaned) return;
    setLastCode(cleaned);
    router.push(`/product/${encodeURIComponent(cleaned)}`);
  }, [router]);

  const submitManual = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manual.trim();
    if (!cleaned) return;
    handleScan(cleaned);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Scan a product</h1>
        <p className="mt-1 text-sm text-slate-600">
          Point your camera at a food or drink barcode. Works with EAN, UPC, and other common formats.
        </p>
      </div>

      <div className="rounded-3xl border border-white/60 bg-white p-4 shadow-sm sm:p-5">
        <BarcodeScanner onScan={handleScan} />
        {lastCode && (
          <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            Detected: <span className="font-mono font-semibold">{lastCode}</span>. Opening product...
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-white/60 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Enter barcode manually</h2>
        <p className="mt-1 text-sm text-slate-600">Can&apos;t scan? Type the number printed below the barcode.</p>
        <form onSubmit={submitManual} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            inputMode="numeric"
            placeholder="e.g. 3017620422003"
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-emerald-500 focus:border-emerald-500 focus:ring-2"
          />
          <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">
            Look up
          </button>
        </form>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <p className="font-medium text-slate-800">Having trouble?</p>
        <ul className="mt-1 list-inside list-disc space-y-1">
          <li>Allow camera permissions when prompted by your browser.</li>
          <li>Use good lighting and keep the barcode flat and in focus.</li>
          <li>You can also <Link href="/" className="font-medium text-emerald-700 underline">search by product name</Link> from the home page.</li>
        </ul>
      </div>
    </div>
  );
}
