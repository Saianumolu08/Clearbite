export type AdditiveRisk = "low" | "medium" | "high";

export type AdditiveInfo = {
  tag: string;
  names: string[];
  risk: AdditiveRisk;
  category: string;
  note: string;
};

// Curated reference list of common additives and their typical concern levels.
// This is informational and not a substitute for medical or regulatory advice.
export const ADDITIVES: AdditiveInfo[] = [
  { tag: "en:e102", names: ["tartrazine", "e102"], risk: "high", category: "Artificial colour", note: "Linked to hyperactivity in some children and may trigger sensitivities." },
  { tag: "en:e110", names: ["sunset yellow", "e110"], risk: "high", category: "Artificial colour", note: "Synthetic dye associated with sensitivity reactions in some people." },
  { tag: "en:e104", names: ["quinoline yellow", "e104"], risk: "medium", category: "Artificial colour", note: "Artificial colouring; some regions restrict or warn about use." },
  { tag: "en:e122", names: ["carmoisine", "azorubine", "e122"], risk: "high", category: "Artificial colour", note: "Synthetic azo dye that may cause reactions in sensitive individuals." },
  { tag: "en:e124", names: ["ponceau 4r", "e124"], risk: "high", category: "Artificial colour", note: "Azo dye with potential sensitivity concerns." },
  { tag: "en:e129", names: ["allura red", "e129"], risk: "medium", category: "Artificial colour", note: "Artificial colour; moderation is generally advised." },
  { tag: "en:e133", names: ["brilliant blue", "e133"], risk: "medium", category: "Artificial colour", note: "Synthetic dye; commonly used but offers no nutritional benefit." },
  { tag: "en:e211", names: ["sodium benzoate", "e211"], risk: "medium", category: "Preservative", note: "Preservative that can form benzene under certain conditions with vitamin C." },
  { tag: "en:e202", names: ["potassium sorbate", "e202"], risk: "low", category: "Preservative", note: "Common preservative generally considered low concern at typical levels." },
  { tag: "en:e200", names: ["sorbic acid", "e200"], risk: "low", category: "Preservative", note: "Widely used preservative with relatively low concern." },
  { tag: "en:e220", names: ["sulphur dioxide", "sulfur dioxide", "e220"], risk: "medium", category: "Preservative", note: "Can trigger reactions in people sensitive to sulfites, especially asthmatics." },
  { tag: "en:e250", names: ["sodium nitrite", "e250"], risk: "high", category: "Preservative", note: "Used in cured meats; can form nitrosamines under some conditions." },
  { tag: "en:e251", names: ["sodium nitrate", "e251"], risk: "high", category: "Preservative", note: "Curing agent associated with processed meat concerns." },
  { tag: "en:e249", names: ["potassium nitrite", "e249"], risk: "high", category: "Preservative", note: "Nitrite preservative used in processed meats." },
  { tag: "en:e252", names: ["potassium nitrate", "e252"], risk: "high", category: "Preservative", note: "Nitrate preservative; best limited in processed foods." },
  { tag: "en:e621", names: ["monosodium glutamate", "msg", "e621"], risk: "medium", category: "Flavour enhancer", note: "Some people report sensitivity symptoms; generally recognized as safe for most." },
  { tag: "en:e951", names: ["aspartame", "e951"], risk: "medium", category: "Sweetener", note: "Low-calorie sweetener; unsuitable for people with phenylketonuria (PKU)." },
  { tag: "en:e950", names: ["acesulfame k", "acesulfame potassium", "e950"], risk: "medium", category: "Sweetener", note: "Artificial sweetener; some consumers prefer to limit intake." },
  { tag: "en:e955", names: ["sucralose", "e955"], risk: "medium", category: "Sweetener", note: "High-intensity sweetener; long-term preference varies by individual." },
  { tag: "en:e954", names: ["saccharin", "e954"], risk: "medium", category: "Sweetener", note: "Artificial sweetener with historical controversy; regulated for safety." },
  { tag: "en:e952", names: ["cyclamate", "e952"], risk: "medium", category: "Sweetener", note: "Artificial sweetener restricted or banned in some countries." },
  { tag: "en:e320", names: ["bha", "butylated hydroxyanisole", "e320"], risk: "high", category: "Antioxidant", note: "Synthetic antioxidant that some health agencies flag for caution." },
  { tag: "en:e321", names: ["bht", "butylated hydroxytoluene", "e321"], risk: "medium", category: "Antioxidant", note: "Synthetic antioxidant; some consumers choose to avoid." },
  { tag: "en:e310", names: ["propyl gallate", "e310"], risk: "medium", category: "Antioxidant", note: "Antioxidant sometimes used with BHA/BHT in fats and oils." },
  { tag: "en:e407", names: ["carrageenan", "e407"], risk: "medium", category: "Thickener", note: "Thickener that may cause digestive discomfort in some individuals." },
  { tag: "en:e412", names: ["guar gum", "e412"], risk: "low", category: "Thickener", note: "Fiber-based thickener; usually well tolerated in food amounts." },
  { tag: "en:e415", names: ["xanthan gum", "e415"], risk: "low", category: "Thickener", note: "Common stabilizer generally considered low concern." },
  { tag: "en:e330", names: ["citric acid", "e330"], risk: "low", category: "Acidity regulator", note: "Common acidity regulator; low concern for most people." },
  { tag: "en:e322", names: ["lecithin", "e322"], risk: "low", category: "Emulsifier", note: "Common emulsifier, often from soy or sunflower." },
  { tag: "en:e471", names: ["mono- and diglycerides", "e471"], risk: "low", category: "Emulsifier", note: "Common emulsifiers; generally low concern but indicate processing." },
  { tag: "en:e450", names: ["diphosphates", "e450"], risk: "medium", category: "Emulsifier/Stabiliser", note: "Phosphate additives; high total phosphate intake may be a concern for some." },
  { tag: "en:e338", names: ["phosphoric acid", "e338"], risk: "medium", category: "Acidity regulator", note: "Common in colas; frequent intake may affect dental and mineral balance concerns." },
  { tag: "en:e150d", names: ["sulphite ammonia caramel", "e150d"], risk: "medium", category: "Colour", note: "Caramel colouring used in soft drinks; some consumers prefer to limit." },
  { tag: "en:e171", names: ["titanium dioxide", "e171"], risk: "high", category: "Colour", note: "Colour additive restricted in some regions due to safety uncertainties." },
];

const byTag = new Map(ADDITIVES.map((a) => [a.tag, a]));

export function getAdditiveInfo(tag: string): AdditiveInfo | undefined {
  const normalized = tag.toLowerCase();
  if (byTag.has(normalized)) return byTag.get(normalized);
  // try to match e-number suffix
  const match = normalized.match(/e\d+[a-z]?/i);
  if (match) {
    const eTag = `en:${match[0].toLowerCase()}`;
    if (byTag.has(eTag)) return byTag.get(eTag);
  }
  return ADDITIVES.find((a) => a.names.some((n) => normalized.includes(n)));
}

export function riskWeight(risk: AdditiveRisk): number {
  switch (risk) {
    case "high":
      return 12;
    case "medium":
      return 6;
    case "low":
      return 2;
  }
}
