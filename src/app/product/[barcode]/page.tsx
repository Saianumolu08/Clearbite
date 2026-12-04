"use client";

import { useParams } from "next/navigation";
import { ProductResult } from "@/components/ProductResult";
import Link from "next/link";

export default function ProductPage() {
  const params = useParams<{ barcode: string }>();
  const barcode = typeof params?.barcode === "string" ? decodeURIComponent(params.barcode) : "";

  if (!barcode) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
        <p className="text-slate-700">No barcode provided.</p>
        <Link href="/scan" className="mt-3 inline-block rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">Scan a product</Link>
      </div>
    );
  }

  return <ProductResult barcode={barcode} />;
}
