import { htmlLangOf, type Language } from "./language";

/** A price in its currency: "18,50 €" in Portuguese, "€18.50" in English. */
function formatMoney(cents: number, currency: string, language: Language) {
  return new Intl.NumberFormat(htmlLangOf(language), { style: "currency", currency }).format(
    cents / 100,
  );
}

/** A bottle's size: "750 ml"; from a litre, in litres: "1,5 l" in Portuguese, "1.5 l" in English. */
function formatSize(volumeMl: number, language: Language) {
  const number = new Intl.NumberFormat(htmlLangOf(language));
  return volumeMl >= 1000 ? `${number.format(volumeMl / 1000)} l` : `${number.format(volumeMl)} ml`;
}

/** Alcohol, from tenths of a percent, with one decimal at most: "13,5%" for `135`, "14%" for `140`. */
function formatAlcohol(tenths: number, language: Language) {
  const number = new Intl.NumberFormat(htmlLangOf(language), { maximumFractionDigits: 1 });
  return `${number.format(tenths / 10)}%`;
}

export { formatAlcohol, formatMoney, formatSize };
