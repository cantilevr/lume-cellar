import { htmlLangOf, type Language } from "./language";

function formatMoney(cents: number, currency: string, language: Language) {
  return new Intl.NumberFormat(htmlLangOf(language), { style: "currency", currency }).format(
    cents / 100,
  );
}

function formatSize(volumeMl: number, language: Language) {
  const number = new Intl.NumberFormat(htmlLangOf(language));
  return volumeMl >= 1000 ? `${number.format(volumeMl / 1000)} l` : `${number.format(volumeMl)} ml`;
}

function formatAlcohol(tenths: number, language: Language) {
  const number = new Intl.NumberFormat(htmlLangOf(language), { maximumFractionDigits: 1 });
  return `${number.format(tenths / 10)}%`;
}

export { formatAlcohol, formatMoney, formatSize };
