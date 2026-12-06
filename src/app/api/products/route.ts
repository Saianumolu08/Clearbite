import { db } from "@/db";
import { customProducts } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "A product object is required" }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const barcode = typeof data.barcode === "string" ? data.barcode.replace(/\D/g, "") : "";
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const brand = typeof data.brand === "string" ? data.brand.trim() || null : null;
  const ingredientsText =
    typeof data.ingredientsText === "string" ? data.ingredientsText.trim() || null : null;
  const nutriScore =
    typeof data.nutriScore === "string" ? data.nutriScore.trim().toLowerCase() || null : null;
  const novaGroup =
    data.novaGroup === null || data.novaGroup === "" || data.novaGroup === undefined
      ? null
      : Number(data.novaGroup);

  if (!barcode || !name) {
    return Response.json({ error: "barcode and name are required" }, { status: 400 });
  }
  if (barcode.length > 32 || name.length > 200) {
    return Response.json({ error: "barcode or name is too long" }, { status: 400 });
  }
  if ((brand?.length ?? 0) > 120 || (ingredientsText?.length ?? 0) > 5000) {
    return Response.json({ error: "brand or ingredients are too long" }, { status: 400 });
  }
  if (nutriScore !== null && !/^[a-e]$/.test(nutriScore)) {
    return Response.json({ error: "nutriScore must be a letter from A to E" }, { status: 400 });
  }
  if (novaGroup !== null && (!Number.isInteger(novaGroup) || novaGroup < 1 || novaGroup > 4)) {
    return Response.json({ error: "novaGroup must be an integer from 1 to 4" }, { status: 400 });
  }

  try {
    const [product] = await db
      .insert(customProducts)
      .values({ barcode, name, brand, ingredientsText, nutriScore, novaGroup })
      .onConflictDoUpdate({
        target: customProducts.barcode,
        set: { name, brand, ingredientsText, nutriScore, novaGroup },
      })
      .returning();

    return Response.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products", error);
    return Response.json({ error: "Failed to save product" }, { status: 500 });
  }
}
