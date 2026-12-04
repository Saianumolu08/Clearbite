import { searchProducts } from "@/lib/openfoodfacts";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";
    if (!q.trim()) return Response.json({ results: [] });
    const results = await searchProducts(q);
    return Response.json({ results });
  } catch (error) {
    console.error("GET /api/products/search", error);
    return Response.json({ error: "Search failed" }, { status: 500 });
  }
}
