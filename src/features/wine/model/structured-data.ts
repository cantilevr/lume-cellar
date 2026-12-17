import { fullNameOf, type Wine } from "./wine";

/**
 * A wine as schema.org's `Product`: its full name, the producer as its brand, its photo when it has
 * one, and an `Offer` per format, its price VAT included, the bottles in it as the quantity it's
 * sold in, and their size. No `availability`: lume keeps no stock, and the seller confirms it on
 * WhatsApp.
 */
function productOf(wine: Wine) {
  const name = fullNameOf(wine);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    brand: { "@type": "Brand", name: wine.producer },
    ...(wine.photoUrl && { image: wine.photoUrl }),
    offers: wine.offers.map((offer) => ({
      "@type": "Offer",
      price: (offer.price.cents / 100).toFixed(2),
      priceCurrency: offer.price.currency,
      eligibleQuantity: { "@type": "QuantitativeValue", value: offer.units, unitCode: "H87" },
      itemOffered: {
        "@type": "Product",
        name,
        size: { "@type": "QuantitativeValue", value: offer.volumeMl, unitCode: "MLT" },
      },
    })),
  };
}

export { productOf };
