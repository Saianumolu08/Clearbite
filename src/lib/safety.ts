import { getAdditiveInfo, riskWeight, type AdditiveInfo } from "./additives";

export type SafetyGrade = "A" | "B" | "C" | "D" | "E";

export type AnalyzedAdditive = {
  tag: string;
  name: string;
  risk: "low" | "medium" | "high" | "unknown";
  category?: string;
  note?: string;
};

export type SafetyAnalysis = {
  score: number;
  grade: SafetyGrade;
  label: string;
  color: string;
  summary: string;
  novaGroup: number | null;
  nutriScore: string | null;
  positives: string[];
  warnings: string[];
  concerns: string[];
  additives: AnalyzedAdditive[];
  metrics: {
    sugars?: number;
    salt?: number;
    saturatedFat?: number;
    energyKcal?: number;
  };
  dataCompleteness: "high" | "medium" | "low";
};

export type OFFProduct = {
  code?: string;
  product_name?: string;
  product_name_en?: string;
  brands?: string;
  image_front_url?: string;
  image_url?: string;
  ingredients_text?: string;
  ingredients_text_en?: string;
  additives_tags?: string[];
  nutriments?: Record<string, number | string | undefined>;
  nutriscore_grade?: string;
  nova_group?: number;
  nova_groups?: string;
  allergens_tags?: string[];
  labels_tags?: string[];
  categories_tags?: string[];
  quantity?: string;
  serving_size?: string;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function gradeFromScore(score: number): { grade: SafetyGrade; label: string; color: string } {
  if (score >= 80) return { grade: "A", label: "Excellent", color: "#16a34a" };
  if (score >= 65) return { grade: "B", label: "Good", color: "#65a30d" };
  if (score >= 50) return { grade: "C", label: "Moderate", color: "#d97706" };
  if (score >= 35) return { grade: "D", label: "Poor", color: "#ea580c" };
  return { grade: "E", label: "High Concern", color: "#dc2626" };
}

function niceAdditiveName(tag: string): string {
  return tag
    .replace(/^en:/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function analyzeProduct(product: OFFProduct): SafetyAnalysis {
  let score = 100;
  const positives: string[] = [];
  const warnings: string[] = [];
  const concerns: string[] = [];

  const novaRaw = product.nova_group ?? (product.nova_groups ? Number(product.nova_groups) : null);
  const novaGroup = typeof novaRaw === "number" && !Number.isNaN(novaRaw) ? novaRaw : null;
  const nutriScore = product.nutriscore_grade ? String(product.nutriscore_grade).toLowerCase() : null;

  // NOVA processing level
  if (novaGroup === 1) {
    positives.push("Unprocessed or minimally processed (NOVA 1).");
  } else if (novaGroup === 2) {
    score -= 5;
    positives.push("Processed culinary ingredients (NOVA 2).");
  } else if (novaGroup === 3) {
    score -= 15;
    warnings.push("Processed food (NOVA 3).");
  } else if (novaGroup === 4) {
    score -= 30;
    concerns.push("Ultra-processed food (NOVA 4).");
  }

  // Nutri-Score
  const nutriPenalties: Record<string, number> = { a: 0, b: 5, c: 12, d: 22, e: 32 };
  if (nutriScore && nutriPenalties[nutriScore] !== undefined) {
    const p = nutriPenalties[nutriScore];
    score -= p;
    if (nutriScore === "a" || nutriScore === "b") positives.push(`Favorable Nutri-Score (${nutriScore.toUpperCase()}).`);
    else if (nutriScore === "c") warnings.push(`Average Nutri-Score (C).`);
    else concerns.push(`Poor Nutri-Score (${nutriScore.toUpperCase()}).`);
  }

  // Nutriments (per 100g/ml when available)
  const n = product.nutriments || {};
  const num = (k: string) => {
    const v = n[k];
    const x = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : NaN;
    return Number.isFinite(x) ? x : undefined;
  };
  const sugars = num("sugars_100g");
  const salt = num("salt_100g");
  const satFat = num("saturated-fat_100g") ?? num("saturated_fat_100g");
  const energy = num("energy-kcal_100g") ?? num("energy_kcal_100g");

  if (sugars !== undefined) {
    if (sugars >= 22.5) { score -= 12; concerns.push(`Very high sugar (${sugars.toFixed(1)}g/100g).`); }
    else if (sugars >= 12.5) { score -= 7; warnings.push(`High sugar (${sugars.toFixed(1)}g/100g).`); }
    else if (sugars >= 5) { score -= 3; warnings.push(`Moderate sugar (${sugars.toFixed(1)}g/100g).`); }
    else positives.push(`Low sugar (${sugars.toFixed(1)}g/100g).`);
  }
  if (salt !== undefined) {
    if (salt >= 1.5) { score -= 12; concerns.push(`Very high salt (${salt.toFixed(2)}g/100g).`); }
    else if (salt >= 0.9) { score -= 7; warnings.push(`High salt (${salt.toFixed(2)}g/100g).`); }
    else if (salt >= 0.3) { score -= 3; }
    else positives.push(`Low salt (${salt.toFixed(2)}g/100g).`);
  }
  if (satFat !== undefined) {
    if (satFat >= 5) { score -= 10; concerns.push(`High saturated fat (${satFat.toFixed(1)}g/100g).`); }
    else if (satFat >= 2) { score -= 4; warnings.push(`Moderate saturated fat (${satFat.toFixed(1)}g/100g).`); }
    else positives.push(`Low saturated fat (${satFat.toFixed(1)}g/100g).`);
  }

  // Additives
  const tags = product.additives_tags || [];
  const additives: AnalyzedAdditive[] = tags.map((tag) => {
    const info: AdditiveInfo | undefined = getAdditiveInfo(tag);
    if (info) {
      return {
        tag,
        name: info.names[0].replace(/\b\w/g, (c) => c.toUpperCase()),
        risk: info.risk,
        category: info.category,
        note: info.note,
      };
    }
    return { tag, name: niceAdditiveName(tag), risk: "unknown" as const };
  });

  let additivePenalty = 0;
  let highCount = 0;
  let medCount = 0;
  for (const a of additives) {
    if (a.risk === "high") { additivePenalty += riskWeight("high"); highCount++; }
    else if (a.risk === "medium") { additivePenalty += riskWeight("medium"); medCount++; }
    else if (a.risk === "low") { additivePenalty += riskWeight("low"); }
    else { additivePenalty += 2; }
  }
  additivePenalty = Math.min(additivePenalty, 40);
  score -= additivePenalty;

  if (tags.length === 0) {
    positives.push("No additives listed.");
  } else {
    warnings.push(`${tags.length} additive${tags.length > 1 ? "s" : ""} detected.`);
    if (highCount > 0) concerns.push(`${highCount} high-concern additive${highCount > 1 ? "s" : ""} flagged.`);
    else if (medCount > 0) warnings.push(`${medCount} moderate-concern additive${medCount > 1 ? "s" : ""} flagged.`);
  }

  // Labels / positives
  const labels = (product.labels_tags || []).join(" ").toLowerCase();
  if (labels.includes("organic")) positives.push("Organic label detected.");
  if (labels.includes("no-additives") || labels.includes("no_preservatives")) positives.push("Labeled as no additives/preservatives.");

  const ingredientsText = (product.ingredients_text_en || product.ingredients_text || "").trim();
  let dataCompleteness: SafetyAnalysis["dataCompleteness"] = "low";
  const infoPoints = [novaGroup, nutriScore, ingredientsText, tags.length > 0 ? 1 : null, sugars, salt].filter((x) => x !== null && x !== undefined && x !== "").length;
  if (infoPoints >= 5) dataCompleteness = "high";
  else if (infoPoints >= 3) dataCompleteness = "medium";
  if (!ingredientsText && tags.length === 0 && novaGroup === null && !nutriScore) {
    warnings.push("Limited ingredient data available for this product.");
    score = Math.min(score, 60);
  }

  score = clamp(Math.round(score), 0, 100);
  const { grade, label, color } = gradeFromScore(score);

  let summary = "";
  if (dataCompleteness === "low") {
    summary = "Limited data is available; rating is an estimate based on what we could find.";
  } else if (score >= 80) {
    summary = "This product looks like a cleaner choice based on available ingredient and nutrition data.";
  } else if (score >= 65) {
    summary = "Generally acceptable, with a few points to be mindful of.";
  } else if (score >= 50) {
    summary = "Moderate concerns detected. Consider checking ingredients and consuming in moderation.";
  } else if (score >= 35) {
    summary = "Several concerns detected. Better to limit or compare with alternatives.";
  } else {
    summary = "High concern based on processing, additives, or nutrition profile. Consider alternatives.";
  }

  return {
    score,
    grade,
    label,
    color,
    summary,
    novaGroup,
    nutriScore: nutriScore ? nutriScore.toUpperCase() : null,
    positives: positives.slice(0, 6),
    warnings: warnings.slice(0, 6),
    concerns: concerns.slice(0, 6),
    additives,
    metrics: { sugars, salt, saturatedFat: satFat, energyKcal: energy },
    dataCompleteness,
  };
}
