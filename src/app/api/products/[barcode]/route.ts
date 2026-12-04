import { fetchProductByBarcode } from "@/lib/openfoodfacts";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ barcode: string }> }
) {
  try {
    const { barcode } = await params;
    const product = await fetchProductByBarcode(barcode);
    if (!product) {
      return Response.json({ error: "Product not found", found: false }, { status: 404 });
    }
    return Response.json({ product });
  } catch (error) {
    console.error("GET /api/products/[barcode]", error);
    return Response.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}
