"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ScoreGauge } from "./ScoreGauge";
import { useUser } from "./UserProvider";
import Link from "next/link";

type Product = {
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  quantity: string | null;
  servingSize: string | null;
  ingredientsText: string | null;
  allergens: string[];
  labels: string[];
  categories: string[];
  analysis: {
    score: number;
    grade: string;
    label: string;
    color: string;
    summary: string;
    novaGroup: number | null;
    nutriScore: string | null;
    positives: string[];
    warnings: string[];
    concerns: string[];
    additives: { tag: string; name: string; risk: string; category?: string; note?: string }[];
    metrics: { sugars?: number; salt?: number; saturatedFat?: number; energyKcal?: number };
    dataCompleteness: string;
  };
  source: string;
};

export function ProductResult({ barcode }: { barcode: string }) {
  const { user } = useUser();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [nutriScore, setNutriScore] = useState("");
  const [novaGroup, setNovaGroup] = useState("");
  const [productFormError, setProductFormError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        setLoading(true);
        setError(null);
        setSaved(false);
        const res = await fetch(`/api/products/${encodeURIComponent(barcode)}`, { cache: "no-store" });
        if (!res.ok) {
          if (res.status === 404) throw new Error("NOT_FOUND");
          throw new Error("Failed to fetch product");
        }
        const data = await res.json();
        if (!cancelled) setProduct(data.product as Product);
      } catch (e: any) {
        if (!cancelled) {
          setError(e.message === "NOT_FOUND" ? "NOT_FOUND" : "Failed to load product information.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (barcode) run();
    return () => { cancelled = true; };
  }, [barcode]);

  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProductFormError(null);
    setSavingProduct(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barcode,
          name: productName,
          brand,
          ingredientsText,
          nutriScore: nutriScore || null,
          novaGroup: novaGroup || null,
        }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(typeof data.error === "string" ? data.error : "Failed to save product.");
      }

      const lookupResponse = await fetch(`/api/products/${encodeURIComponent(barcode)}`, {
        cache: "no-store",
      });
      if (!lookupResponse.ok) throw new Error("Product was saved, but could not be loaded.");
      const data = await lookupResponse.json();
      setProduct(data.product as Product);
      setError(null);
    } catch (e) {
      setProductFormError(e instanceof Error ? e.message : "Failed to save product.");
    } finally {
      setSavingProduct(false);
    }
  }

  useEffect(() => {
    async function saveHistory() {
      if (!product || !user || saved) return;
      try {
        const res = await fetch("/api/scans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            barcode: product.barcode,
            productName: product.name,
            brand: product.brand,
            imageUrl: product.imageUrl,
            safetyScore: product.analysis.score,
            safetyGrade: product.analysis.grade,
            safetyLabel: product.analysis.label,
            summary: {
              highlights: product.analysis.positives.slice(0, 2),
              concerns: [...product.analysis.concerns, ...product.analysis.warnings].slice(0, 2),
              novaGroup: product.analysis.novaGroup,
              nutriScore: product.analysis.nutriScore,
            },
          }),
        });
        if (res.ok) setSaved(true);
      } catch (e) {
        console.error("Failed to save history", e);
      }
    }
    saveHistory();
  }, [product, user, saved]);

  if (loading) {
    return (
      <div className="animate-fade-up space-y-4">
        <div className="h-48 animate-pulse rounded-3xl bg-white/70" />
        <div className="h-64 animate-pulse rounded-3xl bg-white/70" />
      </div>
    );
  }

  if (error === "NOT_FOUND") {
    return (
      <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75h.008v.008H9.75V9.75zm4.5 0h.008v.008h-.008V9.75zM9 15c.75.667 1.75 1 3 1s2.25-.333 3-1m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <h2 className="text-xl font-semibold text-slate-900">Product not found</h2>
        <p className="mt-2 text-sm text-slate-600">
          We couldn&apos;t find barcode <span className="font-mono font-medium">{barcode}</span>.
          Add its details to the local product list, or try another scan.
        </p>
        {!showProductForm ? (
          <button
            type="button"
            onClick={() => setShowProductForm(true)}
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            Add this product
          </button>
        ) : (
          <form onSubmit={addProduct} className="mx-auto mt-5 max-w-lg space-y-3 text-left">
            <label className="block text-sm font-medium text-slate-700">
              Product name
              <input
                required
                value={productName}
                onChange={(event) => setProductName(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                maxLength={200}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Brand (optional)
              <input
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                maxLength={120}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Ingredients (optional)
              <textarea
                value={ingredientsText}
                onChange={(event) => setIngredientsText(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                rows={3}
                maxLength={5000}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Nutri-Score (optional)
                <select
                  value={nutriScore}
                  onChange={(event) => setNutriScore(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                >
                  <option value="">Not provided</option>
                  {["a", "b", "c", "d", "e"].map((score) => (
                    <option key={score} value={score}>{score.toUpperCase()}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                NOVA group (optional)
                <select
                  value={novaGroup}
                  onChange={(event) => setNovaGroup(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                >
                  <option value="">Not provided</option>
                  {[1, 2, 3, 4].map((group) => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </label>
            </div>
            {productFormError && <p role="alert" className="text-sm text-red-700">{productFormError}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingProduct}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {savingProduct ? "Saving..." : "Save product"}
              </button>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/scan" className="rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700">Scan again</Link>
          <Link href="/" className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50">Back to home</Link>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="animate-fade-up rounded-3xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm text-red-700">{error || "Something went wrong."}</p>
        <Link href="/scan" className="mt-3 inline-block rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">Try again</Link>
      </div>
    );
  }

  const a = product.analysis;
  const riskColor = (r: string) => r === "high" ? "bg-red-100 text-red-700 border-red-200" : r === "medium" ? "bg-amber-100 text-amber-700 border-amber-200" : r === "low" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="animate-fade-up space-y-4">
      <div className="overflow-hidden rounded-3xl border border-white/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <div className="flex-shrink-0">
            <ScoreGauge score={a.score} grade={a.grade} label={a.label} color={a.color} />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="mb-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              {a.nutriScore && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">Nutri-Score {a.nutriScore}</span>}
              {a.novaGroup && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">NOVA {a.novaGroup}</span>}
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Data: {a.dataCompleteness}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {[product.brand, product.quantity].filter(Boolean).join(" · ") || "Food / drink product"}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{a.summary}</p>
            {saved && user && (
              <p className="mt-2 text-xs font-medium text-emerald-700">✓ Saved to {user.displayName}&apos;s history</p>
            )}
          </div>
          {product.imageUrl && (
            <img src={product.imageUrl} alt={product.name} className="h-28 w-28 rounded-2xl border border-slate-100 object-contain bg-slate-50 p-1 sm:h-32 sm:w-32" />
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {a.concerns.length > 0 && (
          <div className="rounded-3xl border border-red-100 bg-red-50/60 p-5">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-red-700">Concerns</h3>
            <ul className="space-y-1.5 text-sm text-red-900">
              {a.concerns.map((c, i) => <li key={i} className="flex gap-2"><span>•</span><span>{c}</span></li>)}
            </ul>
          </div>
        )}
        {a.warnings.length > 0 && (
          <div className="rounded-3xl border border-amber-100 bg-amber-50/60 p-5">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-amber-700">Watch outs</h3>
            <ul className="space-y-1.5 text-sm text-amber-900">
              {a.warnings.map((w, i) => <li key={i} className="flex gap-2"><span>•</span><span>{w}</span></li>)}
            </ul>
          </div>
        )}
        {a.positives.length > 0 && (
          <div className="rounded-3xl border border-emerald-100 bg-emerald-50/60 p-5 sm:col-span-2 lg:col-span-1">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-emerald-700">Positives</h3>
            <ul className="space-y-1.5 text-sm text-emerald-900">
              {a.positives.map((p, i) => <li key={i} className="flex gap-2"><span>•</span><span>{p}</span></li>)}
            </ul>
          </div>
        )}
      </div>

      {(a.metrics.sugars !== undefined || a.metrics.salt !== undefined || a.metrics.saturatedFat !== undefined || a.metrics.energyKcal !== undefined) && (
        <div className="rounded-3xl border border-white/60 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-slate-900">Nutrition snapshot (per 100g/ml)</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {a.metrics.energyKcal !== undefined && <div className="rounded-2xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Energy</p><p className="text-lg font-semibold text-slate-900">{Math.round(a.metrics.energyKcal)} kcal</p></div>}
            {a.metrics.sugars !== undefined && <div className="rounded-2xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Sugars</p><p className="text-lg font-semibold text-slate-900">{a.metrics.sugars.toFixed(1)} g</p></div>}
            {a.metrics.salt !== undefined && <div className="rounded-2xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Salt</p><p className="text-lg font-semibold text-slate-900">{a.metrics.salt.toFixed(2)} g</p></div>}
            {a.metrics.saturatedFat !== undefined && <div className="rounded-2xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Sat. fat</p><p className="text-lg font-semibold text-slate-900">{a.metrics.saturatedFat.toFixed(1)} g</p></div>}
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-white/60 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Additives & ingredients</h3>
        {a.additives.length > 0 ? (
          <div className="space-y-2">
            {a.additives.map((ad, i) => (
              <div key={i} className={`rounded-2xl border p-3 ${riskColor(ad.risk)}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{ad.name}</span>
                  <span className="text-xs font-bold uppercase tracking-wide">{ad.risk} concern</span>
                </div>
                {ad.category && <p className="mt-0.5 text-xs opacity-80">{ad.category}</p>}
                {ad.note && <p className="mt-1 text-sm">{ad.note}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-600">No additives detected in the available product data.</p>
        )}
        {product.ingredientsText && (
          <div className="mt-4">
            <h4 className="mb-1 text-sm font-semibold text-slate-800">Ingredients list</h4>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{product.ingredientsText}</p>
          </div>
        )}
        {product.allergens.length > 0 && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3">
            <h4 className="text-sm font-semibold text-rose-800">Allergens</h4>
            <p className="mt-1 text-sm text-rose-700 capitalize">{product.allergens.join(", ")}</p>
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        <p><span className="font-semibold">Disclaimer:</span> Safety ratings are informational estimates based on Open Food Facts data and general nutrition/additive heuristics. They are not medical advice. Data accuracy depends on the product database and may be incomplete. Always check the product label if you have allergies or health conditions.</p>
        <p className="mt-1">Source: Open Food Facts (open database). Barcode: <span className="font-mono">{product.barcode}</span></p>
      </div>

      <div className="flex flex-col gap-2 pb-4 sm:flex-row">
        <Link href="/scan" className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-700">Scan another product</Link>
        <Link href="/history" className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-center font-semibold text-slate-700 hover:bg-slate-50">View history</Link>
      </div>
    </div>
  );
}
