import { fullNameOf, type Wine } from "./wine";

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
