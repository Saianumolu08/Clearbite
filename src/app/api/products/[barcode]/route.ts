import { db } from "@/db";
import { customProducts } from "@/db/schema";
import { analyzeProduct } from "@/lib/safety";
import { fetchProductByBarcode } from "@/lib/openfoodfacts";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ barcode: string }> }
) {
  try {
    const { barcode: rawBarcode } = await params;
    const barcode = rawBarcode.replace(/\D/g, "");
    const customProduct = barcode
      ? await db
          .select()
          .from(customProducts)
          .where(eq(customProducts.barcode, barcode))
          .limit(1)
      : [];

    if (customProduct[0]) {
      const savedProduct = customProduct[0];
      const analysis = analyzeProduct({
        code: savedProduct.barcode,
        product_name: savedProduct.name,
        brands: savedProduct.brand ?? undefined,
        ingredients_text: savedProduct.ingredientsText ?? undefined,
        nutriscore_grade: savedProduct.nutriScore ?? undefined,
        nova_group: savedProduct.novaGroup ?? undefined,
      });

      return Response.json({
        product: {
          barcode: savedProduct.barcode,
          name: savedProduct.name,
          brand: savedProduct.brand,
          imageUrl: null,
          quantity: null,
          servingSize: null,
          ingredientsText: savedProduct.ingredientsText,
          allergens: [],
          labels: [],
          categories: [],
          analysis,
          source: "custom",
          found: true,
        },
      });
    }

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
