import { analyzeProduct, type OFFProduct, type SafetyAnalysis } from "./safety";

export type NormalizedProduct = {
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
  analysis: SafetyAnalysis;
  source: "openfoodfacts";
  found: boolean;
};

const FIELDS = [
  "code",
  "product_name",
  "product_name_en",
  "brands",
  "image_front_url",
  "image_url",
  "ingredients_text",
  "ingredients_text_en",
  "additives_tags",
  "nutriments",
  "nutriscore_grade",
  "nova_group",
  "nova_groups",
  "allergens_tags",
  "labels_tags",
  "categories_tags",
  "quantity",
  "serving_size",
].join(",");

const UA = "ClearBite/1.0 (food safety scanner web app)";

function cleanTag(tag: string): string {
  return tag.replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
}

export function normalizeProduct(p: OFFProduct): NormalizedProduct {
  const barcode = p.code || "";
  const name = (p.product_name || p.product_name_en || "Unknown product").trim();
  const brand = p.brands ? p.brands.split(",")[0].trim() : null;
  const imageUrl = p.image_front_url || p.image_url || null;
  const ingredientsText = (p.ingredients_text_en || p.ingredients_text || "").trim() || null;
  const allergens = (p.allergens_tags || []).map(cleanTag);
  const labels = (p.labels_tags || []).map(cleanTag);
  const categories = (p.categories_tags || []).slice(0, 5).map(cleanTag);
  const analysis = analyzeProduct(p);
  return {
    barcode,
    name,
    brand,
    imageUrl,
    quantity: p.quantity || null,
    servingSize: p.serving_size || null,
    ingredientsText,
    allergens,
    labels,
    categories,
    analysis,
    source: "openfoodfacts",
    found: true,
  };
}

export async function fetchProductByBarcode(barcode: string): Promise<NormalizedProduct | null> {
  const clean = barcode.replace(/\D/g, "");
  if (!clean) return null;
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json?fields=${FIELDS}`;
  const res = await fetch(url, {
    headers: { "User-Agent": UA },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || data.status !== 1 || !data.product) return null;
  const product = data.product as OFFProduct;
  if (!product.code) product.code = clean;
  return normalizeProduct(product);
}

export type SearchResult = {
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  nutriScore: string | null;
  novaGroup: number | null;
};

export async function searchProducts(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) return [];
  // If query looks like a barcode, try direct lookup path handled elsewhere, but also allow search
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=12&fields=code,product_name,product_name_en,brands,image_front_url,image_url,nutriscore_grade,nova_group,nova_groups`;
  const res = await fetch(url, {
    headers: { "User-Agent": UA },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = await res.json();
  const products = (data?.products || []) as OFFProduct[];
  return products
    .filter((p) => p.code && (p.product_name || p.product_name_en))
    .map((p) => ({
      barcode: String(p.code),
      name: (p.product_name || p.product_name_en || "Unknown").trim(),
      brand: p.brands ? p.brands.split(",")[0].trim() : null,
      imageUrl: p.image_front_url || p.image_url || null,
      nutriScore: p.nutriscore_grade ? String(p.nutriscore_grade).toUpperCase() : null,
      novaGroup: (p.nova_group ?? (p.nova_groups ? Number(p.nova_groups) : null)) as number | null,
    }));
}
